// TIde extensions. An extension is a folder in TIde's extensions folder with an extension.json:
// its name and what it adds. A manifest alone can add snippets, completions and hover help to any
// language, new languages with their own highlighting, and themes. With "main", a JavaScript module
// also runs, and its activate(tide) gets the API below: commands with real shortcuts, events, the
// editor, files, the calculator, its own tabs, side bar views, status bar items and windows (tide.ui),
// storage that's kept between runs, Output channels, and Monaco itself for any IntelliSense a manifest
// can't describe. TIde's own extensions come built in.
//
// Writing one gets IntelliSense too: extension.json is checked against EXTENSION_SCHEMA, and main.js
// is typed by EXTENSION_TYPES.

import * as monaco from "monaco-editor/editor/editor.api.js";
import type { Settings } from "./settings";
import { parseJsonc } from "./config";
import { packTideex, unpackTideex, type PackedFile } from "./tideex";
import { builtInLanguage } from "./language-support";
import { registerTheme, SYNTAX_KEYS, THEME_TOKENS, type Theme } from "./theme";
import { confirmBox, input, notify, pick, type PickItem } from "./ext-ui";
import { isMac } from "./keys";
import { PLATFORM } from "./platform";
import { downloadExtension, fetchIndex } from "./extension-index";
import CLI from "./extension-cli.mjs?raw";
import type { PanelShell } from "./panel";

const BUILT_IN_NAMES: Record<string, string> = {
  tibasic: "TI-BASIC",
  c: "CE C",
  ez80: "eZ80 assembly",
  python: "py2ez80",
  tipython: "TI-Python",
};

export interface Snippet {
  language: string;
  prefix: string;
  body: string | string[];
  description?: string;
}
export interface Completion {
  language: string;
  label: string;
  detail?: string;
  documentation?: string;
  insertText?: string;
  kind?: string;
}
export interface Hover {
  language: string;
  word: string;
  contents: string;
}
export interface LanguageContribution {
  id: string;
  name?: string;
  extensions?: string[];
  filenames?: string[];
  /** A Monarch tokenizer: Monaco's highlighting rules. */
  monarch?: monaco.languages.IMonarchLanguage;
  comments?: { lineComment?: string; blockComment?: [string, string] };
  brackets?: [string, string][];
}
export interface ExtensionManifest {
  name: string;
  /** Its folder's name when installed from a .TIdeex: lower case letters, digits, "-" and ".". */
  id?: string;
  version?: string;
  description?: string;
  author?: string;
  /** Where it runs: "web", "desktop", "android", "ios". Everywhere when left out. */
  platforms?: string[];
  /** A JavaScript module in the extension's folder. It exports activate(tide), and may export deactivate(). */
  main?: string;
  contributes?: {
    snippets?: Snippet[];
    completions?: Completion[];
    hovers?: Hover[];
    languages?: LanguageContribution[];
    /**
     * Themes for Settings → Theme: an id, a name, a base ("dark" or "light"), colors, syntax colors,
     * fonts, font styles, the editor's own colors, and a stylesheet (theme.ts).
     */
    themes?: ThemeContribution[];
  };
}

/** A theme in extension.json: as theme.ts's, but its css is a .css file in the extension's folder. */
export type ThemeContribution = Omit<Theme, "css" | "source"> & { css?: string };

export interface Extension {
  /** The folder's name, or "tide." and a name for a built-in one. */
  id: string;
  /** Running from TIde itself rather than a folder (in a browser, where there's no extensions folder). */
  builtIn: boolean;
  /** One of the extensions that come with TIde. */
  bundled?: boolean;
  /** Its files, when it runs from TIde itself. */
  sources?: Record<string, string>;
  dir: string | null;
  manifest: ExtensionManifest;
  enabled: boolean;
  /** Why it didn't load, if it didn't. */
  error?: string;
  /** What it added, for the Extensions view. */
  added: string[];
}

export interface ExtensionCommand {
  id: string;
  label: string;
  shortcut?: string;
  extension: string;
  run: () => unknown;
  when?: CommandWhen;
}
/** Which projects a command is for. With any of these, it shows only while a folder is open. */
export interface CommandWhen {
  /** True: only while a folder is open. */
  project?: boolean;
  /** Only in a project for one of these calculators: "ce", "plus" or "nspire". */
  calculator?: string[];
  /** Only in a project in one of these languages, as in tide.json. A project that doesn't say its language counts. */
  language?: string[];
}
/** The open project, for deciding which commands show: null with no folder open. */
export type CommandContext = { calculator: string; language?: string } | null;
/** Whether a command shows for the open project (or for no project). */
export function commandApplies(c: ExtensionCommand, at: CommandContext): boolean {
  const w = c.when;
  if (!w || (!w.project && !w.calculator && !w.language)) return true;
  if (!at) return false;
  if (w.calculator && !w.calculator.includes(at.calculator)) return false;
  if (w.language && at.language && !w.language.includes(at.language)) return false;
  return true;
}
const stringList = (v: unknown, name: string) => {
  if (v === undefined) return undefined;
  if (!Array.isArray(v) || !v.every((s) => typeof s === "string"))
    throw new Error(`commands.register's when.${name} is a list of names, such as ["nspire"]`);
  return v.map((s) => s.toLowerCase());
};
export type ExtensionEvent = "open" | "save" | "run" | "project" | "settings" | "change" | "close";

/** A file an extension opens instead of TIde (tide.files.opener). */
export interface OpenedFile {
  name: string;
  path: string;
}
/** What TIde draws for an extension: a tab, a side bar view, a status bar item. */
export interface ExtensionTab {
  id: string;
  label: string;
  hint?: string;
  el: HTMLElement;
  /** Called when the tab is closed, by you or by the extension. */
  onClose?: () => void;
}
export interface ExtensionSideView {
  id: string;
  title: string;
  /** An <svg> (drawn with strokes in currentColor, 24 by 24), or a letter or two. */
  icon: string;
  el: HTMLElement;
}
export interface SideViewHandle {
  show(): void;
  /** A count or short text on the activity bar button; null takes it away. */
  setBadge(text: string | null): void;
  dispose(): void;
}

/** What TIde gives the extension system. */
export interface ExtensionHost {
  version: string;
  extensionsDir(): Promise<string | null>;
  readDir(
    path: string,
  ): Promise<{ name: string; path: string; isDir: boolean }[]>;
  readFile(path: string): Promise<string>;
  writeFile(path: string, text: string): Promise<void>;
  readBinary(path: string): Promise<Uint8Array>;
  writeBinary(path: string, bytes: Uint8Array): Promise<void>;
  /** Moves a folder to the Recycle Bin. */
  remove(path: string): Promise<void>;
  /** Runs a command line in `dir`, or the open project folder. Its output also goes to the Output tab. */
  run(line: string, dir?: string): Promise<{ ok: boolean; output: string }>;
  message(text: string): void;
  settings(): Readonly<Settings>;
  project(): { root: string; name: string; calculator: string; language?: string } | null;
  openFile(path: string): Promise<void>;
  editor: {
    file(): { name: string; path: string | null; language: string } | null;
    text(): string;
    setText(text: string): void;
    selection(): string;
    insert(text: string): void;
  };
  calculator: {
    show(): Promise<void>;
    macro(name: string, arg?: string): Promise<void>;
    /** Which kind of calculator is running, starting it if needed: null when it isn't set up. */
    family(): Promise<"ce" | "plus" | "nspire" | "other" | null>;
    /** Sends files (such as a built .tns) to the calculator. */
    send(files: { name: string; bytes: Uint8Array }[]): Promise<void>;
    /** The screen as it is now, as RGBA pixels: null with no calculator running or its screen off. */
    screen(): { width: number; height: number; pixels: Uint8ClampedArray } | null;
  };
  /** The code editor itself. */
  monacoEditor(): monaco.editor.IStandaloneCodeEditor;
  /** Tabs, side bar views and status bar items extensions add. */
  ui: {
    openTab(tab: ExtensionTab): void;
    /** Puts a terminal in the Terminal tab; returns what takes it out again. */
    terminal(shell: PanelShell): () => void;
    closeTab(id: string): void;
    /** Shows a new label (and hover text) on an open tab. */
    retitleTab(id: string, label: string, hint?: string): void;
    addSideView(view: ExtensionSideView): SideViewHandle;
    /** Puts an item in the status bar; returns what takes it out again. */
    addStatus(el: HTMLElement): () => void;
  };
  /** A section of the Output panel for an extension, started on its first line. */
  output(label: string): { write(text: string, err: boolean): void; show(): void };
}

const OFF = "tide-pref-extensions-off";
let off = new Set<string>();
try {
  off = new Set(JSON.parse(localStorage.getItem(OFF) ?? "[]"));
} catch {
  /* storage unavailable */
}

const isAbsolute = (p: string) => /^([a-z]:)?[\\/]/i.test(p);
const join = (dir: string, rel: string) =>
  isAbsolute(rel)
    ? rel
    : `${dir.replace(/[\\/]+$/, "")}${dir.includes("\\") ? "\\" : "/"}${rel.replace(/^\.?[\\/]/, "")}`;

interface Loaded {
  ext: Extension;
  undo: (() => void)[];
}
const loaded = new Map<string, Loaded>();
/** Extensions' open tabs' elements, by tab id, so opening one again brings back the same tab. */
const tabEls = new Map<string, HTMLElement>();
const commands = new Map<string, ExtensionCommand>();
const handlers = new Map<ExtensionEvent, Set<(detail: unknown) => void>>();
const listeners = new Set<() => void>();
let host: ExtensionHost;
let folder: string | null = null;

const changed = () => {
  for (const fn of listeners) fn();
};

/** Every extension, built-in ones first. */
export const extensions = (): Extension[] =>
  [...loaded.values()].map((l) => l.ext);
/** The commands enabled extensions added. */
export const extensionCommands = (): ExtensionCommand[] => [
  ...commands.values(),
];
export function onExtensionsChange(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
/** The extensions folder, once known. */
export const extensionsFolder = () => folder;

/** Tells extensions something happened. One that throws doesn't stop the others. */
export function emit(event: ExtensionEvent, detail?: unknown) {
  for (const fn of handlers.get(event) ?? []) {
    try {
      fn(detail);
    } catch (err) {
      console.error(`An extension's "${event}" handler failed`, err);
    }
  }
}

// ── What a manifest adds ──

const KINDS: Record<string, monaco.languages.CompletionItemKind> = {
  function: monaco.languages.CompletionItemKind.Function,
  keyword: monaco.languages.CompletionItemKind.Keyword,
  variable: monaco.languages.CompletionItemKind.Variable,
  constant: monaco.languages.CompletionItemKind.Constant,
  snippet: monaco.languages.CompletionItemKind.Snippet,
  type: monaco.languages.CompletionItemKind.Class,
  module: monaco.languages.CompletionItemKind.Module,
  text: monaco.languages.CompletionItemKind.Text,
};

function contribute(ext: Extension, undo: (() => void)[]) {
  // Each registration is undone when the extension stops (dispose needs its object, so it's kept whole).
  const keep = (d: monaco.IDisposable) => {
    undo.push(() => d.dispose());
  };
  const c = ext.manifest.contributes ?? {};
  for (const lang of c.languages ?? []) {
    if (!monaco.languages.getLanguages().some((l) => l.id === lang.id)) {
      monaco.languages.register({
        id: lang.id,
        aliases: lang.name ? [lang.name] : undefined,
        extensions: lang.extensions,
        filenames: lang.filenames,
      });
    }
    if (lang.monarch)
      keep(monaco.languages.setMonarchTokensProvider(lang.id, lang.monarch));
    if (lang.comments || lang.brackets) {
      keep(
        monaco.languages.setLanguageConfiguration(lang.id, {
          comments: lang.comments,
          brackets: lang.brackets,
        }),
      );
    }
    ext.added.push(`the ${lang.name ?? lang.id} language`);
  }
  // Snippets and completions, by language: one provider per language for this extension.
  const items = new Map<
    string,
    ((range: monaco.IRange) => monaco.languages.CompletionItem)[]
  >();
  const add = (
    language: string,
    item: (range: monaco.IRange) => monaco.languages.CompletionItem,
  ) => {
    if (!items.has(language)) items.set(language, []);
    items.get(language)!.push(item);
  };
  for (const s of c.snippets ?? []) {
    add(s.language, (range) => ({
      label: s.prefix,
      kind: monaco.languages.CompletionItemKind.Snippet,
      detail: `${s.description ?? "Snippet"} (${ext.manifest.name})`,
      insertText: Array.isArray(s.body) ? s.body.join("\n") : s.body,
      insertTextRules:
        monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
      range,
      documentation: {
        value:
          "```\n" +
          (Array.isArray(s.body) ? s.body.join("\n") : s.body).replace(
            /\$\{\d+:?([^}]*)\}|\$\d+/g,
            "$1",
          ) +
          "\n```",
      },
    }));
  }
  for (const item of c.completions ?? []) {
    add(item.language, (range) => ({
      label: item.label,
      kind: KINDS[item.kind ?? "function"] ?? KINDS.function,
      detail: item.detail,
      documentation: item.documentation
        ? { value: item.documentation }
        : undefined,
      insertText: item.insertText ?? item.label,
      insertTextRules: item.insertText?.includes("$")
        ? monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet
        : undefined,
      range,
    }));
  }
  for (const [language, list] of items) {
    keep(
      monaco.languages.registerCompletionItemProvider(language, {
        provideCompletionItems(model, position) {
          const word = model.getWordUntilPosition(position);
          const range = {
            startLineNumber: position.lineNumber,
            endLineNumber: position.lineNumber,
            startColumn: word.startColumn,
            endColumn: word.endColumn,
          };
          return { suggestions: list.map((make) => make(range)) };
        },
      }),
    );
  }
  const snippets = c.snippets?.length ?? 0,
    completions = c.completions?.length ?? 0;
  if (snippets) ext.added.push(`${snippets} snippet${snippets > 1 ? "s" : ""}`);
  if (completions)
    ext.added.push(`${completions} completion${completions > 1 ? "s" : ""}`);
  // Hover help, by language and word.
  const hovers = new Map<string, Map<string, string>>();
  for (const h of c.hovers ?? []) {
    if (!hovers.has(h.language)) hovers.set(h.language, new Map());
    hovers.get(h.language)!.set(h.word, h.contents);
  }
  for (const [language, words] of hovers) {
    keep(
      monaco.languages.registerHoverProvider(language, {
        provideHover(model, position) {
          const word = model.getWordAtPosition(position);
          const text = word && words.get(word.word);
          if (!word || !text) return null;
          return {
            contents: [{ value: text }],
            range: new monaco.Range(
              position.lineNumber,
              word.startColumn,
              position.lineNumber,
              word.endColumn,
            ),
          };
        },
      }),
    );
  }
  const words = [...hovers.values()].reduce((n, m) => n + m.size, 0);
  if (words)
    ext.added.push(`hover help for ${words} word${words > 1 ? "s" : ""}`);
  // Themes, for Settings → Theme. One that isn't right is left out, and the Extensions view says why.
  // One with a stylesheet is added once its .css file is read.
  for (const theme of c.themes ?? []) {
    let remove: (() => void) | null = null;
    let stopped = false;
    undo.push(() => {
      stopped = true;
      remove?.();
    });
    const add = (css?: string) => {
      try {
        remove = registerTheme({ ...theme, css }, ext.manifest.name);
        ext.added.push(`the ${theme.name} theme`);
      } catch (err) {
        ext.added.push(`no theme: ${err instanceof Error ? err.message : err}`);
      }
    };
    if (theme.css === undefined) add();
    else if (typeof theme.css !== "string" || !/\.css$/i.test(theme.css))
      ext.added.push(`no theme: the theme ${theme.id}'s css is the name of a .css file in the extension's folder`);
    else
      readOwnFile(ext, theme.css).then(
        (css) => {
          if (stopped) return;
          add(css);
          changed();
        },
        () => {
          if (stopped) return;
          ext.added.push(`no theme: ${theme.id}'s ${theme.css} can't be read`);
          changed();
        },
      );
  }
}

// ── Shortcuts: a command's "shortcut" is a real key, unless TIde already uses it ──

/** A key combination as one string, such as "ctrl+shift+k": Ctrl is Cmd on macOS, as everywhere in TIde. */
function comboOf(e: KeyboardEvent): string {
  const mods = [
    (isMac ? e.metaKey : e.ctrlKey) && "ctrl",
    isMac && e.ctrlKey && "macctrl",
    e.altKey && "alt",
    e.shiftKey && "shift",
  ].filter(Boolean);
  // With Shift or Alt, e.key is the character they make; e.code keeps the key itself.
  const base = e.code.startsWith("Key")
    ? e.code.slice(3).toLowerCase()
    : e.code.startsWith("Digit")
      ? e.code.slice(5)
      : e.key.toLowerCase();
  return [...mods, base].join("+");
}
/** A command's shortcut, written as in the menus ("Ctrl+Alt+L", "F6"), in comboOf's form; null if it isn't one. */
export function parseShortcut(text: string): string | null {
  const parts = text.split("+").map((p) => p.trim().toLowerCase());
  const key = parts.pop();
  if (!key) return null;
  const mods = new Set<string>();
  for (const p of parts) {
    if (p === "ctrl" || p === "cmd" || p === "mod" || p === "meta") mods.add("ctrl");
    else if (p === "alt" || p === "option") mods.add("alt");
    else if (p === "shift") mods.add("shift");
    else return null;
  }
  const named: Record<string, string> = {
    space: " ", esc: "escape", del: "delete", up: "arrowup", down: "arrowdown", left: "arrowleft", right: "arrowright",
  };
  const k = named[key] ?? key;
  // A shortcut needs Ctrl or Alt, or to be a function key, so typing never runs a command.
  if (!mods.has("ctrl") && !mods.has("alt") && !/^f\d{1,2}$/.test(k)) return null;
  return [...["ctrl", "alt", "shift"].filter((m) => mods.has(m)), k].join("+");
}
/** TIde's own shortcuts, which an extension's can't take. */
const RESERVED = new Set([
  "ctrl+s", "ctrl+e", "ctrl+shift+e", "ctrl+w", "ctrl+n", "ctrl+shift+n", "ctrl+shift+o", "ctrl+j", "ctrl+shift+j",
  "ctrl+b", "ctrl+,", "ctrl+shift+g", "ctrl+shift+x", "ctrl+shift+u", "ctrl+`", "ctrl+z", "ctrl+y", "ctrl+shift+z",
  "ctrl+x", "ctrl+c", "ctrl+v", "ctrl+a", "ctrl+f", "ctrl+h", "ctrl+g", "ctrl+/", "ctrl+ ", "ctrl+.", "f1", "f5", "f12",
  "ctrl+enter", "shift+f12", "alt+f12",
]);
/** Whether a command's shortcut is one TIde keeps for itself. */
export const shortcutTaken = (text: string) => {
  const combo = parseShortcut(text);
  return combo !== null && RESERVED.has(combo);
};
let keysBound = false;
function bindShortcuts() {
  if (keysBound) return;
  keysBound = true;
  // In the capture phase, so the editor doesn't take the key first; TIde's own keys are never matched.
  window.addEventListener(
    "keydown",
    (e) => {
      if (e.repeat || e.key === "Control" || e.key === "Shift" || e.key === "Alt" || e.key === "Meta") return;
      if (document.querySelector("dialog[open]")) return;
      const combo = comboOf(e);
      if (RESERVED.has(combo)) return;
      const at = host.project();
      for (const c of commands.values()) {
        if (!c.shortcut || parseShortcut(c.shortcut) !== combo) continue;
        if (!commandApplies(c, at && { calculator: at.calculator, language: at.language })) continue;
        e.preventDefault();
        e.stopPropagation();
        void Promise.resolve()
          .then(() => c.run())
          .catch((err) => host.message(`${c.label} failed: ${err instanceof Error ? err.message : err}`));
        return;
      }
    },
    true,
  );
}

// ── Opening files: an extension can open some kinds of file itself ──
const openers = new Map<string, { extension: string; open: (file: OpenedFile) => unknown }>();
/** The extension's way of opening a file with this name, if one opens files ending like it. */
export function extensionOpener(name: string): ((file: OpenedFile) => unknown) | undefined {
  const dot = name.lastIndexOf(".");
  return dot < 0 ? undefined : openers.get(name.slice(dot).toLowerCase())?.open;
}

/** An extension's storage: JSON values kept in the browser's storage, under its id. */
function storageFor(id: string) {
  const key = `tide-pref-ext-store:${id}`;
  const read = (): Record<string, unknown> => {
    try {
      return JSON.parse(localStorage.getItem(key) ?? "{}") ?? {};
    } catch {
      return {};
    }
  };
  const write = (all: Record<string, unknown>) => {
    try {
      localStorage.setItem(key, JSON.stringify(all));
    } catch (err) {
      throw new Error(`storage is full or unavailable: ${err}`);
    }
  };
  return {
    /** The value kept under `name`, or `fallback`. */
    get<T>(name: string, fallback?: T): T | undefined {
      const all = read();
      return name in all ? (all[name] as T) : fallback;
    },
    /** Keeps a value (anything JSON can hold); undefined deletes it. */
    set(name: string, value: unknown) {
      const all = read();
      if (value === undefined) delete all[name];
      else all[name] = JSON.parse(JSON.stringify(value));
      write(all);
    },
    delete(name: string) {
      const all = read();
      delete all[name];
      write(all);
    },
    keys: () => Object.keys(read()),
  };
}

/** A file in the extension's own folder, by a path relative to it. */
function readOwnFile(ext: Extension, path: string): Promise<string> {
  const rel = path.replace(/^\.\//, "");
  if (ext.sources) {
    const text = ext.sources[rel];
    return text === undefined ? Promise.reject(new Error(`${rel} is missing`)) : Promise.resolve(text);
  }
  if (!ext.dir) return Promise.reject(new Error("the extension has no folder"));
  return host.readFile(join(ext.dir, rel));
}

// ── The API main.js gets ──

async function runMain(ext: Extension, undo: (() => void)[]) {
  const dir = ext.dir ?? `tide:${ext.id}`;
  const main = ext.manifest.main!.replace(/^\.\//, "");
  const code = ext.sources
    ? ext.sources[main]
    : await host.readFile(join(dir, main));
  if (code === undefined) throw new Error(`${main} is missing`);
  const url = URL.createObjectURL(
    new Blob([code], { type: "text/javascript" }),
  );
  let module: {
    activate?: (tide: unknown) => unknown;
    deactivate?: () => unknown;
  };
  try {
    module = await import(/* @vite-ignore */ url);
  } finally {
    URL.revokeObjectURL(url);
  }
  if (typeof module.activate !== "function")
    throw new Error(`${ext.manifest.main} doesn't export activate(tide)`);
  const track = (d: { dispose(): void }) => {
    undo.push(() => d.dispose());
    return d;
  };
  const usesBuiltIn: string[] = [];
  /** A path from the open folder (absolute paths pass through), or from the extension's own folder with no folder open. */
  const fromProject = (path: string) => (isAbsolute(path) ? path : join(host.project()?.root ?? dir, path));
  const tabIds = new Set<string>();
  const tabId = (id: string) => `ext:${ext.id}:${id}`;
  const tide = {
    get version() {
      return host.version;
    },
    extension: { id: ext.id, dir, manifest: ext.manifest },
    monaco,
    subscriptions: {
      push: (...ds: { dispose(): void }[]) => {
        for (const d of ds) track(d);
      },
    },
    commands: {
      register(
        id: string,
        label: string,
        run: () => unknown,
        options: { shortcut?: string; when?: CommandWhen } = {},
      ) {
        if (typeof run !== "function")
          throw new Error("commands.register needs a function to run");
        const key = `${ext.id}.${id}`;
        const when = options.when;
        commands.set(key, {
          id: key,
          label: String(label),
          shortcut: options.shortcut,
          extension: ext.manifest.name,
          run,
          when: when && {
            project: !!when.project,
            calculator: stringList(when.calculator, "calculator"),
            language: stringList(when.language, "language"),
          },
        });
        ext.added.push(`the "${label}" command`);
        changed();
        return track({
          dispose: () => {
            commands.delete(key);
            changed();
          },
        });
      },
      /**
       * Runs a command: one of this extension's by its own id, any extension's by its full id
       * ("tide.nspire.pack"), or an editor action ("editor.action.formatDocument").
       */
      async execute(id: string) {
        const c = commands.get(id) ?? commands.get(`${ext.id}.${id}`);
        if (c) return c.run();
        const action = host.monacoEditor().getAction(id);
        if (action) return action.run();
        throw new Error(`there's no command ${id}`);
      },
      /** Every extension command: its full id, label, shortcut and extension. */
      list: () =>
        [...commands.values()].map((c) => ({ id: c.id, label: c.label, shortcut: c.shortcut, extension: c.extension })),
    },
    languages: {
      completions: (
        language: string,
        provider: monaco.languages.CompletionItemProvider,
      ) =>
        track(
          monaco.languages.registerCompletionItemProvider(language, provider),
        ),
      hover: (language: string, provider: monaco.languages.HoverProvider) =>
        track(monaco.languages.registerHoverProvider(language, provider)),
      signatureHelp: (
        language: string,
        provider: monaco.languages.SignatureHelpProvider,
      ) =>
        track(
          monaco.languages.registerSignatureHelpProvider(language, provider),
        ),
      builtIn(language: string) {
        const d = track(builtInLanguage(language));
        usesBuiltIn.push(BUILT_IN_NAMES[language] ?? language);
        return d;
      },
      markers(
        model: monaco.editor.ITextModel,
        markers: monaco.editor.IMarkerData[],
      ) {
        monaco.editor.setModelMarkers(model, ext.id, markers);
        undo.push(() => {
          if (!model.isDisposed())
            monaco.editor.setModelMarkers(model, ext.id, []);
        });
      },
    },
    on(event: ExtensionEvent, fn: (detail: unknown) => void) {
      const set = handlers.get(event) ?? new Set();
      handlers.set(event, set);
      set.add(fn);
      return track({ dispose: () => set.delete(fn) });
    },
    run: (line: string, dir?: string) => host.run(line, dir),
    message: (text: string) => host.message(String(text)),
    settings: () => host.settings(),
    project: () => host.project(),
    editor: {
      ...host.editor,
      /** The code editor itself (Monaco's), for decorations, cursors, actions and the rest. */
      instance: () => host.monacoEditor(),
    },
    calculator: host.calculator,
    /** Values kept between runs, for this extension alone: anything JSON can hold. */
    storage: storageFor(ext.id),
    output: {
      /** A section of the Output panel with the extension's name, for a log. It starts on its first line. */
      channel(name?: string) {
        let run: ReturnType<ExtensionHost["output"]> | null = null;
        const out = () => (run ??= host.output(name ? `${ext.manifest.name}: ${name}` : ext.manifest.name));
        return {
          append: (text: string) => out().write(String(text), false),
          appendLine: (text: string) => out().write(`${text}\n`, false),
          error: (text: string) => out().write(`${text}\n`, true),
          show: () => out().show(),
        };
      },
    },
    ui: {
      /** The bottom panel's Terminal tab, where TIde has no shell of its own (the web version). */
      terminal(shell: PanelShell) {
        if (PLATFORM !== "web") throw new Error("The Terminal tab is TIde's own shell here; it can be filled only in the web version.");
        return track({ dispose: host.ui.terminal(shell) });
      },
      pick: (items: (string | PickItem)[], opts?: { title?: string; placeholder?: string }) => pick(items, opts),
      input: (opts: Parameters<typeof input>[0] = {}) => input(opts),
      confirm: (text: string, opts?: Parameters<typeof confirmBox>[1]) => confirmBox(String(text), opts),
      notify: (text: string, opts?: { actions?: string[]; timeout?: number }) => notify(String(text), opts),
      /**
       * Opens a tab of the extension's own, or brings it back if it's open. `render` fills its
       * element when the tab opens; the tab keeps it while it's open.
       */
      tab(opts: { id: string; title: string; hint?: string; render?: (el: HTMLElement) => unknown; onClose?: () => void }) {
        const id = tabId(String(opts.id));
        const fresh = !tabIds.has(id);
        const el = fresh ? document.createElement("div") : (tabEls.get(id) as HTMLElement);
        if (fresh) {
          el.className = "ext-view";
          tabIds.add(id);
          tabEls.set(id, el);
        }
        const onClose = () => {
          tabIds.delete(id);
          tabEls.delete(id);
          try {
            opts.onClose?.();
          } catch (err) {
            console.error(err);
          }
        };
        const handle = {
          el,
          show: () => host.ui.openTab({ id, label: String(opts.title), hint: opts.hint, el, onClose }),
          close: () => host.ui.closeTab(id),
          setTitle: (title: string, hint?: string) => host.ui.retitleTab(id, String(title), hint),
          get open() {
            return tabIds.has(id);
          },
        };
        handle.show();
        if (fresh)
          void Promise.resolve()
            .then(() => opts.render?.(el))
            .catch((err) =>
              el.replaceChildren(
                Object.assign(document.createElement("p"), { className: "hint", textContent: `Couldn't show this: ${err}` }),
              ),
            );
        return handle;
      },
      /** Adds a view to the side bar, with a button on the activity bar. */
      sideView(opts: { id: string; title: string; icon: string; render?: (el: HTMLElement) => unknown }) {
        const el = document.createElement("div");
        el.className = "ext-pane-body";
        const view = host.ui.addSideView({ id: `${ext.id}.${opts.id}`, title: String(opts.title), icon: String(opts.icon ?? ""), el });
        undo.push(() => view.dispose());
        void Promise.resolve()
          .then(() => opts.render?.(el))
          .catch((err) => console.error(err));
        ext.added.push(`the ${opts.title} view`);
        return {
          el,
          show: () => view.show(),
          setBadge: (text: string | number | null) => view.setBadge(text === null || text === "" ? null : String(text)),
          dispose: () => view.dispose(),
        };
      },
      /** Adds an item to the status bar: text, with a button's click if `onClick` is given. */
      status(opts: { text: string; title?: string; onClick?: () => unknown }) {
        const el = document.createElement(opts.onClick ? "button" : "span");
        el.className = "ext-status";
        if (el instanceof HTMLButtonElement) el.type = "button";
        const set = (o: { text?: string; title?: string }) => {
          if (o.text !== undefined) el.textContent = String(o.text);
          if (o.title !== undefined) el.title = String(o.title);
        };
        set(opts);
        if (opts.onClick) el.addEventListener("click", () => void Promise.resolve().then(opts.onClick));
        const remove = host.ui.addStatus(el);
        undo.push(remove);
        return { el, set, dispose: remove };
      },
    },
    files: {
      read: (path: string) =>
        ext.sources
          ? Promise.resolve(ext.sources[path.replace(/^\.\//, "")] ?? "")
          : host.readFile(join(dir, path)),
      open: (path: string) =>
        host.openFile(join(host.project()?.root ?? dir, path)),
      // Relative paths are from the open folder (absolute paths pass through), unlike read, which is from the extension's.
      readBinary: (path: string) =>
        host.readBinary(
          isAbsolute(path) ? path : join(host.project()?.root ?? dir, path),
        ),
      write: (path: string, text: string) =>
        host.writeFile(
          isAbsolute(path) ? path : join(host.project()?.root ?? dir, path),
          text,
        ),
      writeBinary: (path: string, bytes: Uint8Array | ArrayBuffer | number[]) =>
        host.writeBinary(fromProject(path), bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes)),
      /** What's in a folder (from the open folder): each entry's name, full path and whether it's a folder. */
      list: (path = "") => host.readDir(path ? fromProject(path) : (host.project()?.root ?? dir)),
      /** Whether a file or folder is there. */
      async exists(path: string) {
        const full = fromProject(path).replace(/[\\/]+$/, "");
        const at = Math.max(full.lastIndexOf("/"), full.lastIndexOf("\\"));
        if (at < 0) return false;
        const name = full.slice(at + 1);
        try {
          return (await host.readDir(full.slice(0, at) || "/")).some((e) => e.name === name);
        } catch {
          return false;
        }
      },
      /** The full path of a file in the open folder (or in the extension's, with no folder open). */
      resolve: (path: string) => fromProject(path),
      /**
       * Opens files ending in these (".spr", ".tmap") in the extension instead of as text: `open` gets
       * the file's name and path whenever one is opened, from the Explorer or anywhere else in TIde.
       */
      opener(endings: string[], open: (file: OpenedFile) => unknown) {
        if (typeof open !== "function") throw new Error("files.opener needs a function to open files with");
        const mine = endings.map((e) => (e.startsWith(".") ? e : `.${e}`).toLowerCase());
        const taken = mine.filter((e) => openers.has(e));
        if (taken.length) throw new Error(`${taken.join(", ")} files already open in ${openers.get(taken[0])!.extension}`);
        for (const e of mine) openers.set(e, { extension: ext.manifest.name, open });
        ext.added.push(`opening ${mine.join(", ")} files`);
        return track({ dispose: () => mine.forEach((e) => openers.get(e)?.open === open && openers.delete(e)) });
      },
    },
  };
  // Its tabs close with it.
  undo.push(() => [...tabIds].forEach((id) => host.ui.closeTab(id)));
  if (module.deactivate) undo.push(() => void module.deactivate!());
  await module.activate(tide);
  if (usesBuiltIn.length)
    ext.added.unshift(`IntelliSense for ${usesBuiltIn.join(", ")}`);
}

/** Whether an extension with these "platforms" runs where TIde is running. */
export const runsHere = (platforms?: string[]) => !Array.isArray(platforms) || !platforms.length || platforms.includes(PLATFORM);

async function start(entry: Loaded) {
  const { ext, undo } = entry;
  ext.error = undefined;
  ext.added = [];
  if (!ext.enabled) return;
  if (!runsHere(ext.manifest.platforms)) {
    ext.error = `Doesn't run here: it's only for ${ext.manifest.platforms!.join(", ")}.`;
    return;
  }
  try {
    contribute(ext, undo);
    if (ext.manifest.main && (ext.dir || ext.sources)) await runMain(ext, undo);
  } catch (err) {
    ext.error = err instanceof Error ? err.message : String(err);
    console.error(`Extension ${ext.manifest.name} failed`, err);
  }
}

function stop(entry: Loaded) {
  for (const fn of entry.undo.splice(0).reverse()) {
    try {
      fn();
    } catch (err) {
      console.error(
        `Extension ${entry.ext.manifest.name} didn't stop cleanly`,
        err,
      );
    }
  }
  for (const [key, c] of commands)
    if (
      c.extension === entry.ext.manifest.name &&
      key.startsWith(`${entry.ext.id}.`)
    )
      commands.delete(key);
}

async function scan(dir: string): Promise<Extension[]> {
  const found: Extension[] = [];
  for (const entry of (await host.readDir(dir).catch(() => [])).filter(
    (e) => e.isDir,
  )) {
    const ext: Extension = {
      id: entry.name,
      builtIn: false,
      bundled: bundled.some((b) => b.id === entry.name),
      dir: entry.path,
      manifest: { name: entry.name },
      enabled: !off.has(entry.name),
      added: [],
    };
    try {
      // Comments are allowed, as in tide.json.
      const raw = parseJsonc(
        await host.readFile(join(entry.path, "extension.json")),
      ) as ExtensionManifest | null;
      if (!raw || typeof raw !== "object" || typeof raw.name !== "string")
        throw new Error('extension.json needs a "name"');
      ext.manifest = raw;
    } catch (err) {
      ext.error = `Bad or missing extension.json: ${err instanceof Error ? err.message : err}`;
      ext.enabled = false;
    }
    found.push(ext);
  }
  return found;
}

// ── Extensions that come with TIde ──
// They're folders in TIde's source (extensions/), installed into the extensions folder the first time
// TIde runs and updated when TIde has a newer version. Once uninstalled, they stay uninstalled until
// installed again from the Extensions view.

/** An extension that comes with TIde, as its files. */
export interface BundledExtension {
  id: string;
  manifest: ExtensionManifest;
  files: Record<string, string>;
}
let bundled: BundledExtension[] = [];
const SEEN = "tide-pref-bundled-extensions"; // ids TIde has installed once

function seen(): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(SEEN) ?? "[]"));
  } catch {
    return new Set();
  }
}
function remember(ids: Set<string>) {
  try {
    localStorage.setItem(SEEN, JSON.stringify([...ids]));
  } catch {
    /* storage unavailable */
  }
}

/** Whether version a is newer than b ("1.2.0" > "1.1.9"). */
function newer(a = "0", b = "0") {
  const pa = a.split(".").map((n) => parseInt(n, 10) || 0),
    pb = b.split(".").map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++)
    if ((pa[i] ?? 0) !== (pb[i] ?? 0)) return (pa[i] ?? 0) > (pb[i] ?? 0);
  return /-/.test(b) && !/-/.test(a); // 1.0.0 is newer than 1.0.0-beta
}

async function writeBundled(b: BundledExtension) {
  const dir = join(folder!, b.id),
    sep = folder!.includes("\\") ? "\\" : "/";
  for (const [path, text] of Object.entries(b.files))
    await host.writeFile(join(dir, path.replace(/\//g, sep)), text);
}

/** Installs bundled extensions that are new, and updates ones TIde has a newer version of. */
async function seedBundled() {
  const ids = seen();
  const entries = await host.readDir(folder!).catch(() => []);
  for (const b of bundled) {
    const there = entries.find((e) => e.isDir && e.name === b.id);
    if (!there && ids.has(b.id)) continue; // uninstalled: leave it that way
    if (there) {
      const installed = await host
        .readFile(join(there.path, "extension.json"))
        .then((t) => parseJsonc(t) as ExtensionManifest | null)
        .catch(() => null);
      if (!newer(b.manifest.version, installed?.version)) {
        ids.add(b.id);
        continue;
      }
    }
    try {
      await writeBundled(b);
      ids.add(b.id);
    } catch (err) {
      console.error(`Couldn't install ${b.manifest.name}`, err);
    }
  }
  remember(ids);
}

/** Bundled extensions that aren't installed, to install from the Extensions view. */
export const availableExtensions = (): BundledExtension[] =>
  folder ? bundled.filter((b) => !loaded.has(b.id)) : [];

/** Installs a bundled extension again. */
export async function installBundled(id: string) {
  const b = bundled.find((x) => x.id === id);
  if (!b || !folder) throw new Error("Extensions install in the desktop app.");
  await writeBundled(b);
  const ids = seen();
  ids.add(id);
  remember(ids);
  await reloadExtensions();
}

/** Uninstalls an extension: stops it and moves its folder to the Recycle Bin. */
export async function uninstallExtension(ext: Extension) {
  if (!ext.dir)
    throw new Error(
      `${ext.manifest.name} runs from TIde itself here, so it can only be turned off.`,
    );
  const entry = loaded.get(ext.id);
  if (entry) {
    stop(entry);
    loaded.delete(ext.id);
    changed();
  }
  await host.remove(ext.dir);
  await reloadExtensions();
}

async function replaceAll(list: Extension[]) {
  for (const entry of loaded.values()) stop(entry);
  loaded.clear();
  for (const ext of list) {
    const entry = { ext, undo: [] };
    loaded.set(ext.id, entry);
    await start(entry);
  }
  changed();
}

/** Starts the extensions: the installed ones, after installing or updating the ones TIde comes with. */
export async function loadExtensions(
  h: ExtensionHost,
  withTide: BundledExtension[],
) {
  host = h;
  bundled = withTide;
  bindShortcuts();
  await reloadExtensions();
  // Not waited for: TIde starts at once, and offline the installed ones keep working.
  void updateDefaults().catch((err) => console.warn("Couldn't update the default extensions", err));
}

/** Published extensions the web version installs by itself. Their ids start "tide.", which only the registry's admins can publish. */
const WEB_DEFAULTS = ["tide.webtools"];

/** Installs the web version's default extensions and updates them, unless they've been uninstalled. */
async function updateDefaults() {
  if (PLATFORM !== "web" || !folder) return;
  const published = await fetchIndex();
  const ids = seen();
  for (const id of WEB_DEFAULTS) {
    const latest = published.find((e) => e.id === id);
    if (!latest) continue;
    const installed = loaded.get(id)?.ext;
    if (!installed && ids.has(id)) continue; // uninstalled: leave it that way
    if (installed && !newer(latest.version, installed.manifest.version)) continue;
    const pkg = await readPackage(await downloadExtension(latest));
    if (pkg.id !== id) throw new Error(`${latest.file} holds "${pkg.id}", not "${id}".`);
    await installPackage(pkg, latest.verified);
    ids.add(id);
    remember(ids);
  }
}

/** Loads every extension again, picking up new and changed ones. */
/** The installed extensions' manifests and main files, to see whether they've changed on disk. */
let onDisk = "";
async function fingerprint(): Promise<string> {
  if (!folder) return "";
  const dirs = (await host.readDir(folder).catch(() => [])).filter((e) => e.isDir).sort((a, b) => a.name.localeCompare(b.name));
  const parts = await Promise.all(dirs.map(async (d) => {
    const manifest = await host.readFile(join(d.path, "extension.json")).catch(() => "");
    let main = "";
    try {
      const file = (parseJsonc(manifest) as ExtensionManifest | null)?.main;
      if (file) main = await host.readFile(join(d.path, file.replace(/^\.\//, "")));
    } catch { /* a broken manifest is reported when it loads */ }
    return `${d.name}\0${manifest}\0${main}`;
  }));
  return parts.join("\0");
}

/** Reloads the extensions if another program, or another TIde window, installed, removed or changed one. */
export async function reloadIfChanged() {
  if (folder && onDisk && (await fingerprint()) !== onDisk) await reloadExtensions();
}

export async function reloadExtensions() {
  folder = await host.extensionsDir().catch(() => null);
  if (folder) await seedBundled();
  onDisk = await fingerprint(); // before reading them, so a change while loading is seen next time
  const installed = folder ? await scan(folder) : [];
  // Without an extensions folder (in a browser), the ones that come with TIde run from TIde itself.
  const fromTide: Extension[] = folder
    ? []
    : bundled.map((b) => ({
        id: b.id,
        builtIn: true,
        bundled: true,
        dir: null,
        manifest: b.manifest,
        enabled: !off.has(b.id),
        added: [],
        sources: b.files,
      }));
  await replaceAll([...fromTide, ...installed]);
}

/** Turns an extension on or off, remembered between runs. */
export async function setExtensionEnabled(ext: Extension, enabled: boolean) {
  const entry = loaded.get(ext.id);
  if (!entry || entry.ext.enabled === enabled) return;
  if (enabled) off.delete(ext.id);
  else off.add(ext.id);
  try {
    localStorage.setItem(OFF, JSON.stringify([...off]));
  } catch {
    /* storage unavailable */
  }
  stop(entry);
  entry.ext.enabled = enabled;
  await start(entry);
  changed();
}

const slug = (name: string) =>
  name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9.]+/g, "-")
    .replace(/^[-.]+|[-.]+$/g, "");
const ID = /^[a-z0-9][a-z0-9.-]{0,63}$/;

/** What a .TIdeex holds, before it's installed: its manifest, its files, and the folder it goes in. */
export interface TideexPackage {
  manifest: ExtensionManifest;
  files: PackedFile[];
  id: string;
  replaces: Extension | null;
}

// Which installed versions came from the registry from a verified publisher. Kept here rather than read
// from the extension's own files, which anyone can write; installing a file by hand forgets it.
const VERIFIED = "tide-pref-verified-extensions";
function verifiedInstalls(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(VERIFIED) ?? "{}") ?? {};
  } catch {
    return {};
  }
}
function rememberVerified(id: string, version: string | null) {
  const all = verifiedInstalls();
  if (version === null) delete all[id];
  else all[id] = version;
  try {
    localStorage.setItem(VERIFIED, JSON.stringify(all));
  } catch {
    /* storage unavailable */
  }
}
/** Whether an installed extension is one TIde downloaded from a verified publisher. */
export const isVerified = (ext: Extension) => verifiedInstalls()[ext.id] === (ext.manifest.version ?? "");

/** Reads a .TIdeex and checks it, without installing it. */
export async function readPackage(bytes: Uint8Array): Promise<TideexPackage> {
  const files = await unpackTideex(bytes);
  const manifest = parseJsonc(
    new TextDecoder().decode(
      files.find((f) => f.path === "extension.json")!.bytes,
    ),
  ) as ExtensionManifest | null;
  if (
    !manifest ||
    typeof manifest !== "object" ||
    typeof manifest.name !== "string"
  )
    throw new Error('Its extension.json needs a "name".');
  const id = manifest.id ?? slug(manifest.name);
  if (!ID.test(id))
    throw new Error(
      `"${id}" can't be an extension's id: use lower case letters, digits, "-" and ".".`,
    );
  if (
    manifest.main &&
    !files.some((f) => f.path === manifest.main!.replace(/^\.\//, ""))
  )
    throw new Error(`Its main, ${manifest.main}, isn't in the file.`);
  const replaces =
    [...loaded.values()].find((l) => !l.ext.builtIn && l.ext.id === id)?.ext ??
    null;
  return { manifest, files, id, replaces };
}

/** Installs a read .TIdeex into the extensions folder, replacing an extension with the same id. */
export async function installPackage(pkg: TideexPackage, verified = false): Promise<Extension> {
  if (!folder) throw new Error("Extensions install in the desktop app.");
  const dir = join(folder, pkg.id);
  if (pkg.replaces) {
    const entry = loaded.get(pkg.id);
    if (entry) stop(entry);
    await host.remove(dir).catch(() => {
      /* not there */
    });
  }
  for (const file of pkg.files)
    await host.writeBinary(
      join(dir, file.path.replace(/\//g, folder.includes("\\") ? "\\" : "/")),
      file.bytes,
    );
  rememberVerified(pkg.id, verified ? (pkg.manifest.version ?? "") : null);
  await reloadExtensions();
  const ext = loaded.get(pkg.id)?.ext;
  if (!ext) throw new Error("It installed, but didn't load.");
  return ext;
}

/** Packs an installed extension's folder into a .TIdeex, leaving out hidden files and node_modules. */
export async function packageExtension(ext: Extension): Promise<Uint8Array> {
  if (!ext.dir) throw new Error("Built-in extensions can't be exported.");
  const files: PackedFile[] = [];
  const walk = async (dir: string, prefix: string) => {
    for (const entry of await host.readDir(dir)) {
      if (entry.name.startsWith(".") || entry.name === "node_modules") continue;
      if (entry.isDir) await walk(entry.path, `${prefix}${entry.name}/`);
      else
        files.push({
          path: `${prefix}${entry.name}`,
          bytes: await host.readBinary(entry.path),
        });
    }
  };
  await walk(ext.dir, "");
  return packTideex(files);
}

/** Makes a new extension from the template, and returns its folder. */
export async function createExtension(name: string, author = ""): Promise<string> {
  if (!folder) throw new Error("Extensions need the desktop app.");
  const id = slug(name) || "extension";
  const dir = join(folder, id);
  if ((await host.readDir(folder)).some((e) => e.name.toLowerCase() === id))
    throw new Error(`There's already an extension folder called ${id}.`);
  await host.writeFile(
    join(dir, "extension.json"),
    EXTENSION_TEMPLATE.replace("$NAME", () => name.trim().replace(/["\\]/g, "'"))
      .replace("$AUTHOR", () => author.trim().replace(/["\\]/g, "'"))
      .replace("$ID", () => id),
  );
  await host.writeFile(join(dir, "cli.mjs"), CLI);
  await host.writeFile(join(dir, "main.js"), MAIN_TEMPLATE);
  await reloadExtensions();
  return dir;
}

// ── IntelliSense for writing extensions ──

/** JSON Schema for extension.json: completions, hover help and checking while it's edited. */
export const EXTENSION_SCHEMA = {
  type: "object",
  required: ["name"],
  additionalProperties: false,
  properties: {
    $schema: { type: "string" },
    platforms: {
      type: "array",
      items: { enum: ["web", "desktop", "android", "ios"] },
      description: "Where it runs. Everywhere when left out.",
    },
    name: {
      type: "string",
      description: "The extension's name, shown in the Extensions view.",
    },
    id: {
      type: "string",
      pattern: "^[a-z0-9][a-z0-9.-]{0,63}$",
      description:
        'Its folder\'s name when installed from a .TIdeex, such as "yourname.snippets". A newer .TIdeex with the same id replaces it. Defaults to the name, in lower case.',
    },
    version: { type: "string", description: 'Its version, such as "1.0.0".' },
    description: { type: "string", description: "One line on what it does." },
    author: { type: "string", description: "Who made it." },
    main: {
      type: "string",
      description:
        'A JavaScript module in this folder, such as "main.js". It exports activate(tide), and may export deactivate().',
      default: "main.js",
    },
    contributes: {
      type: "object",
      additionalProperties: false,
      description: "What the extension adds, without code.",
      properties: {
        snippets: {
          type: "array",
          description:
            "Snippets: type the prefix and pick it from the suggestions.",
          items: {
            type: "object",
            required: ["language", "prefix", "body"],
            additionalProperties: false,
            properties: {
              language: { $ref: "#/definitions/language" },
              prefix: {
                type: "string",
                description: "What you type to get it.",
              },
              body: {
                description:
                  "The text. $1, $2… are tab stops, ${1:name} has a placeholder, $0 is where the cursor ends.",
                oneOf: [
                  { type: "string" },
                  { type: "array", items: { type: "string" } },
                ],
              },
              description: {
                type: "string",
                description: "Shown beside it in the suggestions.",
              },
            },
          },
        },
        completions: {
          type: "array",
          description: "Words to suggest, with their documentation.",
          items: {
            type: "object",
            required: ["language", "label"],
            additionalProperties: false,
            properties: {
              language: { $ref: "#/definitions/language" },
              label: { type: "string", description: "The word suggested." },
              kind: {
                enum: Object.keys(KINDS),
                description: "Its icon in the suggestions.",
              },
              detail: {
                type: "string",
                description: "A short line, such as its signature.",
              },
              documentation: {
                type: "string",
                description: "Markdown shown beside it.",
              },
              insertText: {
                type: "string",
                description:
                  "What's inserted, if not the label. May use $1 tab stops.",
              },
            },
          },
        },
        hovers: {
          type: "array",
          description: "Help shown when the mouse is over a word.",
          items: {
            type: "object",
            required: ["language", "word", "contents"],
            additionalProperties: false,
            properties: {
              language: { $ref: "#/definitions/language" },
              word: { type: "string", description: "The word." },
              contents: { type: "string", description: "Markdown." },
            },
          },
        },
        languages: {
          type: "array",
          description:
            "New languages, with their file extensions and highlighting.",
          items: {
            type: "object",
            required: ["id"],
            additionalProperties: false,
            properties: {
              id: {
                type: "string",
                description:
                  "The language's id, used by the other contributions.",
              },
              name: { type: "string", description: "Its name." },
              extensions: {
                type: "array",
                items: { type: "string", pattern: "^\\." },
                description: 'File extensions, such as [".axe"].',
              },
              filenames: {
                type: "array",
                items: { type: "string" },
                description: "Whole file names.",
              },
              monarch: {
                type: "object",
                description:
                  'A Monarch tokenizer for highlighting (see Monaco\'s Monarch docs): { "tokenizer": { "root": [["regex", "token"]] } }.',
              },
              comments: {
                type: "object",
                properties: {
                  lineComment: { type: "string" },
                  blockComment: {
                    type: "array",
                    items: { type: "string" },
                    minItems: 2,
                    maxItems: 2,
                  },
                },
              },
              brackets: {
                type: "array",
                items: {
                  type: "array",
                  items: { type: "string" },
                  minItems: 2,
                  maxItems: 2,
                },
              },
            },
          },
        },
        themes: {
          type: "array",
          description: "Themes for Settings → Theme.",
          items: {
            type: "object",
            required: ["id", "name", "base"],
            additionalProperties: false,
            properties: {
              id: {
                type: "string",
                pattern: "^[\\w.-]+$",
                description:
                  "What the theme setting stores, and tide.json's editor.theme: letters, digits, \".\", \"-\" and \"_\".",
              },
              name: { type: "string", description: "What Settings shows." },
              base: {
                enum: ["dark", "light"],
                description:
                  "What it doesn't set comes from TIde Dark or TIde Light.",
              },
              colors: {
                type: "object",
                description: "The window's colors, by token, as #rrggbb.",
                additionalProperties: false,
                properties: Object.fromEntries(
                  THEME_TOKENS.map((t) => [t, { $ref: "#/definitions/color" }]),
                ),
              },
              syntax: {
                type: "object",
                description: "The editor's colors, by role, as #rrggbb.",
                additionalProperties: false,
                properties: Object.fromEntries(
                  SYNTAX_KEYS.map((k) => [k, { $ref: "#/definitions/color" }]),
                ),
              },
              fontStyle: {
                type: "object",
                description: "Whether the editor shows keywords in bold and comments in italics, as TIde's own themes do.",
                additionalProperties: false,
                properties: {
                  keyword: { enum: ["bold", "normal"], description: "Keywords: bold (TIde's) or normal." },
                  comment: { enum: ["italic", "normal"], description: "Comments: italic (TIde's) or normal." },
                },
              },
              fonts: {
                type: "object",
                description:
                  "Fonts the theme uses while Settings → Font is Default, as CSS font-family lists, such as \"Tahoma, sans-serif\". Use fonts the computer has, or ones your stylesheet loads.",
                additionalProperties: false,
                properties: {
                  ui: { type: "string", description: "The window's font: menus, the side bar, dialogs." },
                  code: { type: "string", description: "The code font: the editor, the terminal and Output." },
                },
              },
              editor: {
                type: "object",
                description:
                  "The editor's own colors, by Monaco's names, such as editor.selectionBackground or editorCursor.foreground, as #rgb, #rrggbb or #rrggbbaa. They win over the colors TIde works out from the theme's.",
                additionalProperties: { type: "string", pattern: "^#([0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$" },
              },
              css: {
                type: "string",
                pattern: "\\.css$",
                description:
                  "A .css file in the extension's folder, added after TIde's own styles while the theme is in use, to restyle any part of the window. Up to 512 KB.",
              },
            },
          },
        },
      },
    },
  },
  definitions: {
    color: {
      type: "string",
      pattern: "^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$",
      description: "A color: #rrggbb or #rgb.",
    },
    language: {
      type: "string",
      description: "The language it's for.",
      anyOf: [
        {
          enum: [
            "tibasic",
            "c",
            "cpp",
            "ez80",
            "z80",
            "python",
            "tipython",
            "lua",
            "json",
            "markdown",
            "makefile",
            "plaintext",
          ],
        },
        { type: "string" },
      ],
    },
  },
};

/** Types for main.js, so writing an extension gets completions and checking. */
export const EXTENSION_TYPES = `
/** A thing to undo when the extension stops. */
interface Disposable { dispose(): void }
/** What "open", "save", "change" and "close" get: the file or program. */
interface TideFile { name: string; path: string | null; language: string }
type TideEvent = "open" | "save" | "change" | "close" | "run" | "project" | "settings";
/** An item in tide.ui.pick's list. */
interface PickItem { label: string; detail?: string; value?: any }
/** A tab of the extension's own (tide.ui.tab). */
interface TideTab {
  /** What the tab shows: fill it with anything. */
  readonly el: HTMLElement;
  /** Whether it's open. */
  readonly open: boolean;
  /** Brings it to the front (opening it again if it was closed). */
  show(): void;
  close(): void;
  setTitle(title: string, hint?: string): void;
}
/** A view of the extension's own in the side bar (tide.ui.sideView). */
interface TideSideView extends Disposable {
  readonly el: HTMLElement;
  show(): void;
  /** A count or a short word on its activity bar button; null takes it away. */
  setBadge(text: string | number | null): void;
}
/** An item in the status bar (tide.ui.status). */
interface TideStatusItem extends Disposable {
  readonly el: HTMLElement;
  set(item: { text?: string; title?: string }): void;
}
/** A section of the Output panel (tide.output.channel). */
interface TideChannel {
  append(text: string): void;
  appendLine(text: string): void;
  /** A line in the error color. */
  error(text: string): void;
  /** Opens the Output panel. */
  show(): void;
}
/** The API a TIde extension's activate(tide) gets. */
interface Tide {
  /** TIde's version, such as "2.3.0", or "dev" in a browser or a development build. */
  readonly version: string;
  /** This extension: its id, folder ("tide:<id>" when it runs from TIde itself, in a browser) and extension.json. */
  readonly extension: { id: string; dir: string; manifest: any };
  /** Monaco, the editor TIde is built on, for anything else: monaco.languages, monaco.editor… */
  readonly monaco: any;
  /** Add things here to undo them when the extension is turned off. Everything tide.* returns is added already. */
  readonly subscriptions: { push(...items: Disposable[]): void };
  readonly commands: {
    /**
     * Adds a command to the Run menu and the editor's right-click menu. With when, it shows only
     * in the projects it's for: { project: true } while a folder is open, { calculator: ["nspire"] }
     * in a project for those calculators, { language: ["c", "cpp"] } in one in those languages
     * (tide.json's names). shortcut, such as "Ctrl+Alt+L" or "F6", runs it from the keyboard
     * (Cmd on macOS) and shows in the menus; it needs Ctrl or Alt, or a function key, and
     * shortcuts TIde uses itself (Ctrl+S, F5…) stay TIde's.
     */
    register(
      id: string,
      label: string,
      run: () => unknown,
      options?: {
        shortcut?: string;
        when?: { project?: boolean; calculator?: ("ce" | "plus" | "nspire")[]; language?: string[] };
      },
    ): Disposable;
    /**
     * Runs a command: one of yours by its id, any extension's by its full id ("<extension id>.<id>"),
     * or an editor action, such as "editor.action.formatDocument" or "editor.action.commentLine".
     */
    execute(id: string): Promise<unknown>;
    /** Every extension command: its full id, label, shortcut and extension. */
    list(): { id: string; label: string; shortcut?: string; extension: string }[];
  };
  /** IntelliSense for any editor language: "tibasic", "c", "cpp", "ez80", "z80", "python" (py2ez80), "tipython", "lua", or one an extension adds. */
  readonly languages: {
    /** provider.provideCompletionItems(model, position) returns { suggestions: [...] }, as in Monaco. */
    completions(language: string, provider: { provideCompletionItems(model: any, position: any): any; triggerCharacters?: string[] }): Disposable;
    /** provider.provideHover(model, position) returns { contents: [{ value: "markdown" }] }, or null. */
    hover(language: string, provider: { provideHover(model: any, position: any): any }): Disposable;
    signatureHelp(language: string, provider: { provideSignatureHelp(model: any, position: any): any; signatureHelpTriggerCharacters?: string[] }): Disposable;
    /** Turns on TIde's own IntelliSense for a language: completions, hover help, signature help and more. */
    builtIn(language: "tibasic" | "c" | "ez80" | "python" | "tipython"): Disposable;
    /** Shows problems in a file (squiggles and the status bar). */
    markers(model: any, markers: { startLineNumber: number; startColumn: number; endLineNumber: number; endColumn: number; message: string; severity: number }[]): void;
  };
  /**
   * Runs fn when a file or program opens, changes (once typing pauses), is saved or is closed (each
   * gets a TideFile), a program runs, the active folder changes or closes, or settings change.
   */
  on(event: TideEvent, fn: (detail: any) => void): Disposable;
  /** Runs a command line in the open folder (or 'dir'), like tide.json's build. Output goes to the Output tab. */
  run(line: string, dir?: string): Promise<{ ok: boolean; output: string }>;
  /** Shows text in the status bar. */
  message(text: string): void;
  /** The settings in use. */
  settings(): Readonly<Record<string, unknown>>;
  /** The open folder (in a workspace, the active one), if any. */
  project(): { root: string; name: string; calculator: string; language?: string } | null;
  readonly editor: {
    /** The open file or program: its name, path (null for programs) and language. */
    file(): TideFile | null;
    text(): string;
    setText(text: string): void;
    /** The selected text. */
    selection(): string;
    /** Replaces the selection, or inserts at the cursor. */
    insert(text: string): void;
    /** The code editor itself (Monaco's IStandaloneCodeEditor), for decorations, cursors, actions and the rest. */
    instance(): any;
  };
  readonly calculator: {
    show(): Promise<void>;
    /** A calculator macro, as in tide.json: macro("key.press", "enter"), macro("program.run", "HELLO"). */
    macro(name: "key.press" | "key.type" | "program.run" | "program.open" | "app.open" | "wait", arg?: string): Promise<void>;
    /** Which kind of calculator is running, starting it: "ce", "plus", "nspire", "other", or null. */
    family(): Promise<string | null>;
    /** Sends files (such as a built .tns) to the calculator. */
    send(files: { name: string; bytes: Uint8Array }[]): Promise<void>;
    /** The emulated calculator's screen as it is now, as RGBA pixels (for an ImageData): null with none running or its screen off. */
    screen(): { width: number; height: number; pixels: Uint8ClampedArray } | null;
  };
  readonly files: {
    /** Reads a file as text. Relative paths are from this extension's folder. */
    read(path: string): Promise<string>;
    /** Reads a file's bytes. Relative paths are from the open folder; absolute paths work too. */
    readBinary(path: string): Promise<Uint8Array>;
    /** Writes a text file. Relative paths are from the open folder; absolute paths work too. */
    write(path: string, text: string): Promise<void>;
    /** Writes a file's bytes. Relative paths are from the open folder. */
    writeBinary(path: string, bytes: Uint8Array | ArrayBuffer | number[]): Promise<void>;
    /** What's in a folder (the open folder, if no path): each entry's name, full path and whether it's a folder. */
    list(path?: string): Promise<{ name: string; path: string; isDir: boolean }[]>;
    /** Whether a file or folder is there. */
    exists(path: string): Promise<boolean>;
    /** The full path for a path in the open folder. */
    resolve(path: string): string;
    /** Opens a file in a tab. Relative paths are from the open folder. */
    open(path: string): Promise<void>;
    /**
     * Opens files ending in these (".spr", ".tmap") in your extension instead of as text: open gets
     * the file's name and full path whenever one is opened, from the Explorer or anywhere in TIde.
     */
    opener(endings: string[], open: (file: { name: string; path: string }) => unknown): Disposable;
  };
  /** Values kept between runs, for your extension alone: anything JSON can hold. */
  readonly storage: {
    get<T = any>(key: string, fallback?: T): T;
    /** Keeps a value; undefined deletes it. */
    set(key: string, value: any): void;
    delete(key: string): void;
    keys(): string[];
  };
  readonly output: {
    /** A section of the Output panel named after your extension (and name), for a log. */
    channel(name?: string): TideChannel;
  };
  /** Your extension's own tabs, side bar views and status bar items, and windows that ask things. */
  readonly ui: {
    /** Web version only: fill the bottom panel's Terminal tab. */
    terminal(shell: { render(el: HTMLElement, folder: () => import("./panel").PanelFolder | null): unknown; focus?(): void; clear?(): void; restart?(): void }): Disposable;
    /**
     * Opens a tab of your own, or brings it back if it's open: render fills tab.el (any HTML) when it
     * opens. Use it for editors and tools: a sprite editor, a memory viewer, a preview.
     */
    tab(options: { id: string; title: string; hint?: string; render?: (el: HTMLElement) => unknown; onClose?: () => void }): TideTab;
    /** Adds a view to the side bar, with a button on the activity bar: icon is an <svg> (24 by 24, strokes in currentColor) or a letter. */
    sideView(options: { id: string; title: string; icon: string; render?: (el: HTMLElement) => unknown }): TideSideView;
    /** Adds an item to the status bar; with onClick, it's a button. */
    status(options: { text: string; title?: string; onClick?: () => unknown }): TideStatusItem;
    /** A list to choose from, with a filter box. Resolves with the item's value (or the string), or undefined if closed. */
    pick<T = any>(items: (string | PickItem)[], options?: { title?: string; placeholder?: string }): Promise<T | undefined>;
    /** Asks for a line of text. validate returns why a value won't do, or nothing. Resolves undefined if closed. */
    input(options?: { title?: string; prompt?: string; value?: string; placeholder?: string; validate?: (value: string) => string | void }): Promise<string | undefined>;
    /** Asks OK or Cancel. danger makes OK red, for something that can't be undone. */
    confirm(text: string, options?: { title?: string; ok?: string; cancel?: string; danger?: boolean }): Promise<boolean>;
    /** A notice at the bottom right, with buttons. Resolves with the button pressed, or undefined. Without buttons it goes after 6 seconds. */
    notify(text: string, options?: { actions?: string[]; timeout?: number }): Promise<string | undefined>;
  };
}
`;

const EXTENSION_TEMPLATE = `{
  // Hover a name for help, or press Ctrl+Space for options.
  "name": "$NAME",
  "id": "$ID",
  "author": "$AUTHOR",
  "version": "1.0.0",
  "description": "What it does.",
  "main": "main.js",
  "contributes": {
    "snippets": [
      {
        "language": "tibasic",
        "prefix": "hello",
        "body": ["Disp \\"\${1:HELLO}\\"", "$0"],
        "description": "Show a greeting"
      }
    ]
  }
}
`;

const MAIN_TEMPLATE = `// @ts-check
// Runs when TIde starts this extension. Save to reload it.

/** @param {Tide} tide */
export function activate(tide) {
  // A command, in the Run menu and on Ctrl+Alt+L (Cmd+Alt+L on a Mac).
  tide.commands.register("count", "Count lines", () => {
    tide.message(\`\${tide.editor.text().split("\\n").length} lines\`);
  }, { shortcut: "Ctrl+Alt+L" });

  // A status bar item with a count that's kept between runs, in tide.storage.
  let saves = tide.storage.get("saves", 0);
  const item = tide.ui.status({ text: \`Saves: \${saves}\`, title: "Files saved while this extension is on" });
  tide.on("save", () => {
    tide.storage.set("saves", ++saves);
    item.set({ text: \`Saves: \${saves}\` });
  });

  // A tab of its own, for a tool: anything goes in its element.
  tide.commands.register("hello", "Open the Hello tab", () => {
    tide.ui.tab({
      id: "hello",
      title: "Hello",
      render: el => {
        const heading = document.createElement("h1");
        heading.textContent = "Hello from your extension";
        heading.style.padding = "16px";
        el.append(heading);
      },
    });
  });
}

export function deactivate() {}
`;
