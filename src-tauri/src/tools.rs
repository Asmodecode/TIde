// The extra toolchains TIde installs next to the CE toolchain (toolchain.rs), each into its own folder of
// TIde's data folder (toolchains/<name>), and puts on PATH for builds and terminals:
//   fasmg   the flat assembler for the eZ80 (and others), with the ez80 include files: bin/fasmg, include/
//   sdcc    the Small Device C Compiler, for the z80 of the TI-83/84 Plus: bin/sdcc, bin/sdasz80
//   z88dk   another z80 C toolchain: bin/zcc, with its configuration in lib/config
//   py2ez80 Python compiled to a CE program (it calls the CE toolchain): bin/py2ez80
//   tivars  a Python library for reading and writing TI's files: lib/tivars
// Each has a setting that says where it is (an empty one means "on PATH"), as the CE toolchain does.
use crate::toolchain::{ToolchainStatus, command, display, exe, run, which};
use std::fs;
use std::path::{Path, PathBuf};

pub const KINDS: [&str; 5] = ["fasmg", "sdcc", "z88dk", "py2ez80", "tivars"];

const SDCC_VERSION: &str = "4.6.0";
const Z88DK_VERSION: &str = "2.5";

pub fn is_tool(kind: &str) -> bool {
    KINDS.contains(&kind)
}

/// An environment variable a tool needs. `list`: a list of folders (INCLUDE, PYTHONPATH) that the tool's
/// folder is put first in, not replacing what's there.
pub struct Var {
    pub name: &'static str,
    pub value: String,
    pub list: bool,
}

/// The folders of a tool's programs and the variables it needs, from its folder. Only folders that exist;
/// with an empty `home`, none, and the variables with empty values (which take them away).
pub fn layout(kind: &str, home: &str) -> (Vec<PathBuf>, Vec<Var>) {
    let home = home.trim();
    let at = |sub: &str| if home.is_empty() { String::new() } else { display(Path::new(home).join(sub)) };
    let var = |name: &'static str, value: String, list: bool| Var { name, value, list };
    let (bins, vars): (Vec<&str>, Vec<Var>) = match kind {
        "fasmg" => (vec!["bin"], vec![var("INCLUDE", at("include"), true)]),
        "sdcc" => (vec!["bin"], vec![var("SDCC_HOME", at(""), false)]),
        "z88dk" => (vec!["bin"], vec![var("ZCCCFG", at("lib/config"), false)]),
        "py2ez80" => (vec!["bin"], vec![]),
        "tivars" => (vec![], vec![var("PYTHONPATH", at("lib"), true)]),
        _ => (vec![], vec![]),
    };
    let dirs = if home.is_empty() { Vec::new() } else { bins.iter().map(|b| Path::new(home).join(b)).filter(|d| d.is_dir()).collect() };
    // A variable pointing at nothing is left out (a half-typed setting), but an empty home still names
    // the variables, so that they can be taken away.
    let vars = vars.into_iter().filter(|v| v.value.is_empty() || Path::new(&v.value).exists()).collect();
    (dirs, vars)
}

/// The program that says a tool is there.
fn program(kind: &str) -> &'static str {
    match kind {
        "fasmg" => "fasmg",
        "sdcc" => "sdcc",
        "z88dk" => "zcc",
        "py2ez80" => "py2ez80",
        _ => "",
    }
}

/// Whether a tool is installed: in its folder (the setting), or its program on PATH.
pub fn status(kind: &str, home: Option<String>) -> Result<ToolchainStatus, String> {
    if !is_tool(kind) {
        return Err(format!("TIde doesn't know the toolchain \"{kind}\"."));
    }
    let home = home.map(|h| h.trim().to_string()).filter(|h| !h.is_empty());
    if kind == "tivars" {
        let there = |h: &Path| h.join("lib/tivars/__init__.py").is_file();
        let folder = home.as_deref().map(PathBuf::from).filter(|h| there(h));
        // A pip install counts too.
        let pip = folder.is_none()
            && ["python3", "python"].iter().any(|py| command(py).args(["-c", "import tivars"]).output().is_ok_and(|o| o.status.success()));
        return Ok(ToolchainStatus { found: folder.is_some() || pip, path: folder.map(display), make: true });
    }
    let (bins, _) = layout(kind, home.as_deref().unwrap_or(""));
    let found = which(program(kind), &bins);
    let path = found.as_deref().and_then(Path::parent).map(|bin| {
        // <home>/bin/<program> is in <home>; a program elsewhere on PATH is in its own folder.
        let in_home = bins.iter().any(|b| b == bin);
        display(if in_home { bin.parent().unwrap_or(bin).to_path_buf() } else { bin.to_path_buf() })
    });
    Ok(ToolchainStatus { found: found.is_some(), path, make: true })
}

// ── Downloading ──

fn fetch(url: &str, to: &Path, what: &str) -> Result<(), String> {
    // curl ships with Windows 10+, macOS and Linux, and follows redirects to the file.
    run(
        command("curl").args(["--location", "--fail", "--silent", "--show-error", "--output"]).arg(to).arg(url),
        &format!("Downloading {what}"),
    )
}

fn fetch_text(url: &str, what: &str) -> Result<String, String> {
    let out = command("curl")
        .args(["--location", "--fail", "--silent", "--show-error"])
        .arg(url)
        .output()
        .map_err(|e| format!("Could not run Downloading {what}: {e}"))?;
    if !out.status.success() {
        return Err(format!("Downloading {what} failed: {}", String::from_utf8_lossy(&out.stderr).trim()));
    }
    Ok(String::from_utf8_lossy(&out.stdout).into_owned())
}

/// Unpacks a .zip into `dest`, keeping the programs' permissions when the archive has them.
fn unzip(archive: &Path, dest: &Path, what: &str) -> Result<(), String> {
    let file = fs::File::open(archive).map_err(|e| e.to_string())?;
    let mut zip = zip::ZipArchive::new(file).map_err(|e| format!("Unpacking {what} failed: {e}"))?;
    zip.extract(dest).map_err(|e| format!("Unpacking {what} failed: {e}"))
}

/// Unpacks a tar archive (.tar.gz, .tar.bz2) into `dest` with the system's tar, which Windows 10+ and macOS
/// have; on Linux .tar.bz2 needs the bzip2 program.
fn untar(archive: &Path, dest: &Path, what: &str) -> Result<(), String> {
    run(command("tar").arg("-xf").arg(archive).arg("-C").arg(dest), &format!("Unpacking {what}"))
}

/// The folder under `dir` (at most `depth` levels down) that has `marker` in it.
fn find_with(dir: &Path, marker: &str, depth: u32) -> Option<PathBuf> {
    if dir.join(marker).exists() {
        return Some(dir.to_path_buf());
    }
    if depth == 0 {
        return None;
    }
    fs::read_dir(dir).ok()?.flatten().map(|e| e.path()).filter(|p| p.is_dir()).find_map(|p| find_with(&p, marker, depth - 1))
}

#[cfg(unix)]
fn make_executable(path: &Path) -> Result<(), String> {
    use std::os::unix::fs::PermissionsExt;
    fs::set_permissions(path, fs::Permissions::from_mode(0o755)).map_err(|e| format!("{}: {e}", path.display()))
}
#[cfg(not(unix))]
fn make_executable(_: &Path) -> Result<(), String> {
    Ok(())
}

/// The name of fasmg's download on its page, which changes with each version: fasmg.<version>.zip.
fn fasmg_zip_name(page: &str) -> Option<String> {
    let start = page.find("href=\"fasmg.")? + "href=\"".len();
    let name = &page[start..start + page[start..].find('"')?];
    (name.ends_with(".zip") && name.chars().all(|c| c.is_ascii_alphanumeric() || c == '.')).then(|| name.to_string())
}

/// fasmg's program for this system, in its download.
fn fasmg_program() -> Result<&'static str, String> {
    if cfg!(windows) {
        Ok("fasmg.exe")
    } else if cfg!(target_os = "macos") {
        Ok("source/macos/x64/fasmg") // x86-64; Apple silicon runs it too
    } else if cfg!(all(target_os = "linux", target_arch = "x86_64")) {
        Ok("fasmg.x64")
    } else {
        Err("fasmg has no program for this system. Build it from https://flatassembler.net/download.php".into())
    }
}

fn install_fasmg(target: &Path, work: &Path) -> Result<(), String> {
    let program = fasmg_program()?;
    let page = fetch_text("https://flatassembler.net/download.php", "fasmg")?;
    let name = fasmg_zip_name(&page).ok_or("fasmg's download page has no download in it.")?;
    let zip = work.join("fasmg.zip");
    fetch(&format!("https://flatassembler.net/{name}"), &zip, "fasmg")?;
    let assembler = work.join("fasmg");
    unzip(&zip, &assembler, "fasmg")?;
    let includes = work.join("fasmg-ez80.zip");
    fetch("https://github.com/jacobly0/fasmg-ez80/archive/refs/heads/main.zip", &includes, "the ez80 include files")?;
    let unpacked = work.join("fasmg-ez80");
    unzip(&includes, &unpacked, "the ez80 include files")?;
    let root = find_with(&unpacked, "ez80.inc", 2).ok_or("The ez80 include files' download has no ez80.inc in it.")?;
    fs::create_dir_all(target.join("bin")).map_err(|e| e.to_string())?;
    fs::create_dir_all(target.join("include")).map_err(|e| e.to_string())?;
    let dest = target.join("bin").join(exe("fasmg"));
    fs::copy(assembler.join(program), &dest).map_err(|e| format!("fasmg's download has no {program}: {e}"))?;
    make_executable(&dest)?;
    for file in fs::read_dir(&root).map_err(|e| e.to_string())?.flatten() {
        let path = file.path();
        if path.is_file() && matches!(path.extension().and_then(|e| e.to_str()), Some("inc" | "alm")) {
            fs::copy(&path, target.join("include").join(file.file_name())).map_err(|e| e.to_string())?;
        }
    }
    let _ = fs::copy(assembler.join("license.txt"), target.join("fasmg-license.txt"));
    let _ = fs::copy(root.join("LICENSE"), target.join("fasmg-ez80-license.txt"));
    Ok(())
}

fn install_sdcc(target: &Path, work: &Path) -> Result<(), String> {
    let v = SDCC_VERSION;
    let sf = "https://sourceforge.net/projects/sdcc/files";
    if cfg!(windows) {
        // The installer, run quietly into the folder (its own /D= must be last, and has no quotes).
        let setup = work.join("sdcc-setup.exe");
        fetch(&format!("{sf}/sdcc-win64/{v}/sdcc-{v}-x64-setup.exe/download"), &setup, "SDCC")?;
        let mut cmd = command(&display(setup));
        cmd.arg("/S").arg(format!("/D={}", display(target.to_path_buf())));
        return run(&mut cmd, "Installing SDCC");
    }
    let url = if cfg!(target_os = "macos") {
        format!("{sf}/sdcc-macos-amd64/{v}/sdcc-{v}-x86_64-apple-macosx.tar.bz2/download")
    } else if cfg!(all(target_os = "linux", target_arch = "x86_64")) {
        format!("{sf}/sdcc-linux-amd64/{v}/sdcc-{v}-amd64-unknown-linux2.5.tar.bz2/download")
    } else {
        return Err("SDCC has no download for this system. Build it from https://sdcc.sourceforge.net/".into());
    };
    let archive = work.join("sdcc.tar.bz2");
    fetch(&url, &archive, "SDCC")?;
    let unpacked = work.join("sdcc");
    fs::create_dir_all(&unpacked).map_err(|e| e.to_string())?;
    untar(&archive, &unpacked, "SDCC").map_err(|e| format!("{e} (Unpacking .tar.bz2 needs the bzip2 program.)"))?;
    let root = find_with(&unpacked, "bin/sdcc", 3).ok_or("SDCC's download has no compiler in it.")?;
    fs::rename(&root, target).map_err(|e| format!("Couldn't move SDCC into place: {e}"))
}

fn install_z88dk(target: &Path, work: &Path) -> Result<(), String> {
    let v = Z88DK_VERSION;
    let name = if cfg!(windows) {
        format!("z88dk-win32-{v}.zip")
    } else if cfg!(target_os = "macos") {
        format!("z88dk-osx-{v}.zip")
    } else {
        return Err("z88dk has no ready-made download for Linux. Install it with snap install z88dk, or build it from https://github.com/z88dk/z88dk/wiki/installation".into());
    };
    let zip = work.join("z88dk.zip");
    fetch(&format!("https://github.com/z88dk/z88dk/releases/download/v{v}/{name}"), &zip, "z88dk (about 80 MB)")?;
    let unpacked = work.join("z88dk");
    unzip(&zip, &unpacked, "z88dk")?;
    let root = find_with(&unpacked, "lib/config", 3).ok_or("z88dk's download has no configuration in it.")?;
    // The zip may not keep which files are programs.
    #[cfg(unix)]
    if let Ok(bins) = fs::read_dir(root.join("bin")) {
        for bin in bins.flatten().filter(|b| b.path().is_file()) {
            make_executable(&bin.path())?;
        }
    }
    fs::rename(&root, target).map_err(|e| format!("Couldn't move z88dk into place: {e}"))
}

fn install_py2ez80(target: &Path, work: &Path) -> Result<(), String> {
    if !cfg!(windows) {
        return Err("py2ez80 only has a download for Windows. On this system build it from https://github.com/Voblit/py2ez80 (it's written in D).".into());
    }
    let json = fetch_text("https://api.github.com/repos/Voblit/py2ez80/releases/latest", "py2ez80")?;
    let release: serde_json::Value = serde_json::from_str(&json).map_err(|e| format!("py2ez80's release page: {e}"))?;
    let url = release["assets"]
        .as_array()
        .into_iter()
        .flatten()
        .find(|a| a["name"].as_str().is_some_and(|n| n.ends_with(".exe")))
        .and_then(|a| a["browser_download_url"].as_str())
        .ok_or("py2ez80's latest release has no program in it.")?;
    let file = work.join("py2ez80.exe");
    fetch(url, &file, "py2ez80")?;
    fs::create_dir_all(target.join("bin")).map_err(|e| e.to_string())?;
    fs::copy(&file, target.join("bin").join(exe("py2ez80"))).map(|_| ()).map_err(|e| e.to_string())
}

fn install_tivars(target: &Path, work: &Path) -> Result<(), String> {
    let json = fetch_text("https://pypi.org/pypi/tivars/json", "tivars")?;
    let info: serde_json::Value = serde_json::from_str(&json).map_err(|e| format!("tivars' page on PyPI: {e}"))?;
    let url = info["urls"]
        .as_array()
        .into_iter()
        .flatten()
        .find(|u| u["packagetype"] == "bdist_wheel")
        .and_then(|u| u["url"].as_str())
        .ok_or("tivars has no download on PyPI.")?;
    let wheel = work.join("tivars.whl");
    fetch(url, &wheel, "tivars")?;
    let lib = target.join("lib");
    fs::create_dir_all(&lib).map_err(|e| e.to_string())?;
    // A wheel is a zip of the package itself.
    unzip(&wheel, &lib, "tivars")?;
    if !lib.join("tivars/__init__.py").is_file() {
        return Err("tivars' download has no package in it.".into());
    }
    Ok(())
}

/// Downloads a tool into `<base>/<name>` (replacing the last install) and returns its folder.
pub fn install_into(kind: &str, base: &Path) -> Result<String, String> {
    if !is_tool(kind) {
        return Err(format!("TIde doesn't know the toolchain \"{kind}\"."));
    }
    let target = base.join(kind);
    let work = base.join(format!("download-{kind}"));
    let _ = fs::remove_dir_all(&work);
    fs::create_dir_all(&work).map_err(|e| e.to_string())?;
    // Into a folder of its own first, so a failed install leaves the one that was there.
    let staged = work.join("installed");
    fs::create_dir_all(&staged).map_err(|e| e.to_string())?;
    let result = match kind {
        "fasmg" => install_fasmg(&staged, &work),
        "sdcc" if cfg!(windows) => install_sdcc(&staged, &work),
        "sdcc" => {
            // fs::rename needs the destination not to exist, but SDCC's unpacking makes it.
            let _ = fs::remove_dir(&staged);
            install_sdcc(&staged, &work)
        }
        "z88dk" => {
            let _ = fs::remove_dir(&staged);
            install_z88dk(&staged, &work)
        }
        "py2ez80" => install_py2ez80(&staged, &work),
        _ => install_tivars(&staged, &work),
    };
    if let Err(e) = result {
        let _ = fs::remove_dir_all(&work);
        return Err(e);
    }
    let _ = fs::remove_dir_all(&target);
    fs::rename(&staged, &target).map_err(|e| format!("Couldn't move {kind} into place: {e}"))?;
    let _ = fs::remove_dir_all(&work);
    Ok(display(target))
}

/// Downloads a tool into TIde's data folder (toolchains/<name>); resolves with its folder, for its setting.
#[tauri::command(async)]
pub fn tool_install(app: tauri::AppHandle, kind: String) -> Result<String, String> {
    use tauri::Manager;
    let base = app.path().app_data_dir().map_err(|e| e.to_string())?.join("toolchains");
    install_into(&kind, &base)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn fasmgs_download_is_found_on_its_page() {
        let page = r#"<a href="fasmg.l8vn.zip">fasmg</a> <a href="fasmg.kbl.zip.sig">x</a>"#;
        assert_eq!(fasmg_zip_name(page).as_deref(), Some("fasmg.l8vn.zip"));
        assert_eq!(fasmg_zip_name("nothing here"), None);
        assert_eq!(fasmg_zip_name(r#"<a href="fasmg.zip/../x">"#), None);
    }

    #[test]
    fn layouts_name_each_tools_folders_and_variables() {
        let base = std::env::temp_dir().join(format!("tide-tools-{}", std::process::id()));
        for dir in ["fasmg/bin", "fasmg/include", "z88dk/bin", "z88dk/lib/config", "tivars/lib"] {
            fs::create_dir_all(base.join(dir)).unwrap();
        }
        let home = |name: &str| display(base.join(name));
        let (bins, vars) = layout("fasmg", &home("fasmg"));
        assert_eq!(bins, vec![base.join("fasmg/bin")]);
        assert_eq!((vars[0].name, vars[0].value.as_str(), vars[0].list), ("INCLUDE", home("fasmg/include").as_str(), true));
        let (_, vars) = layout("z88dk", &home("z88dk"));
        assert_eq!(vars[0].value, home("z88dk/lib/config"));
        let (bins, vars) = layout("tivars", &home("tivars"));
        assert!(bins.is_empty());
        assert_eq!(vars[0].name, "PYTHONPATH");
        // An empty setting takes the variables away; a folder that isn't there sets none.
        let (bins, vars) = layout("fasmg", "");
        assert!(bins.is_empty() && vars[0].value.is_empty());
        assert!(layout("fasmg", &home("nowhere")).1.is_empty());
        fs::remove_dir_all(base).unwrap();
    }

    #[test]
    fn status_finds_a_program_in_its_folder() {
        let base = std::env::temp_dir().join(format!("tide-tool-status-{}", std::process::id()));
        fs::create_dir_all(base.join("sdcc/bin")).unwrap();
        fs::write(base.join("sdcc/bin").join(exe("sdcc")), "").unwrap();
        let found = status("sdcc", Some(display(base.join("sdcc")))).unwrap();
        assert!(found.found);
        assert_eq!(found.path, Some(display(base.join("sdcc"))));
        assert!(status("mystery", None).is_err());
        fs::remove_dir_all(base).unwrap();
    }
}
