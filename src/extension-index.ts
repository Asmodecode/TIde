// The published extensions, from TIde's registry (server/): its index.json lists them, and each has a
// .TIdeex next to it.
export const EXTENSIONS_SITE = "https://tide-extensions.xsamuraicoder.workers.dev/";
/** Where people browse them. */
export const EXTENSIONS_PAGE = "https://xsamuraicoder.github.io/TIde/extensions/";

/** Sends a .TIdeex to be published. The GitHub token says who is sending it, and isn't kept anywhere. */
export async function uploadExtension(bytes: Uint8Array, token: string): Promise<string> {
  const r = await fetch(`${EXTENSIONS_SITE}publish`, { method: "POST", headers: { authorization: `Bearer ${token}` }, body: bytes as BodyInit });
  const answer = (await r.json().catch(() => ({}))) as { status?: string; error?: string };
  if (!r.ok) throw new Error(answer.error ?? `The registry answered ${r.status}.`);
  return answer.status ?? "sent";
}

export interface IndexedExtension {
  id: string;
  name: string;
  version: string;
  author: string;
  description: string;
  /** The .TIdeex's name, next to index.json. */
  file: string;
  size: number;
  /** Its icon, next to index.json (an SVG). */
  icon?: string;
  runsCode: boolean;
  adds: string[];
  /** Where it runs; everywhere when left out. */
  platforms?: string[];
  /** Its publisher's account is one the registry's admins vouch for. */
  verified?: boolean;
}

let cached: Promise<IndexedExtension[]> | null = null;

/** The published extensions. Fails (and tries again next time) when the site can't be reached. */
export function fetchIndex(): Promise<IndexedExtension[]> {
  cached ??= fetch(`${EXTENSIONS_SITE}index.json`, { cache: "no-cache" })
    .then((r) => {
      if (!r.ok) throw new Error(`The extensions site answered ${r.status}.`);
      return r.json() as Promise<{ extensions?: IndexedExtension[] }>;
    })
    .then((j) => j.extensions ?? [])
    .catch((err) => {
      cached = null;
      throw err;
    });
  return cached;
}

/** Downloads an indexed extension's .TIdeex. */
export async function downloadExtension(e: IndexedExtension): Promise<Uint8Array> {
  const r = await fetch(`${EXTENSIONS_SITE}${encodeURIComponent(e.file)}`);
  if (!r.ok) throw new Error(`Downloading ${e.name} failed (${r.status}).`);
  return new Uint8Array(await r.arrayBuffer());
}
