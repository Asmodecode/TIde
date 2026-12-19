// Command lines run through the system shell (cmd on Windows, sh elsewhere), with their output
// streamed to the page as it comes. The Terminal and every .tide/tide.json command line (build,
// prerun, postrun, scripts) use this, so pipes, &&, redirects and variables work as in a terminal.
//
// Events: "shell://output" { id, text, err } for each piece of output, and "shell://exit" { id, code }
// when the command ends (code is null if it was stopped or couldn't report one).
use serde::Serialize;
use std::collections::HashMap;
use std::io::{Read, Write};
#[cfg(desktop)]
use std::path::PathBuf;
use std::process::{Child, ChildStdin, Command, Stdio};
use std::sync::{Arc, Mutex};
use tauri::{AppHandle, Emitter, State};

#[derive(Default)]
pub struct Shells(Mutex<HashMap<u32, Running>>);

pub struct Running {
    child: Arc<Mutex<Child>>,
    stdin: Option<ChildStdin>,
}

#[derive(Clone, Serialize)]
struct Output {
    id: u32,
    text: String,
    err: bool,
}

#[derive(Clone, Serialize)]
struct Exit {
    id: u32,
    code: Option<i32>,
}

/// The command that runs `line` in the system shell.
fn shell_command(line: &str) -> Command {
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        let mut c = Command::new("cmd");
        // /S with the line in quotes passes it to cmd exactly as written.
        c.raw_arg(format!("/D /S /C \"{line}\""));
        c.creation_flags(0x0800_0000); // CREATE_NO_WINDOW
        c
    }
    #[cfg(not(windows))]
    {
        use std::os::unix::process::CommandExt;
        // Android's shell is /system/bin/sh (toybox's commands: cp, mkdir, rm, ...). The user's own environment (what
        // their shell's startup files set) is added by add_env.
        let mut c = Command::new(if cfg!(target_os = "android") { "/system/bin/sh" } else { "/bin/sh" });
        c.arg("-c").arg(line);
        c.process_group(0); // so Stop ends everything the line started
        c
    }
}

/// What the user's own shell would have in its environment, read once from it as an interactive login shell, the way
/// their terminal starts it: PATH and the variables their startup files set (an interactive shell reads more of them than
/// a login one does: /etc/bash.bashrc, ~/.bashrc, .zshrc). Kept for half a minute, so a build doesn't start a shell each
/// time, and a change to the startup files shows soon. None when there's no such shell to ask (Windows, Android, none set,
/// or one that doesn't answer): builds then get TIde's own environment.
#[cfg(not(windows))]
fn login_env() -> Option<Vec<(String, String)>> {
    use std::sync::Mutex;
    use std::time::{Duration, Instant};
    static CACHE: Mutex<Option<(Instant, Option<Vec<(String, String)>>)>> = Mutex::new(None);
    if cfg!(target_os = "android") {
        return None;
    }
    let mut cache = CACHE.lock().ok()?;
    if let Some((at, env)) = cache.as_ref() {
        if at.elapsed() < Duration::from_secs(30) {
            return env.clone();
        }
    }
    let env = std::env::var("SHELL").ok().and_then(|shell| read_login_env(&shell));
    *cache = Some((Instant::now(), env.clone()));
    env
}

/// The ways a shell is asked for its environment, best first: as the terminal starts it (interactive and login), then with
/// fewer options for shells that don't take them all; with `env -0` (NUL-separated, so a value may hold a newline), then
/// plain `env`. Any shell is tried; the first to answer is used (scripts/verify-shell.sh checks a shell the same way).
#[cfg(not(windows))]
const LOGIN_ENV_OPTIONS: &[&[&str]] = &[&["-l", "-i"], &["-l"], &["-i"], &[]];
#[cfg(not(windows))]
const LOGIN_ENV_LINES: &[&str] = &["printf '__TIDE_ENV__'; env -0", "printf '__TIDE_ENV__'; env"];

/// Asks `shell` for its environment (after a marker, as startup files may print things of their own), and parses it.
/// Its own noise on stderr ("no job control") is dropped. None when it doesn't answer in any of the ways above.
#[cfg(not(windows))]
fn read_login_env(shell: &str) -> Option<Vec<(String, String)>> {
    if !std::path::Path::new(shell).is_file() {
        return None;
    }
    // One deadline for all the attempts, so a shell that doesn't answer (or waits for input) holds nothing up for long.
    let deadline = std::time::Instant::now() + std::time::Duration::from_secs(8);
    for options in LOGIN_ENV_OPTIONS {
        for line in LOGIN_ENV_LINES {
            let printed = run_before(shell, options, line, deadline)?;
            if let Some(vars) = parse_env(&printed) {
                return Some(vars);
            }
        }
    }
    None
}

/// Runs `shell options -c line` with no input, and returns what it printed; None when it can't be started or the
/// deadline passes first (the shell is then ended).
#[cfg(not(windows))]
fn run_before(shell: &str, options: &[&str], line: &str, deadline: std::time::Instant) -> Option<String> {
    use std::io::Read;
    use std::process::Stdio;
    let mut child = Command::new(shell)
        .args(options)
        .args(["-c", line])
        .stdin(Stdio::null())
        .stdout(Stdio::piped())
        .stderr(Stdio::null())
        .spawn()
        .ok()?;
    let mut stdout = child.stdout.take()?;
    let reader = std::thread::spawn(move || {
        let mut out = Vec::new();
        let _ = stdout.read_to_end(&mut out);
        out
    });
    loop {
        match child.try_wait() {
            Ok(Some(_)) => break,
            Ok(None) if std::time::Instant::now() < deadline => std::thread::sleep(std::time::Duration::from_millis(15)),
            _ => {
                let _ = child.kill();
                let _ = child.wait();
                return None;
            }
        }
    }
    Some(String::from_utf8_lossy(&reader.join().ok()?).into_owned())
}

/// The variables in what `read_login_env` printed: NAME=value separated by NUL (or, from an `env` without -0, by newlines).
#[cfg(not(windows))]
fn parse_env(printed: &str) -> Option<Vec<(String, String)>> {
    let body = printed.rsplit_once("__TIDE_ENV__")?.1;
    let sep = if body.contains('\0') { '\0' } else { '\n' };
    let vars: Vec<(String, String)> = body
        .split(sep)
        .filter_map(|entry| entry.split_once('='))
        .filter(|(name, _)| !name.is_empty() && name.chars().all(|c| c.is_ascii_alphanumeric() || c == '_'))
        // Per-shell state, not the user's environment.
        .filter(|(name, _)| !["_", "PWD", "OLDPWD", "SHLVL", "TERM_PROGRAM"].contains(name))
        .map(|(name, value)| (name.to_string(), value.to_string()))
        .collect();
    vars.iter().any(|(name, _)| name == "PATH").then_some(vars)
}

/// Splits off a trailing, unfinished UTF-8 sequence, so a character cut between two reads isn't garbled.
pub(crate) fn split_utf8(buf: &[u8]) -> usize {
    let len = buf.len();
    for back in 1..=3.min(len) {
        let b = buf[len - back];
        if b & 0xC0 == 0x80 {
            continue; // a continuation byte: keep looking for the start
        }
        let need = if b >= 0xF0 { 4 } else if b >= 0xE0 { 3 } else if b >= 0xC0 { 2 } else { 1 };
        return if need > back { len - back } else { len };
    }
    len
}

fn pump(app: AppHandle, id: u32, mut from: impl Read + Send + 'static, err: bool) -> std::thread::JoinHandle<()> {
    std::thread::spawn(move || {
        let mut buf = vec![0u8; 8192];
        let mut held: Vec<u8> = Vec::new();
        loop {
            let n = match from.read(&mut buf) {
                Ok(0) | Err(_) => break,
                Ok(n) => n,
            };
            held.extend_from_slice(&buf[..n]);
            let cut = split_utf8(&held);
            if cut > 0 {
                let text = String::from_utf8_lossy(&held[..cut]).into_owned();
                held.drain(..cut);
                let _ = app.emit("shell://output", Output { id, text, err });
            }
        }
        if !held.is_empty() {
            let _ = app.emit("shell://output", Output { id, text: String::from_utf8_lossy(&held).into_owned(), err });
        }
    })
}

/// Adds `env` to a command's environment, with the toolchain folders TIde's settings name first on
/// PATH (unless `env` has a PATH of its own):
/// - TIDE_PATH: extra folders, one per line. It's TIde's own, so the command doesn't get it.
/// - CEDEV: the CE toolchain; its bin folder (ez80-clang, convbin, and make on Windows).
/// - NDLESS_HOME: the Ndless SDK; <NDLESS_HOME>/bin and <NDLESS_HOME>/ndless-sdk/bin, so Ndless
///   makefiles find nspire-gcc, nspire-ld, genzehn and make-prg.
/// Only folders that exist go on PATH.
pub(crate) fn add_env(cmd: &mut Command, env: Option<HashMap<String, String>>) {
    // The user's own environment first (their shell's startup files), under everything TIde adds.
    #[cfg(not(windows))]
    let login: Vec<(String, String)> = login_env().unwrap_or_default();
    #[cfg(windows)]
    let login: Vec<(String, String)> = Vec::new();
    let from_login = |name: &str| login.iter().find(|(n, _)| n == name).map(|(_, v)| std::ffi::OsString::from(v));
    for (name, value) in &login {
        cmd.env(name, value);
    }
    let Some(mut env) = env else { return };
    let extra = env.remove("TIDE_PATH");
    // The extra toolchains (tools.rs): TIDE_TOOL_<NAME> is where each is, from its setting.
    let mut tool_bins: Vec<std::path::PathBuf> = Vec::new();
    #[cfg(desktop)]
    let mut tool_vars = Vec::new();
    #[cfg(desktop)]
    for kind in crate::tools::KINDS {
        if let Some(home) = env.remove(&format!("TIDE_TOOL_{}", kind.to_uppercase())) {
            let (bins, vars) = crate::tools::layout(kind, &home);
            tool_bins.extend(bins);
            tool_vars.extend(vars.into_iter().filter(|v| !v.value.is_empty()));
        }
    }
    if !env.contains_key("PATH") {
        let bins = toolchain_bins(extra.as_deref(), env.get("CEDEV").map(String::as_str), env.get("NDLESS_HOME").map(String::as_str), tool_bins);
        if let (false, Some(path)) = (bins.is_empty(), from_login("PATH").or_else(|| std::env::var_os("PATH"))) {
            let all = bins.into_iter().chain(std::env::split_paths(&path));
            if let Ok(joined) = std::env::join_paths(all) {
                cmd.env("PATH", joined);
            }
        }
    }
    #[cfg(desktop)]
    for var in tool_vars {
        if env.contains_key(var.name) {
            continue;
        }
        // A list keeps what's in the environment already, after the tool's folder.
        let value = match (var.list, from_login(var.name).or_else(|| std::env::var_os(var.name))) {
            (true, Some(old)) if !old.is_empty() => std::env::join_paths(std::iter::once(PathBuf::from(&var.value)).chain(std::env::split_paths(&old))).unwrap_or_else(|_| var.value.clone().into()),
            _ => var.value.clone().into(),
        };
        cmd.env(var.name, value);
    }
    cmd.envs(env);
}

/// The folders `add_env` puts first on PATH, in order: TIDE_PATH's, then the CE toolchain's, then the Ndless SDK's,
/// then the extra toolchains'.
fn toolchain_bins(extra: Option<&str>, cedev: Option<&str>, ndless: Option<&str>, tools: Vec<std::path::PathBuf>) -> Vec<std::path::PathBuf> {
    use std::path::{Path, PathBuf};
    let mut dirs: Vec<PathBuf> = extra
        .map(|list| list.lines().map(str::trim).filter(|l| !l.is_empty()).map(PathBuf::from).collect())
        .unwrap_or_default();
    if let Some(home) = cedev.filter(|h| !h.trim().is_empty()) {
        dirs.push(Path::new(home.trim()).join("bin"));
    }
    if let Some(home) = ndless.filter(|h| !h.trim().is_empty()) {
        dirs.extend(["bin", "ndless-sdk/bin"].iter().map(|sub| Path::new(home.trim()).join(sub)));
    }
    dirs.extend(tools);
    dirs.retain(|p| p.is_dir());
    dirs.dedup();
    dirs
}

/// Starts `line` in the shell, in `dir`, with `env` added to its environment. Output and the exit
/// come as events with this `id`.
#[tauri::command]
pub fn shell_run(app: AppHandle, shells: State<Shells>, id: u32, dir: String, line: String, env: Option<HashMap<String, String>>) -> Result<(), String> {
    let mut cmd = shell_command(&line);
    cmd.current_dir(&dir).stdin(Stdio::piped()).stdout(Stdio::piped()).stderr(Stdio::piped());
    // Tools that color their output when they see a terminal keep it plain, but still show progress.
    cmd.env("TERM", "dumb").env("CLICOLOR", "0");
    add_env(&mut cmd, env);
    let mut child = cmd.spawn().map_err(|e| format!("Couldn't start the shell: {e}"))?;
    let stdout = child.stdout.take().unwrap();
    let stderr = child.stderr.take().unwrap();
    let stdin = child.stdin.take();
    let child = Arc::new(Mutex::new(child));
    shells.0.lock().unwrap().insert(id, Running { child: child.clone(), stdin });
    let out = pump(app.clone(), id, stdout, false);
    let err = pump(app.clone(), id, stderr, true);
    std::thread::spawn(move || {
        let _ = out.join();
        let _ = err.join();
        // Output is done; wait for the process itself, polling so Stop can still reach it.
        let code = loop {
            match child.lock().unwrap().try_wait() {
                Ok(Some(status)) => break status.code(),
                Ok(None) => {}
                Err(_) => break None,
            }
            std::thread::sleep(std::time::Duration::from_millis(20));
        };
        let _ = app.emit("shell://exit", Exit { id, code });
    });
    Ok(())
}

/// Forgets a finished command (its exit event has arrived).
#[tauri::command]
pub fn shell_forget(shells: State<Shells>, id: u32) {
    shells.0.lock().unwrap().remove(&id);
}

/// Sends text to a running command's input, such as an answer to a prompt.
#[tauri::command]
pub fn shell_input(shells: State<Shells>, id: u32, text: String) -> Result<(), String> {
    let mut all = shells.0.lock().unwrap();
    let running = all.get_mut(&id).ok_or("That command has finished.")?;
    let stdin = running.stdin.as_mut().ok_or("That command doesn't take input.")?;
    stdin.write_all(text.as_bytes()).and_then(|_| stdin.flush()).map_err(|e| e.to_string())
}

/// Stops a running command and everything it started.
#[tauri::command]
pub fn shell_stop(shells: State<Shells>, id: u32) -> Result<(), String> {
    let all = shells.0.lock().unwrap();
    let Some(running) = all.get(&id) else { return Ok(()) };
    let mut child = running.child.lock().unwrap();
    let pid = child.id();
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        // cmd's children keep running if only cmd is killed: end the whole tree.
        let _ = Command::new("taskkill").args(["/T", "/F", "/PID", &pid.to_string()]).creation_flags(0x0800_0000).output();
    }
    #[cfg(not(windows))]
    {
        let _ = Command::new("kill").args(["-TERM", &format!("-{pid}")]).output();
    }
    let _ = child.kill();
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[cfg(not(windows))]
    #[test]
    fn the_login_environment_is_read_after_the_marker() {
        // Startup files may print things of their own before it; only what follows the marker is the environment.
        let printed = "Welcome!\n__TIDE_ENV__PATH=/a:/b\0HOME=/home/x\0_=/usr/bin/env\0SHLVL=3\0MULTI=one\ntwo\0";
        let vars = parse_env(printed).unwrap();
        assert!(vars.contains(&("PATH".to_string(), "/a:/b".to_string())));
        assert!(vars.contains(&("MULTI".to_string(), "one\ntwo".to_string())));
        assert!(!vars.iter().any(|(n, _)| n == "_" || n == "SHLVL"), "per-shell state is left out");
        assert!(parse_env("__TIDE_ENV__HOME=/x\0").is_none(), "no PATH: not an environment");
        assert!(parse_env("no marker").is_none());
    }

    #[cfg(not(windows))]
    #[test]
    fn a_shell_with_any_name_is_asked_and_one_that_cannot_answer_is_left_alone() {
        let dir = std::env::temp_dir().join(format!("tide-shellname-{}", std::process::id()));
        std::fs::create_dir_all(&dir).unwrap();
        // A bash by another name, as tosh is to a program that only knows the usual names.
        let bash = std::process::Command::new("sh").args(["-c", "command -v bash"]).output().unwrap();
        let bash = String::from_utf8_lossy(&bash.stdout).trim().to_string();
        if !bash.is_empty() {
            let odd = dir.join("tosh");
            std::os::unix::fs::symlink(&bash, &odd).unwrap();
            let vars = read_login_env(odd.to_str().unwrap()).expect("answers under any name");
            assert!(vars.iter().any(|(n, _)| n == "PATH"));
        }
        // One that isn't a shell (it ignores -c and prints nothing useful), a missing one, and a folder.
        assert!(read_login_env("/bin/true").is_none());
        assert!(read_login_env("/no/such/shell").is_none());
        assert!(read_login_env(dir.to_str().unwrap()).is_none());
        std::fs::remove_dir_all(dir).unwrap();
    }

    #[cfg(not(windows))]
    #[test]
    fn a_shell_that_takes_only_dash_c_still_answers() {
        // A shell with none of -l or -i (one a project made itself): it's asked again with fewer options.
        let dir = std::env::temp_dir().join(format!("tide-minshell-{}", std::process::id()));
        std::fs::create_dir_all(&dir).unwrap();
        let shell = dir.join("minsh");
        std::fs::write(&shell, "#!/bin/sh\n[ \"$1\" = \"-c\" ] || exit 2\nexec /bin/sh -c \"$2\"\n").unwrap();
        std::os::unix::fs::PermissionsExt::set_mode(&mut std::fs::metadata(&shell).unwrap().permissions(), 0o755);
        std::fs::set_permissions(&shell, std::os::unix::fs::PermissionsExt::from_mode(0o755)).unwrap();
        let vars = read_login_env(shell.to_str().unwrap()).expect("answers with -c alone");
        assert!(vars.iter().any(|(n, _)| n == "PATH"));
        std::fs::remove_dir_all(dir).unwrap();
    }

    #[cfg(not(windows))]
    #[test]
    fn a_build_sees_what_an_interactive_login_shell_sets() {
        // A shell whose startup files put a folder on PATH only for interactive shells, as /etc/bash.bashrc does.
        let Ok(bash) = std::process::Command::new("bash").arg("--version").output() else { return };
        assert!(bash.status.success());
        let home = std::env::temp_dir().join(format!("tide-login-{}", std::process::id()));
        std::fs::create_dir_all(home.join("opt")).unwrap();
        std::fs::write(home.join(".bashrc"), format!("export PATH=\"{}:$PATH\"\nexport FROM_RC=yes\n", home.join("opt").display())).unwrap();
        std::fs::write(home.join(".bash_profile"), "[ -f ~/.bashrc ] && . ~/.bashrc\n").unwrap();
        let out = std::process::Command::new("bash")
            .env("HOME", &home)
            .args(["-l", "-i", "-c", "printf '__TIDE_ENV__'; env -0"])
            .stdin(std::process::Stdio::null())
            .output()
            .unwrap();
        let vars = parse_env(&String::from_utf8_lossy(&out.stdout)).unwrap();
        let path = vars.iter().find(|(n, _)| n == "PATH").unwrap().1.clone();
        assert!(path.starts_with(&home.join("opt").display().to_string()), "{path}");
        assert!(vars.contains(&("FROM_RC".to_string(), "yes".to_string())));
        std::fs::remove_dir_all(home).unwrap();
    }

    #[test]
    fn splits_utf8_only_at_character_boundaries() {
        let text = "aé€😀".as_bytes(); // 1, 2, 3 and 4 bytes
        assert_eq!(split_utf8(text), text.len());
        assert_eq!(split_utf8(&text[..text.len() - 1]), text.len() - 4); // half an emoji held back
        assert_eq!(split_utf8(&text[..2]), 1); // half an é held back
        assert_eq!(split_utf8(b"plain"), 5);
    }

    #[test]
    fn the_shell_gets_its_environment() {
        #[cfg(windows)]
        let line = "echo first && echo %TIDE_TEST_ENV%";
        #[cfg(not(windows))]
        let line = "echo first && echo \"$TIDE_TEST_ENV\"";
        let mut cmd = shell_command(line);
        let mut env = HashMap::new();
        env.insert("TIDE_TEST_ENV".to_string(), "from-tide".to_string());
        add_env(&mut cmd, Some(env));
        let out = cmd.output().unwrap();
        let text = String::from_utf8_lossy(&out.stdout);
        assert!(text.contains("first") && text.contains("from-tide"), "{text}");
    }

    #[cfg(all(desktop, not(windows)))]
    #[test]
    fn an_extra_toolchain_is_on_path_with_its_variables() {
        let base = std::env::temp_dir().join(format!("tide-tool-env-{}", std::process::id()));
        std::fs::create_dir_all(base.join("fasmg/bin")).unwrap();
        std::fs::create_dir_all(base.join("fasmg/include")).unwrap();
        let mut cmd = shell_command("echo \"$PATH\" && echo \"$INCLUDE\"");
        let mut env = HashMap::new();
        env.insert("TIDE_TOOL_FASMG".to_string(), base.join("fasmg").to_string_lossy().into_owned());
        add_env(&mut cmd, Some(env));
        let out = String::from_utf8_lossy(&cmd.output().unwrap().stdout).into_owned();
        let mut lines = out.lines();
        assert!(lines.next().unwrap().starts_with(&format!("{}:", base.join("fasmg/bin").display())), "{out}");
        assert!(lines.next().unwrap().starts_with(&base.join("fasmg/include").to_string_lossy().into_owned()), "{out}");
        std::fs::remove_dir_all(base).unwrap();
    }

    #[test]
    fn the_shell_runs_pipes_and_and() {
        #[cfg(windows)]
        let line = "echo one && echo two | findstr two";
        #[cfg(not(windows))]
        let line = "echo one && echo two | grep two";
        let out = shell_command(line).output().unwrap();
        let text = String::from_utf8_lossy(&out.stdout);
        assert!(out.status.success());
        assert!(text.contains("one") && text.contains("two"), "{text}");
    }

    #[test]
    fn toolchain_bins_keeps_folders_that_exist_in_order() {
        let base = std::env::temp_dir().join(format!("tide-bins-{}", std::process::id()));
        let extra = base.join("extra");
        let cedev = base.join("CEdev");
        let ndless = base.join("ndless");
        for dir in [extra.clone(), cedev.join("bin"), ndless.join("ndless-sdk/bin")] {
            std::fs::create_dir_all(dir).unwrap();
        }
        let list = format!("{}\n{}\n", extra.display(), base.join("missing").display());
        let bins = toolchain_bins(Some(&list), cedev.to_str(), ndless.to_str(), Vec::new());
        assert_eq!(bins, vec![extra, cedev.join("bin"), ndless.join("ndless-sdk/bin")]);
        assert!(toolchain_bins(None, Some("  "), None, Vec::new()).is_empty());
        std::fs::remove_dir_all(base).unwrap();
    }
}
