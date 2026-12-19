// The toolchains TIde can download besides the CE toolchain (tools.rs does the work): what each is for, what
// its setting is called and what a folder of it has in it. The installer window and the offers use this.
import type { ProjectConfig, ProjectToolchain } from "./config";
import type { Settings } from "./settings";

export type ToolKind = "fasmg" | "sdcc" | "z88dk" | "py2ez80" | "tivars";
export const TOOL_KINDS: ToolKind[] = ["fasmg", "sdcc", "z88dk", "py2ez80", "tivars"];
export const isToolKind = (kind: string): kind is ToolKind => (TOOL_KINDS as string[]).includes(kind);

export interface ToolInfo {
  name: string;
  /** The setting that says where it is. */
  setting: "fasmgHome" | "sdccHome" | "z88dkHome" | "py2ez80Home" | "tivarsHome";
  /** What it's for, in a line. */
  summary: string;
  /** About how big the download is. */
  size: string;
  /** What its folder has in it, to tell one when picking it ("Use one I have…"). */
  has: string;
  guide: { label: string; url: string };
  /** Why TIde has no download for this system, if it hasn't. */
  unavailable(os: "windows" | "mac" | "linux"): string | null;
}

export const TOOLS: Record<ToolKind, ToolInfo> = {
  fasmg: {
    name: "fasmg",
    setting: "fasmgHome",
    summary: "The flat assembler, with the ez80 include files: eZ80 assembly for the CE, built with fasmg ez80.inc.",
    size: "about 1 MB",
    has: "bin/fasmg",
    guide: { label: "About fasmg", url: "https://flatassembler.net/docs.php?article=fasmg" },
    unavailable: () => null,
  },
  sdcc: {
    name: "SDCC",
    setting: "sdccHome",
    summary: "The Small Device C Compiler: C for the TI-83 Plus and TI-84 Plus family (z80).",
    size: "about 20 MB",
    has: "bin/sdcc",
    guide: { label: "About SDCC", url: "https://sdcc.sourceforge.net/" },
    unavailable: () => null,
  },
  z88dk: {
    name: "z88dk",
    setting: "z88dkHome",
    summary: "A C and assembly toolchain for z80 machines, with TI-83 Plus and TI-84 Plus support.",
    size: "about 80 MB",
    has: "bin/zcc and lib/config",
    guide: { label: "Installing z88dk", url: "https://github.com/z88dk/z88dk/wiki/installation" },
    unavailable: (os) => (os === "linux" ? "z88dk has no ready-made download for Linux: install it with snap install z88dk or build it, then choose its folder with Use one I have." : null),
  },
  py2ez80: {
    name: "py2ez80",
    setting: "py2ez80Home",
    summary: "Compiles Python to a CE program. It calls the CE toolchain, so that needs to be installed too.",
    size: "about 2 MB",
    has: "bin/py2ez80",
    guide: { label: "About py2ez80", url: "https://github.com/Voblit/py2ez80" },
    unavailable: (os) => (os === "windows" ? null : "py2ez80 only has a download for Windows: build it from its source (it's written in D), then choose its folder with Use one I have."),
  },
  tivars: {
    name: "tivars",
    setting: "tivarsHome",
    summary: "A Python library for reading and writing TI's files (.8xp, .8xv, .8xg…). Needs Python 3.10 or later.",
    size: "under 1 MB",
    has: "lib/tivars",
    guide: { label: "About tivars", url: "https://github.com/TI-Toolkit/tivars_lib_py" },
    unavailable: () => null,
  },
};

export const operatingSystem = (): "windows" | "mac" | "linux" => {
  const ua = navigator.userAgent;
  return ua.includes("Windows") ? "windows" : ua.includes("Mac") ? "mac" : "linux";
};

/** The tools a project's build line or Makefile names. */
export function toolsNamedIn(text: string): ToolKind[] {
  const found: ToolKind[] = [];
  if (/\bfasmg\b/i.test(text)) found.push("fasmg");
  if (/\b(?:sdcc|sdasz80|sdldz80)\b/i.test(text)) found.push("sdcc");
  if (/\b(?:zcc|z88dk-[a-z0-9]+)\b|\bz88dk\b/i.test(text)) found.push("z88dk");
  if (/\bpy2ez80\b/i.test(text)) found.push("py2ez80");
  return found;
}

/** The settings of the tools, as the environment TIde starts builds and steps with (tools.rs reads TIDE_TOOL_<NAME>). */
export async function toolEnv(s: Settings, expand: (path: string) => Promise<string>): Promise<Record<string, string>> {
  const env: Record<string, string> = {};
  for (const kind of TOOL_KINDS) {
    const home = s[TOOLS[kind].setting].trim();
    if (home) env[`TIDE_TOOL_${kind.toUpperCase()}`] = await expand(home);
  }
  return env;
}

/**
 * The toolchains a project's tide.json calls for: the ones it names in "toolchains", or else what its language and
 * calculator build with plus any its build line names (`named`). `main` is the one the project's build needs anyway.
 */
export function projectToolchains(config: ProjectConfig, calculator: "ce" | "plus" | "nspire", main: ProjectToolchain | null, named: ToolKind[]): ProjectToolchain[] {
  if (config.toolchains) return config.toolchains;
  const plus = calculator === "plus", ce = calculator === "ce";
  const byLanguage: Partial<Record<NonNullable<ProjectConfig["language"]>, ProjectToolchain[]>> = {
    c: ce ? ["ce"] : plus ? ["sdcc", "z88dk"] : ["ndless"],
    cpp: ce ? ["ce"] : plus ? [] : ["ndless"],
    ez80: ["ce", "fasmg"],
    z80: ["z88dk"],
    py2ez80: ["ce", "py2ez80"],
    lua: ["luna"],
    tipython: ["tivars"],
  };
  const kinds = new Set<ProjectToolchain>(config.language ? byLanguage[config.language] ?? [] : []);
  if (main) kinds.add(main);
  for (const kind of named) kinds.add(kind);
  return [...kinds];
}
