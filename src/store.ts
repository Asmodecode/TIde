import type { ToolKind } from "./tools";
import { invoke } from "@tauri-apps/api/core";
import { BROWSER, webCalc, webFs } from "./webfs";
import { ANDROID_APP, DESKTOP_APP } from "./platform";

export interface Store {
  list(): Promise<string[]>;
  load(name: string): Promise<string>;
  save(name: string, source: string): Promise<void>;
  remove(name: string): Promise<void>;
}

/** TI-OS program names: 1–8 chars, A–Z/0–9, first char a letter. Returns "" if nothing usable. */
export function normalizeName(raw: string): string {
  const cleaned = raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
  return cleaned.replace(/^[0-9]+/, "").slice(0, 8);
}

const tauriStore: Store = {
  list: () => invoke<string[]>("list_programs"),
  load: (name) => invoke<string>("load_program", { name }),
  save: (name, source) => invoke<void>("save_program", { name, source }),
  remove: (name) => invoke<void>("delete_program", { name }),
};

const PREFIX = "tide:";
const browserStore: Store = {
  async list() {
    return Object.keys(localStorage)
      .filter((k) => k.startsWith(PREFIX))
      .map((k) => k.slice(PREFIX.length))
      .sort();
  },
  async load(name) {
    return localStorage.getItem(PREFIX + name) ?? "";
  },
  async save(name, source) {
    localStorage.setItem(PREFIX + name, source);
  },
  async remove(name) {
    localStorage.removeItem(PREFIX + name);
  },
};

/** The pref that turns on the Android app's native toolchain (toolchain/android): files are real files and builds run native programs, as on the desktop. */
export const ANDROID_NATIVE_PREF = "tide-pref-android-native";
/** The Android app running native, as the desktop does (on unless File → "Native toolchain" turned it off). */
export const NATIVE_ANDROID = (() => {
  try { return ANDROID_APP && localStorage.getItem(ANDROID_NATIVE_PREF) !== "0"; } catch { return ANDROID_APP; }
})();
const isTauri = DESKTOP_APP || NATIVE_ANDROID;
// Programs saved with a name are the desktop app's (lib.rs); the Android app keeps them in the page.
export const store: Store = DESKTOP_APP ? tauriStore : browserStore;

// ── Project folders and file IO (desktop app only) ─────────────────────────

export interface Entry {
  name: string;
  path: string;
  isDir: boolean;
}
export interface GitResult {
  ok: boolean;
  output: string;
}
export interface GitFile {
  path: string;
  index: string;
  worktree: string;
}
export interface GitStatus {
  repo: boolean;
  branch: string;
  upstream: boolean;
  ahead: number;
  behind: number;
  files: GitFile[];
  /** The repository's top folder, which git's paths start from (as git spells it: "/" on Windows too). */
  top: string;
}

/** The repository's top folder spelled as `like` (a path TIde has) spells paths: "\\" on Windows. */
export function gitTop(status: GitStatus, like: string): string {
  const top = status.top || like;
  return like.includes("\\") ? top.replace(/\//g, "\\") : top;
}
export interface Git {
  status(dir: string): Promise<GitStatus>;
  /** A file as git has it: in the last commit ("HEAD") or staged ("index"); null if it isn't there. */
  show(dir: string, rev: "HEAD" | "index", path: string): Promise<Uint8Array | null>;
  stage(dir: string, paths: string[]): Promise<GitResult>;
  unstage(dir: string, paths: string[]): Promise<GitResult>;
  /** `amend`: into the last commit, keeping its message if `message` is empty. */
  commit(dir: string, message: string, amend?: boolean): Promise<GitResult>;
  /** Pushes; a branch with no upstream is published to the first remote. */
  push(dir: string): Promise<GitResult>;
  pull(dir: string): Promise<GitResult>;
  fetch(dir: string): Promise<GitResult>;
  init(dir: string): Promise<GitResult>;
  /** Throws away unstaged changes: `paths` go back to what's staged, `untracked` files are deleted. */
  discard(dir: string, paths: string[], untracked: string[]): Promise<GitResult>;
  /** Local branches, then remotes' branches that have no local one. */
  branches(dir: string): Promise<GitBranch[]>;
  /** Switches branch: a new one (`create`), a local one, or a remote's (`remote`), which gets a local one tracking it. */
  switchBranch(dir: string, name: string, create: boolean, remote?: boolean): Promise<GitResult>;
  /** Puts every change aside on the stash, or with `pop`, brings the last back. */
  stash(dir: string, pop: boolean): Promise<GitResult>;
}

export interface GitBranch {
  name: string;
  current: boolean;
  remote: boolean;
}

/** The calculator's files: its emulator cores and the user's ROMs. */
/** What's stored: the CE ROMs, the other models' ROMs, and the TI-Nspire's two images (with their sizes). */
export interface CalcFileList {
  /** The CE-family ROMs (TI-84 Plus CE, TI-83 Premium CE, TI-82 AEP), by name in ce/. */
  ces: string[];
  /** The other models' ROMs, by name in roms/. */
  roms: string[];
  nspire: { boot1: boolean; flash: boolean; boot1_size?: number | null; flash_size?: number | null };
}

export interface CalcFiles {
  files(): Promise<CalcFileList>;
  /** A core's script or WebAssembly, "ce/" or "roms/" and a stored ROM's name, or "nspire/boot1.img" / "nspire/flash.img". */
  read(name: string): Promise<Uint8Array>;
  /** Keeps a ROM; returns "ce:" (a CE's) or "rom:" and the name it's kept under, or "nspire" (an Nspire flash image). */
  setRom(path: string): Promise<string>;
  /** Removes "ce/" and a CE ROM's name, or another model's ROM by its name. */
  removeRom(name: string): Promise<void>;
  /** Keeps one of the Nspire's images, after checking its size; returns the size. */
  setNspireImage(part: "boot1" | "flash", path: string): Promise<number>;
  removeNspire(): Promise<void>;
  /** Saves the emulated Nspire's flash back, so what was sent to it stays for next time. */
  writeNspireFlash(bytes: Uint8Array): Promise<void>;
}

export interface Fs {
  /** Whether files and folders can be opened: in the desktop app, and in the web version. */
  available: boolean;
  /** The desktop app, with its shell, git, the CEmu app and updates. */
  desktop: boolean;
  /** The web version. */
  web: boolean;
  /** The Android app running its native toolchain: the desktop's files, shell and builds, without git, USB, the CEmu app or updates. */
  android?: boolean;
  /** Web only: opens or makes a project kept in the browser's storage. */
  pickBrowserProject?(): Promise<string | null>;
  calc: CalcFiles;
  pickFolder(): Promise<string | null>;
  /** A save dialog; the filter defaults to TI-84 programs. */
  pickSaveFile(
    defaultName: string,
    filter?: { name: string; extensions: string[] },
  ): Promise<string | null>;
  pickFile(label: string, extensions: string[]): Promise<string | null>;
  pickFiles(label: string, extensions: string[]): Promise<string[]>;
  readBinary(path: string): Promise<Uint8Array>;
  /** The CE C libraries (clibs.8xg) from the project or the toolchain, if they are anywhere TIde looks. */
  findClibs(projectRoot: string | null, cedev?: string): Promise<string | null>;
  readDir(path: string): Promise<Entry[]>;
  readFile(path: string): Promise<string>;
  writeFile(path: string, contents: string): Promise<void>;
  writeBinary(path: string, bytes: Uint8Array): Promise<void>;
  runMake(dir: string): Promise<{ ok: boolean; output: string }>;
  /** Runs a command; `env`, when given, is added to its environment (NDLESS_HOME also puts the SDK's bin on PATH). */
  runCommand(
    dir: string,
    command: string,
    args: string[],
    env?: Record<string, string>,
  ): Promise<{ ok: boolean; output: string }>;
  /**
   * Runs a command line in the system shell in `dir`, streaming its output. `env` is added to its
   * environment (NDLESS_HOME also puts the Ndless SDK's bin folders on PATH).
   */
  runShell(
    dir: string,
    line: string,
    onOutput: (text: string, err: boolean) => void,
    env?: Record<string, string>,
  ): ShellRun;
  /** Watches folders (and all in them) for changes, for this window, replacing what it watched before; [] stops. */
  watchFolders(paths: string[]): Promise<void>;
  /** The user's home folder. */
  homeDir(): Promise<string>;
  createDir(path: string): Promise<void>;
  /** The folder extensions are installed in. */
  extensionsDir(): Promise<string>;
  /** Opens the extensions folder, or a folder in it, in the system's file manager. */
  revealExtension(path?: string): Promise<void>;
  /** Opens the folder a file or folder is in, in the system's file manager, with it selected where that can. */
  revealPath(path: string): Promise<void>;
  /** .TIdeex files TIde was opened with, since this was last asked. */
  takeOpenedFiles(): Promise<string[]>;
  deletePath(path: string, permanent: boolean): Promise<void>;
  /** Moves a file or folder to `to` (its new full path), which mustn't exist yet. */
  movePath(from: string, to: string): Promise<void>;
  git: Git;
  emulator: Emulator;
  /** The toolchains projects build with (toolchain.rs): whether they're installed, and installing the CE toolchain. */
  toolchain: {
    status(kind: ToolchainKind, home: string): Promise<ToolchainStatus>;
    /** Downloads the CE toolchain into TIde's data folder; resolves with its folder. */
    installCe(): Promise<string>;
    /** Puts the toolchain's programs on the user's PATH, from its setting (empty: takes them off). */
    setPath(kind: ToolchainKind, home: string): Promise<void>;
    /** Downloads one of the extra toolchains (tools.ts) into TIde's data folder; resolves with its folder. */
    installTool(kind: ToolKind): Promise<string>;
  };
}

/** "ce": the CE C/C++ toolchain (CEdev). "ndless": the Ndless SDK, for the TI-Nspire. "luna": Luna, which packs .tns scripts. */
export type ToolchainKind = "ce" | "ndless" | "luna" | ToolKind;
export interface ToolchainStatus {
  found: boolean;
  /** The toolchain's folder, or Luna's program. */
  path: string | null;
  /** Whether make is there too. */
  make: boolean;
}

/** CEmu, downloaded on first use and started as its own program. */
export interface Emulator {
  status(): Promise<string | null>;
  install(): Promise<string>;
  stage(name: string, bytes: number[]): Promise<string>;
  run(files: string[], launch?: string): Promise<void>;
}

const desktopOnly = () =>
  Promise.reject(new Error("That needs the desktop app."));

/** A command line running in the shell. */
export interface ShellRun {
  /** Resolves with the exit code when it ends: null if it was stopped. Rejects if it couldn't start. */
  done: Promise<number | null>;
  /** Sends text to its input, such as an answer and a newline. */
  input(text: string): Promise<void>;
  /** Stops it and everything it started. */
  stop(): Promise<void>;
}

// Output and exits arrive as events for every running command, told apart by id.
const shellRuns = new Map<
  number,
  {
    onOutput: (text: string, err: boolean) => void;
    resolve: (code: number | null) => void;
  }
>();
let shellEvents: Promise<unknown> | null = null;
const listenShell = () =>
  (shellEvents ??= import("@tauri-apps/api/event").then(({ listen }) =>
    Promise.all([
      listen<{ id: number; text: string; err: boolean }>(
        "shell://output",
        (e) =>
          shellRuns.get(e.payload.id)?.onOutput(e.payload.text, e.payload.err),
      ),
      listen<{ id: number; code: number | null }>("shell://exit", (e) => {
        const run = shellRuns.get(e.payload.id);
        if (!run) return;
        shellRuns.delete(e.payload.id);
        void invoke("shell_forget", { id: e.payload.id });
        run.resolve(e.payload.code);
      }),
    ]),
  ));

function runShell(
  dir: string,
  line: string,
  onOutput: (text: string, err: boolean) => void,
  env?: Record<string, string>,
): ShellRun {
  const id = Math.floor(Math.random() * 0x7fffffff);
  const exited = new Promise<number | null>((resolve) =>
    shellRuns.set(id, { onOutput, resolve }),
  );
  const started = listenShell().then(() =>
    invoke<void>("shell_run", { id, dir, line, env: env ?? null }),
  );
  started.catch(() => shellRuns.delete(id));
  return {
    done: started.then(() => exited),
    input: (text) => invoke<void>("shell_input", { id, text }),
    stop: () => invoke<void>("shell_stop", { id }),
  };
}

const baseFs: Fs = isTauri
  ? {
      available: true,
      desktop: true,
      web: false,
      calc: {
        files: () => invoke<CalcFileList>("calc_files"),
        read: async (name) =>
          new Uint8Array(await invoke<ArrayBuffer>("calc_read", { name })),
        setRom: (path) => invoke<string>("calc_set_rom", { path }),
        removeRom: (name) => invoke<void>("calc_remove_rom", { name }),
        setNspireImage: (part, path) => invoke<number>("calc_set_nspire_image", { part, path }),
        removeNspire: () => invoke<void>("calc_remove_nspire"),
        // As raw bytes, in 8 MB pieces: the last one sets the file's length.
        async writeNspireFlash(bytes) {
          const CHUNK = 8 * 1024 * 1024;
          for (let at = 0; at < bytes.length || at === 0; at += CHUNK) {
            await invoke("calc_nspire_flash_write", bytes.subarray(at, Math.min(at + CHUNK, bytes.length)), {
              headers: { "x-tide-offset": String(at), "x-tide-total": String(bytes.length) },
            });
            if (!bytes.length) break;
          }
        },
      },
      async pickFolder() {
        const { open } = await import("@tauri-apps/plugin-dialog");
        const picked = await open({ directory: true, multiple: false });
        return typeof picked === "string" ? picked : null;
      },
      async pickFile(label, extensions) {
        const { open } = await import("@tauri-apps/plugin-dialog");
        // No extensions: any file, such as a program without one.
        const picked = await open({
          multiple: false,
          title: label,
          filters: extensions.length ? [{ name: label, extensions }] : undefined,
        });
        return typeof picked === "string" ? picked : null;
      },
      async pickFiles(label, extensions) {
        const { open } = await import("@tauri-apps/plugin-dialog");
        const picked = await open({
          multiple: true,
          filters: [{ name: label, extensions }],
        });
        return Array.isArray(picked)
          ? picked
          : typeof picked === "string"
            ? [picked]
            : [];
      },
      findClibs: (projectRoot, cedev) =>
        invoke<string | null>("find_clibs", { projectRoot, cedev: cedev || null }),
      readBinary: async (path) =>
        new Uint8Array(await invoke<ArrayBuffer>("read_binary_file", { path })),
      async pickSaveFile(
        defaultName,
        filter = { name: "TI-84 program", extensions: ["8xp"] },
      ) {
        const { save } = await import("@tauri-apps/plugin-dialog");
        const picked = await save({
          defaultPath: defaultName,
          filters: [filter],
        });
        return typeof picked === "string" ? picked : null;
      },
      readDir: (path) => invoke<Entry[]>("list_dir", { path }),
      readFile: (path) => invoke<string>("read_text_file", { path }),
      writeFile: (path, contents) =>
        invoke<void>("write_text_file", { path, contents }),
      writeBinary: (path, bytes) =>
        invoke<void>("write_binary_file", { path, bytes: Array.from(bytes) }),
      runMake: (dir) =>
        invoke<{ ok: boolean; output: string }>("run_make", { dir }),
      createDir: (path) => invoke<void>("create_dir", { path }),
      extensionsDir: () => invoke<string>("extensions_dir"),
      revealExtension: (path) =>
        invoke<void>("reveal_extension", { path: path ?? null }),
      revealPath: (path) => invoke<void>("reveal_path", { path }),
      takeOpenedFiles: () => invoke<string[]>("take_opened_files"),
      deletePath: (path, permanent) =>
        invoke<void>("delete_path", { path, permanent }),
      movePath: (from, to) => invoke<void>("move_path", { from, to }),
      runCommand: (dir, command, args, env) =>
        invoke<{ ok: boolean; output: string }>("run_command", {
          dir,
          command,
          args,
          env: env ?? null,
        }),
      runShell,
      watchFolders: (paths) => invoke<void>("watch_folder", { paths }),
      homeDir: () => import("@tauri-apps/api/path").then((p) => p.homeDir()),
      git: {
        status: (dir) => invoke<GitStatus>("git_status", { dir }),
        show: async (dir, rev, path) => {
          const bytes = await invoke<number[] | null>("git_show", { dir, rev, path });
          return bytes ? new Uint8Array(bytes) : null;
        },
        stage: (dir, paths) => invoke<GitResult>("git_stage", { dir, paths }),
        unstage: (dir, paths) =>
          invoke<GitResult>("git_unstage", { dir, paths }),
        commit: (dir, message, amend) =>
          invoke<GitResult>("git_commit", { dir, message, amend: amend ?? false }),
        push: (dir) => invoke<GitResult>("git_push", { dir }),
        pull: (dir) => invoke<GitResult>("git_pull", { dir }),
        init: (dir) => invoke<GitResult>("git_init", { dir }),
        fetch: (dir) => invoke<GitResult>("git_fetch", { dir }),
        discard: (dir, paths, untracked) => invoke<GitResult>("git_discard", { dir, paths, untracked }),
        branches: (dir) => invoke<GitBranch[]>("git_branches", { dir }),
        switchBranch: (dir, name, create, remote) =>
          invoke<GitResult>("git_switch", { dir, name, create, remote: remote ?? false }),
        stash: (dir, pop) => invoke<GitResult>("git_stash", { dir, pop }),
      },
      toolchain: {
        status: (kind, home) => invoke<ToolchainStatus>("toolchain_status", { kind, home: home || null }),
        installCe: () => invoke<string>("toolchain_install_ce"),
        setPath: (kind, home) => invoke<void>("toolchain_set_path", { kind, home: home || null }),
        installTool: (kind) => invoke<string>("tool_install", { kind }),
      },
      emulator: {
        status: () => invoke<string | null>("emulator_status"),
        install: () => invoke<string>("emulator_install"),
        stage: (name, bytes) =>
          invoke<string>("emulator_stage", { name, bytes }),
        run: (files, launch) =>
          invoke<void>("emulator_run", { files, launch: launch ?? null }),
      },
    }
  : {
      // The web version: files from webfs.ts; no shell, git, CEmu app or updates.
      available: true,
      desktop: false,
      web: true,
      calc: webCalc,
      pickFolder: webFs.pickFolder,
      pickBrowserProject: webFs.pickBrowserProject,
      pickSaveFile: webFs.pickSaveFile,
      pickFile: webFs.pickFile,
      pickFiles: webFs.pickFiles,
      readBinary: webFs.readBinary,
      findClibs: webFs.findClibs,
      readDir: webFs.readDir,
      readFile: webFs.readFile,
      writeFile: webFs.writeFile,
      writeBinary: webFs.writeBinary,
      runMake: desktopOnly,
      runCommand: desktopOnly,
      runShell: () => ({
        done: Promise.reject(new Error("The terminal is in the desktop app.")),
        input: desktopOnly,
        stop: async () => {},
      }),
      homeDir: async () => BROWSER,
      watchFolders: async () => {},
      createDir: webFs.createDir,
      extensionsDir: webFs.extensionsDir,
      revealExtension: desktopOnly,
      revealPath: desktopOnly,
      takeOpenedFiles: async () => [],
      deletePath: (path) => webFs.deletePath(path),
      movePath: webFs.movePath,
      toolchain: {
        // The web version builds CE projects with its own toolchain, in the browser.
        status: async () => ({ found: true, path: null, make: true }),
        installCe: desktopOnly,
        setPath: async () => {},
        installTool: desktopOnly,
      },
      emulator: {
        status: async () => null,
        install: desktopOnly,
        stage: desktopOnly,
        run: desktopOnly,
      },
      git: {
        status: desktopOnly,
        show: desktopOnly,
        stage: desktopOnly,
        unstage: desktopOnly,
        commit: desktopOnly,
        push: desktopOnly,
        pull: desktopOnly,
        fetch: desktopOnly,
        init: desktopOnly,
        discard: desktopOnly,
        branches: desktopOnly,
        switchBranch: desktopOnly,
        stash: desktopOnly,
      },
    };

/** The Android app's native mode: the desktop's commands for files, shells, the terminal and the toolchain (lib.rs registers them), the page's own emulators, and none of git, USB, serial or the CEmu app. */
function androidNative(base: Fs): Fs {
  const home = () => invoke<string>("android_home");
  const unsupported = async (): Promise<never> => {
    throw new Error("That isn't available in the Android app.");
  };
  return {
    ...base,
    android: true,
    calc: webCalc,
    pickFolder: home, // the app's own projects folder: the toolchain's programs can only reach files there
    homeDir: home,
    extensionsDir: async () => {
      const dir = (await home()).replace(/\/projects$/, "/extensions");
      await base.createDir(dir).catch(() => {});
      return dir;
    },
    revealExtension: async () => {},
    revealPath: unsupported,
    takeOpenedFiles: async () => [],
    async findClibs(root, cedev) {
      for (const dir of [root && `${root}/bin`, root && `${root}/lib`, root, cedev && `${cedev}/lib`]) {
        if (!dir) continue;
        const path = `${dir}/clibs.8xg`;
        if (await base.readBinary(path).then(() => true, () => false)) return path;
      }
      return null;
    },
    toolchain: { ...base.toolchain, setPath: async () => {} },
    emulator: { status: async () => null, install: unsupported, stage: unsupported, run: unsupported },
    git: {
      status: unsupported, show: unsupported, stage: unsupported, unstage: unsupported, commit: unsupported,
      push: unsupported, pull: unsupported, fetch: unsupported, init: unsupported, discard: unsupported,
      branches: unsupported, switchBranch: unsupported, stash: unsupported,
    },
  };
}

export const fs: Fs = NATIVE_ANDROID ? androidNative(baseFs) : baseFs;
