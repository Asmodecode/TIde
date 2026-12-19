#[cfg(desktop)]
use std::fs;
#[cfg(desktop)]
use std::path::PathBuf;
#[cfg(desktop)]
use std::sync::Mutex;
#[cfg(desktop)]
use tauri::Manager;

#[cfg(desktop)]
#[cfg(target_os = "linux")]
mod desktop_entry;
#[cfg(desktop)]
mod askpass;
#[cfg(desktop)]
mod calc;
#[cfg(desktop)]
mod link;
#[cfg(desktop)]
mod emulator;
#[cfg(desktop)]
mod git;
#[cfg(any(desktop, target_os = "android"))]
mod project;
#[cfg(any(desktop, target_os = "android"))]
mod pty;
#[cfg(desktop)]
mod serial;
#[cfg(any(desktop, target_os = "android"))]
mod shell;
#[cfg(any(desktop, target_os = "android"))]
mod toolchain;
#[cfg(desktop)]
mod tools;
#[cfg(desktop)]
mod update;
#[cfg(any(desktop, target_os = "android"))]
mod watch;

#[cfg(desktop)]
const EXTENSION: &str = ".tide.txt";

#[cfg(desktop)]
/// TI-OS program names: 1–8 chars, A–Z/0–9, first char a letter.
fn valid_name(name: &str) -> Result<String, String> {
    let name = name.to_ascii_uppercase();
    let ok = (1..=8).contains(&name.len())
        && name
            .chars()
            .all(|c| c.is_ascii_uppercase() || c.is_ascii_digit())
        && name.chars().next().is_some_and(|c| c.is_ascii_uppercase());
    if ok {
        Ok(name)
    } else {
        Err(format!("\"{name}\" is not a valid program name"))
    }
}

#[cfg(desktop)]
fn programs_dir(app: &tauri::AppHandle) -> Result<PathBuf, String> {
    let dir = app
        .path()
        .app_data_dir()
        .map_err(|e| e.to_string())?
        .join("programs");
    fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    Ok(dir)
}

#[cfg(desktop)]
/// The folder extensions are installed in, created if needed.
#[tauri::command]
fn extensions_dir(app: tauri::AppHandle) -> Result<String, String> {
    let dir = app
        .path()
        .app_data_dir()
        .map_err(|e| e.to_string())?
        .join("extensions");
    fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    Ok(dir.to_string_lossy().into_owned())
}

#[cfg(desktop)]
/// Opens a folder in the system's file manager: the extensions folder, or one inside it.
#[tauri::command]
fn reveal_extension(app: tauri::AppHandle, path: Option<String>) -> Result<(), String> {
    let root = PathBuf::from(extensions_dir(app)?);
    let dir = match path {
        Some(p) => {
            let p = PathBuf::from(p);
            if !p.starts_with(&root) {
                return Err("That isn't in the extensions folder.".into());
            }
            p
        }
        None => root,
    };
    #[cfg(target_os = "windows")]
    let program = "explorer";
    #[cfg(target_os = "macos")]
    let program = "open";
    #[cfg(not(any(target_os = "windows", target_os = "macos")))]
    let program = "xdg-open";
    std::process::Command::new(program)
        .arg(&dir)
        .spawn()
        .map(|_| ())
        .map_err(|e| e.to_string())
}

#[cfg(desktop)]
/// Opens the folder a file or folder is in, in the system's file manager, with it selected where the
/// file manager can (Explorer, Finder); elsewhere the folder opens.
#[tauri::command]
fn reveal_path(path: String) -> Result<(), String> {
    let p = PathBuf::from(&path);
    if !p.exists() {
        return Err(format!("{path} doesn't exist."));
    }
    #[cfg(target_os = "windows")]
    let mut cmd = {
        let mut c = std::process::Command::new("explorer");
        // explorer exits with 1 even when it works, and wants the backslashes.
        c.arg(format!("/select,{}", path.replace('/', "\\")));
        c
    };
    #[cfg(target_os = "macos")]
    let mut cmd = {
        let mut c = std::process::Command::new("open");
        c.arg("-R").arg(&p);
        c
    };
    #[cfg(not(any(target_os = "windows", target_os = "macos")))]
    let mut cmd = {
        let dir = p.parent().map(PathBuf::from).unwrap_or(p.clone());
        let mut c = std::process::Command::new("xdg-open");
        c.arg(dir);
        c
    };
    cmd.spawn().map(|_| ()).map_err(|e| e.to_string())
}

#[cfg(desktop)]
/// .TIdeex files TIde was opened with (double-clicked, or Open with), until the page takes them.
struct OpenedFiles(Mutex<Vec<String>>);

#[cfg(desktop)]
fn tideex_paths(args: impl Iterator<Item = String>) -> Vec<String> {
    args.filter(|a| a.to_lowercase().ends_with(".tideex"))
        .collect()
}

#[cfg(desktop)]
/// The .TIdeex files TIde was opened with since the page last asked.
#[tauri::command]
fn take_opened_files(state: tauri::State<OpenedFiles>) -> Vec<String> {
    std::mem::take(&mut *state.0.lock().unwrap())
}

#[cfg(desktop)]
fn program_path(app: &tauri::AppHandle, name: &str) -> Result<PathBuf, String> {
    Ok(programs_dir(app)?.join(format!("{}{EXTENSION}", valid_name(name)?)))
}

#[cfg(desktop)]
#[tauri::command]
fn save_program(app: tauri::AppHandle, name: String, source: String) -> Result<(), String> {
    fs::write(program_path(&app, &name)?, source).map_err(|e| e.to_string())
}

#[cfg(desktop)]
#[tauri::command]
fn load_program(app: tauri::AppHandle, name: String) -> Result<String, String> {
    fs::read_to_string(program_path(&app, &name)?).map_err(|e| e.to_string())
}

#[cfg(desktop)]
#[tauri::command]
fn delete_program(app: tauri::AppHandle, name: String) -> Result<(), String> {
    fs::remove_file(program_path(&app, &name)?).map_err(|e| e.to_string())
}

#[cfg(desktop)]
#[tauri::command]
fn list_programs(app: tauri::AppHandle) -> Result<Vec<String>, String> {
    let mut names: Vec<String> = fs::read_dir(programs_dir(&app)?)
        .map_err(|e| e.to_string())?
        .filter_map(Result::ok)
        .filter_map(|entry| {
            entry
                .file_name()
                .to_str()?
                .strip_suffix(EXTENSION)
                .map(str::to_owned)
        })
        .collect();
    names.sort();
    Ok(names)
}

#[cfg(desktop)]
/// When git runs TIde as its askpass (askpass.rs): the exit code, after asking the running TIde.
/// None when TIde was started to open its window.
pub fn askpass_client() -> Option<i32> {
    askpass::client()
}

#[cfg(desktop)]
pub fn run() {
    // The calculator link's library runs on WebAssembly threads, which need SharedArrayBuffer. WebKitGTK only gives it to
    // a cross-origin isolated page, and never isolates the app's own tauri:// pages, whatever headers they're sent with;
    // this JavaScriptCore option turns it on. Set before anything else runs, so no other thread is reading the environment.
    #[cfg(target_os = "linux")]
    unsafe {
        std::env::set_var("JSC_useSharedArrayBuffer", "1");
    }
    // On Wayland the window's app ID is GTK's program name (the binary, "tide"), and the desktop
    // finds the window's icon by a .desktop file of that exact name. The bundles install TIde.desktop.
    #[cfg(target_os = "linux")]
    glib::set_prgname(Some("TIde"));
    // ...and builds that don't install TIde.desktop (the .tar.gz, an AppImage, tauri dev) write their own.
    #[cfg(target_os = "linux")]
    desktop_entry::ensure();

    tauri::Builder::default()
        // Windows and Linux pass a double-clicked file on the command line; macOS sends RunEvent::Opened.
        .manage(shell::Shells::default())
        .manage(pty::Ptys::default())
        .manage(watch::FolderWatch::default())
        .manage(OpenedFiles(Mutex::new(tideex_paths(
            std::env::args().skip(1),
        ))))
        // First, so a second TIde (started by a tide:// link, or a double-clicked .TIdeex) hands over to this one.
        .plugin(tauri_plugin_single_instance::init(|app, args, _cwd| {
            use tauri::Emitter;
            let files = tideex_paths(args.into_iter());
            if !files.is_empty() {
                app.state::<OpenedFiles>().0.lock().unwrap().extend(files);
                let _ = app.emit("tide://opened-files", ());
            }
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.unminimize();
                let _ = window.set_focus();
            }
        }))
        .plugin(tauri_plugin_deep_link::init())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_process::init())
        .setup(|_app| {
            // An AppImage or a portable build isn't installed, so nothing registers tide:// for it: it does so itself.
            #[cfg(any(target_os = "linux", windows))]
            {
                use tauri_plugin_deep_link::DeepLinkExt;
                let _ = _app.deep_link().register_all();
            }
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            update::update_check,
            update::update_install_tar,
            save_program,
            load_program,
            delete_program,
            list_programs,
            project::list_dir,
            project::read_text_file,
            project::write_text_file,
            project::write_binary_file,
            project::run_make,
            project::read_binary_file,
            project::run_command,
            project::create_dir,
            project::delete_path,
            project::move_path,
            git::git_status,
            askpass::git_askpass_answer,
            git::git_show,
            git::git_stage,
            git::git_unstage,
            git::git_commit,
            git::git_push,
            git::git_pull,
            git::git_init,
            git::git_fetch,
            git::git_discard,
            git::git_branches,
            git::git_switch,
            git::git_stash,
            emulator::emulator_status,
            toolchain::toolchain_status,
            toolchain::toolchain_install_ce,
            toolchain::toolchain_set_path,
            tools::tool_install,
            emulator::emulator_install,
            emulator::emulator_stage,
            emulator::emulator_run,
            calc::calc_files,
            calc::calc_set_rom,
            calc::calc_set_nspire,
            calc::calc_set_nspire_image,
            calc::calc_remove_rom,
            calc::calc_remove_nspire,
            calc::calc_nspire_flash_write,
            calc::calc_read,
            link::link_devices,
            link::link_open,
            link::link_close,
            link::link_is_open,
            link::link_set_configuration,
            link::link_claim,
            link::link_release,
            link::link_alternate,
            link::link_control_in,
            link::link_control_out,
            link::link_transfer_out,
            link::link_transfer_in,
            link::link_clear_halt,
            link::link_reset,
            link::link_string,
            calc::calc_read_program,
            calc::find_clibs,
            extensions_dir,
            reveal_extension,
            reveal_path,
            take_opened_files,
            shell::shell_run,
            shell::shell_input,
            shell::shell_stop,
            shell::shell_forget,
            pty::pty_open,
            pty::pty_write,
            pty::pty_resize,
            pty::pty_kill,
            serial::serial_ports,
            serial::serial_open,
            serial::serial_close,
            serial::serial_signals,
            serial::serial_write,
            serial::serial_read,
            watch::watch_folder
        ])
        .build(tauri::generate_context!())
        .expect("error while building tauri application")
        .run(|_app, _event| {
            // A closed window stops watching its folders.
            if let tauri::RunEvent::WindowEvent { label, event: tauri::WindowEvent::Destroyed, .. } = &_event {
                watch::forget_window(_app, label);
            }
            #[cfg(any(target_os = "macos", target_os = "ios"))]
            if let tauri::RunEvent::Opened { urls } = &_event {
                use tauri::Emitter;
                let files = tideex_paths(
                    urls.iter()
                        .filter_map(|u| u.to_file_path().ok())
                        .map(|p| p.to_string_lossy().into_owned()),
                );
                if !files.is_empty() {
                    _app.state::<OpenedFiles>().0.lock().unwrap().extend(files);
                    let _ = _app.emit("tide://opened-files", ());
                }
            }
        });
}

/// The Android app. Files are real files in the app's own folder, builds and the terminal run native
/// programs (the CE toolchain TIde downloads on first run, toolchain.rs), and the page uses the same
/// commands as the desktop app for them (src/store.ts). The calculator emulators still run in the
/// page, and there's no git, USB, serial port or CEmu app on a phone.
#[cfg(target_os = "android")]
#[tauri::mobile_entry_point]
pub fn run() {
    tauri::Builder::default()
        .manage(shell::Shells::default())
        .manage(pty::Ptys::default())
        .manage(watch::FolderWatch::default())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![
            project::list_dir,
            project::read_text_file,
            project::write_text_file,
            project::write_binary_file,
            project::run_make,
            project::read_binary_file,
            project::run_command,
            project::create_dir,
            project::delete_path,
            project::move_path,
            toolchain::toolchain_status,
            toolchain::toolchain_install_ce,
            toolchain::toolchain_set_path,
            toolchain::android_home,
            shell::shell_run,
            shell::shell_input,
            shell::shell_stop,
            shell::shell_forget,
            pty::pty_open,
            pty::pty_write,
            pty::pty_resize,
            pty::pty_kill,
            watch::watch_folder
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

/// Which app installed this one: "altstore", "sidestore" or "livecontainer", or "" when it can't tell. A
/// sideloader writes its own marks into Info.plist, and LiveContainer runs it from its own folder.
#[cfg(all(mobile, not(target_os = "android")))]
#[tauri::command]
fn ios_sideloader() -> &'static str {
    let Ok(exe) = std::env::current_exe() else { return "" };
    let path = exe.to_string_lossy().to_string();
    if path.contains("LiveContainer") || path.contains("/Documents/Applications/") {
        return "livecontainer";
    }
    let plist = exe.parent().map(|d| d.join("Info.plist")).and_then(|p| std::fs::read(p).ok()).unwrap_or_default();
    // Both add a URL scheme to an app they install, so they can open it: "sidestore-<bundle id>" or "altstore-<bundle id>".
    let has = |needle: &str| plist.windows(needle.len()).any(|w| w == needle.as_bytes());
    if has("sidestore-") {
        "sidestore"
    } else if has("altstore-") {
        "altstore"
    } else {
        ""
    }
}

#[cfg(all(mobile, not(target_os = "android")))]
static DOWNLOADED: std::sync::atomic::AtomicU64 = std::sync::atomic::AtomicU64::new(0);
#[cfg(all(mobile, not(target_os = "android")))]
static DOWNLOAD_TOTAL: std::sync::atomic::AtomicU64 = std::sync::atomic::AtomicU64::new(0);

/// Downloads a TIde release file into memory, counting the bytes for `download_progress`.
#[cfg(all(mobile, not(target_os = "android")))]
fn fetch_release(url: &str) -> Result<Vec<u8>, String> {
    use std::io::Read;
    use std::sync::atomic::Ordering;
    if !url.starts_with("https://github.com/XSamuraiCoder/TIde/releases/") {
        return Err("Not a TIde release address".into());
    }
    DOWNLOADED.store(0, Ordering::Relaxed);
    DOWNLOAD_TOTAL.store(0, Ordering::Relaxed);
    let res = ureq::get(url).call().map_err(|e| e.to_string())?;
    let total = res.header("content-length").and_then(|v| v.parse::<u64>().ok()).unwrap_or(0);
    DOWNLOAD_TOTAL.store(total, Ordering::Relaxed);
    let mut reader = res.into_reader();
    let mut bytes: Vec<u8> = Vec::with_capacity(total as usize);
    let mut chunk = [0u8; 64 * 1024];
    loop {
        let n = reader.read(&mut chunk).map_err(|e| e.to_string())?;
        if n == 0 {
            break;
        }
        bytes.extend_from_slice(&chunk[..n]);
        DOWNLOADED.store(bytes.len() as u64, Ordering::Relaxed);
    }
    Ok(bytes)
}

/// Downloads a TIde release file and hands the bytes to the page (which offers them to the share sheet). The page
/// can't fetch it: GitHub's download host sends no cross-site permission. `download_progress` reports how far it is.
#[cfg(all(mobile, not(target_os = "android")))]
#[tauri::command]
async fn download_release(url: String) -> Result<tauri::ipc::Response, String> {
    tauri::async_runtime::spawn_blocking(move || fetch_release(&url).map(tauri::ipc::Response::new))
        .await
        .map_err(|e| e.to_string())?
}

/// TIde's own folder in LiveContainer's Applications. LiveContainer loads a guest app inside its own process, so the
/// executable path can be LiveContainer's: then look for TIde in the Applications folder near the home folders
/// (LC_HOME_PATH is LiveContainer's; HOME is the guest's, inside LiveContainer's Documents).
#[cfg(all(mobile, not(target_os = "android")))]
fn livecontainer_app() -> Result<std::path::PathBuf, String> {
    use std::path::{Path, PathBuf};
    let is_tide = |dir: &Path| {
        let plist = std::fs::read(dir.join("Info.plist")).unwrap_or_default();
        plist.windows(13).any(|w| w == b"com.tide.tide")
    };
    let exe = std::env::current_exe().unwrap_or_default();
    if let Some(dir) = exe.parent() {
        if dir.extension().is_some_and(|e| e == "app") && is_tide(dir) && dir.to_string_lossy().contains("/Applications/") {
            return Ok(dir.to_path_buf());
        }
    }
    let homes: Vec<PathBuf> = ["LC_HOME_PATH", "HOME", "CFFIXED_USER_HOME"].iter().filter_map(std::env::var_os).map(PathBuf::from).collect();
    for home in &homes {
        for base in home.ancestors().take(6) {
            for apps in [base.join("Applications"), base.join("Documents/Applications")] {
                let Ok(entries) = std::fs::read_dir(&apps) else { continue };
                if let Some(found) = entries.flatten().map(|e| e.path()).find(|p| p.extension().is_some_and(|e| e == "app") && is_tide(p)) {
                    return Ok(found);
                }
            }
        }
    }
    Err(format!("TIde's folder in LiveContainer wasn't found. Running from {}; home folders {:?}", exe.display(), homes))
}

/// Inside LiveContainer the app is a folder (Documents/Applications/TIde.app) that LiveContainer runs. An IPA is a zip
/// with Payload/TIde.app in it, so the new app is unpacked over this folder (each file written beside the old one,
/// then renamed over it, so the running binary is never half written). The page then calls `quit_app`.
#[cfg(all(mobile, not(target_os = "android")))]
#[tauri::command]
async fn install_in_livecontainer(url: String) -> Result<u32, String> {
    tauri::async_runtime::spawn_blocking(move || {
        use std::io::{Cursor, Read, Write};
        use std::os::unix::fs::PermissionsExt;
        let app = livecontainer_app()?;
        let bytes = fetch_release(&url)?;
        let mut zip = zip::ZipArchive::new(Cursor::new(bytes)).map_err(|e| e.to_string())?;
        let mut written = 0u32;
        for i in 0..zip.len() {
            let mut entry = zip.by_index(i).map_err(|e| e.to_string())?;
            let name = entry.name().to_string();
            // Payload/<Name>.app/<inside>
            let mut parts = name.splitn(3, '/');
            let (Some("Payload"), Some(folder), Some(inside)) = (parts.next(), parts.next(), parts.next()) else { continue };
            if !folder.ends_with(".app") || inside.is_empty() || inside.split('/').any(|p| p == ".." || p.is_empty() && !inside.ends_with('/')) {
                continue;
            }
            let target = app.join(inside);
            if entry.is_dir() || inside.ends_with('/') {
                std::fs::create_dir_all(&target).map_err(|e| e.to_string())?;
                continue;
            }
            if let Some(dir) = target.parent() {
                std::fs::create_dir_all(dir).map_err(|e| e.to_string())?;
            }
            let mut data = Vec::with_capacity(entry.size() as usize);
            entry.read_to_end(&mut data).map_err(|e| e.to_string())?;
            let temp = target.with_extension("tide-new");
            let mut file = std::fs::File::create(&temp).map_err(|e| e.to_string())?;
            file.write_all(&data).map_err(|e| e.to_string())?;
            drop(file);
            let mode = entry.unix_mode().unwrap_or(0o644);
            std::fs::set_permissions(&temp, std::fs::Permissions::from_mode(mode)).map_err(|e| e.to_string())?;
            std::fs::rename(&temp, &target).map_err(|e| e.to_string())?;
            written += 1;
        }
        if written == 0 {
            return Err("The download has no app in it".to_string());
        }
        // The new binary isn't patched or signed for LiveContainer. LiveContainer does both at the next launch when
        // its record of the app (LCAppInfo.plist, LCPatchRevision) is out of date, so mark it that way.
        let record = app.join("LCAppInfo.plist");
        if record.exists() {
            let mut info = plist::Value::from_file(&record).map_err(|e| e.to_string())?;
            if let Some(info) = info.as_dictionary_mut() {
                info.insert("LCPatchRevision".into(), plist::Value::Integer((-1i64).into()));
            }
            info.to_file_binary(&record).map_err(|e| e.to_string())?;
        }
        Ok(written)
    })
    .await
    .map_err(|e| e.to_string())?
}

/// Closes the app with exit code 0 (after an update, so LiveContainer starts the new one next time).
#[cfg(all(mobile, not(target_os = "android")))]
#[tauri::command]
fn quit_app() {
    std::process::exit(0);
}

/// Bytes downloaded and bytes in all (0 when unknown) for `download_release`.
#[cfg(all(mobile, not(target_os = "android")))]
#[tauri::command]
fn download_progress() -> (u64, u64) {
    use std::sync::atomic::Ordering;
    (DOWNLOADED.load(Ordering::Relaxed), DOWNLOAD_TOTAL.load(Ordering::Relaxed))
}

/// The iPhone and iPad: the page only.
#[cfg(all(mobile, not(target_os = "android")))]
#[tauri::mobile_entry_point]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![ios_sideloader, download_release, download_progress, install_in_livecontainer, quit_app])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
