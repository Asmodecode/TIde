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
        // Android's shell is /system/bin/sh (toybox's commands: cp, mkdir, rm, ...).
        let (program, args) = unix_shell(std::env::var("SHELL").ok().as_deref());
        let mut c = Command::new(program);
        if args.is_empty() {
            c.arg("-c").arg(line);
        } else {
            // The login shell sets up the environment its startup files make, then hands over to sh with TIde's own
            // folders and variables put back on top of it (add_env's TIDE_PRE), as a profile may reset PATH. The line
            // travels in the environment, not through the login shell's own quoting (fish's differs from sh's).
            c.args(args).arg("-c").arg(r#"exec /bin/sh -c 'eval "$TIDE_PRE"; eval "$TIDE_LINE"'"#).env("TIDE_LINE", line);
        }
        c.process_group(0); // so Stop ends everything the line started
        c
    }
}

/// The shell a build line runs in, and the options before `-c`: the user's own shell as a login shell, so what their
/// startup files set (PATH and the toolchains in it, variables) is there, as in TIde's terminal. A shell not known to take
/// these options, a missing one, and Android get the plain `sh`.
#[cfg(not(windows))]
fn unix_shell(user_shell: Option<&str>) -> (String, Vec<&'static str>) {
    let plain = || (if cfg!(target_os = "android") { "/system/bin/sh" } else { "/bin/sh" }.to_string(), Vec::new());
    if cfg!(target_os = "android") {
        return plain();
    }
    let Some(shell) = user_shell.filter(|s| std::path::Path::new(s).is_file()) else { return plain() };
    let name = std::path::Path::new(shell).file_name().and_then(|n| n.to_str()).unwrap_or("");
    let args = match name {
        // zsh reads PATH exports in .zshrc, which only an interactive shell does (quietly, without a terminal).
        "zsh" => vec!["-l", "-i"],
        // bash's login files usually source .bashrc; -i here would print "no job control" into the build output.
        "bash" | "fish" | "dash" | "ksh" | "sh" => vec!["-l"],
        _ => return plain(),
    };
    (shell.to_string(), args)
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
    let mut pre = String::new();
    if !env.contains_key("PATH") {
        let bins = toolchain_bins(extra.as_deref(), env.get("CEDEV").map(String::as_str), env.get("NDLESS_HOME").map(String::as_str), tool_bins);
        if !bins.is_empty() {
            let dirs: Vec<String> = bins.iter().map(|b| sh_quote(&b.to_string_lossy())).collect();
            pre.push_str(&format!("PATH={}:\"$PATH\"; export PATH; ", dirs.join(":")));
        }
        if let (false, Some(path)) = (bins.is_empty(), std::env::var_os("PATH")) {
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
        let value = match (var.list, std::env::var_os(var.name)) {
            (true, Some(old)) if !old.is_empty() => std::env::join_paths(std::iter::once(PathBuf::from(&var.value)).chain(std::env::split_paths(&old))).unwrap_or_else(|_| var.value.clone().into()),
            _ => var.value.clone().into(),
        };
        cmd.env(var.name, value);
        let quoted = sh_quote(&var.value);
        pre.push_str(&if var.list { format!("{n}={quoted}${{{n}:+:${n}}}; export {n}; ", n = var.name) } else { format!("{}={quoted}; export {}; ", var.name, var.name) });
    }
    cmd.env("TIDE_PRE", pre);
    cmd.envs(env);
}

/// `text` as one single-quoted word of sh.
fn sh_quote(text: &str) -> String {
    format!("'{}'", text.replace('\'', r"'\''"))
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
    fn a_build_runs_in_the_users_login_shell() {
        // A real shell: the user's own, as a login shell.
        let (program, args) = unix_shell(Some("/bin/sh"));
        assert_eq!((program.as_str(), args), ("/bin/sh", vec!["-l"]));
        // Not set, missing, or one not known to take -l: the plain sh, as before.
        assert_eq!(unix_shell(None), ("/bin/sh".to_string(), vec![]));
        assert_eq!(unix_shell(Some("/no/such/shell")), ("/bin/sh".to_string(), vec![]));
        let weird = std::env::current_exe().unwrap(); // exists, but isn't a shell this knows
        assert_eq!(unix_shell(weird.to_str()), ("/bin/sh".to_string(), vec![]));
        // The line really goes through it: PATH from a login profile reaches the command.
        let out = shell_command("echo $0 ok").output().unwrap();
        assert!(String::from_utf8_lossy(&out.stdout).contains("ok"));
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
