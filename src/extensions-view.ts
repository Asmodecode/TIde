import { confirmBox, input } from "./ext-ui";
// The Extensions view in the side bar: every extension with its switch, what it adds and any error,
// plus New extension, the extensions folder and Reload in its menu.
import { createExtension, extensions, extensionsFolder, installPackage, onExtensionsChange, packageExtension, readPackage, reloadExtensions, reloadIfChanged,
  isVerified, runsHere, setExtensionEnabled, uninstallExtension, type Extension } from "./extensions";
import { showMenu } from "./menu";
import { downloadExtension, fetchIndex, uploadExtension, EXTENSIONS_SITE, type IndexedExtension } from "./extension-index";

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const fileName = (path: string) => path.split(/[\\/]/).pop() ?? path;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, props: Record<string, unknown> = {}, ...kids: (Node | string)[]): HTMLElementTagNameMap[K] {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...kids);
  return node;
}

export function createExtensionsView(opts: {
  available: boolean;
  /** The desktop app: uninstalling goes to the Recycle Bin, and the folder can be shown. */
  desktop: boolean;
  say: (text: string) => void;
  openFile: (path: string) => Promise<void>;
  reveal: (path?: string) => Promise<void>;
  pickPackage: () => Promise<string | null>;
  pickSaveFile: (name: string) => Promise<string | null>;
  readBinary: (path: string) => Promise<Uint8Array>;
  writeBinary: (path: string, bytes: Uint8Array) => Promise<void>;
  /** Shows the Extensions view. */
  show: () => void;
}) {
  const list = $("ext-list"), find = $<HTMLInputElement>("ext-find");
  let naming = false;

  /** The icons of published extensions, by id, for installed ones with the same id. */
  const icons = new Map<string, string>();
  const expanded = new Set<string>();
  const collapsed = new Set<string>();

  /** Published icons, fetched once and kept as blob URLs: an <img> pointing at another site can be blocked (cross-origin isolation, a WebView), a fetch of it isn't. */
  const iconBlobs = new Map<string, Promise<string | null>>();
  const iconBlob = (url: string) => {
    let p = iconBlobs.get(url);
    if (!p) {
      p = fetch(url).then(r => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status))))).then(b => URL.createObjectURL(b)).catch(() => null);
      iconBlobs.set(url, p);
    }
    return p;
  };

  /** An extension's icon: its published one, else the first letter of its name on a colour from its id. */
  function iconFor(id: string, name: string): HTMLElement {
    let hue = 0;
    for (const c of id) hue = (hue * 31 + c.charCodeAt(0)) % 360;
    const tile = el("span", { className: "ext-icon ext-letter", ariaHidden: "true" }, (name.trim()[0] ?? "?").toUpperCase());
    tile.style.background = `hsl(${hue} 45% 38%)`;
    const url = icons.get(id);
    if (!url) return tile;
    void iconBlob(url).then(blob => {
      if (!blob) return;
      tile.replaceChildren(el("img", { src: blob, alt: "", width: 42, height: 42 }));
      tile.classList.remove("ext-letter");
      tile.style.background = "none";
    });
    return tile;
  }

  // An installed extension's own icon.png, read from its folder (once per version) and shown from a blob URL.
  const ownIcons = new Map<string, Promise<string | null>>();
  function showOwnIcon(card: HTMLElement, ext: Extension) {
    const dir = ext.dir;
    if (!dir) return;
    const key = `${ext.id}@${ext.manifest.version ?? ""}`;
    let url = ownIcons.get(key);
    if (!url) {
      url = opts.readBinary(`${dir}${dir.includes("\\") ? "\\" : "/"}icon.png`)
        .then(bytes => URL.createObjectURL(new Blob([bytes as BlobPart], { type: "image/png" })), () => null);
      ownIcons.set(key, url);
    }
    void url.then(src => {
      const tile = card.querySelector<HTMLElement>(".ext-icon");
      if (!src || !tile) return;
      tile.replaceChildren(el("img", { src, alt: "", width: 42, height: 42 }));
      tile.classList.remove("ext-letter");
      tile.style.background = "none";
    });
  }

  /** The gear's menu for an installed extension, as in VS Code: switch it off or on, uninstall, its files. */
  const askText = input; // the name box has a variable called input
  const AUTHOR = "tide-pref-extension-author"; // the last author name given, offered again
  /** extension.json's text with these keys set, keeping its comments: an empty one is filled, a missing one added first. */
  function withValues(text: string, values: Record<string, string>) {
    for (const [key, value] of Object.entries(values)) {
      const empty = new RegExp(`("${key}"\\s*:\\s*)"\\s*"`);
      const json = JSON.stringify(value);
      text = empty.test(text) ? text.replace(empty, (_, start) => start + json) : text.replace("{", () => `{\n  "${key}": ${json},`);
    }
    return text;
  }

  /** Packs the extension and sends it to the registry, where it waits to be approved. */
  async function publish(ext: Extension) {
    const m = { ...ext.manifest };
    // What the registry needs and extension.json doesn't say yet is asked for, and added to it.
    const wanted = [
      ["author", "Author (shown with your extension)", localStorage.getItem(AUTHOR) ?? ""],
      ["description", "What does it do, in a sentence?", ""],
      ["id", "Id (lower case; it never changes)", ext.id],
      ["version", "Version", "1.0.0"],
    ] as const;
    const added: Record<string, string> = {};
    for (const [key, title, suggested] of wanted) {
      if (m[key]?.trim()) continue;
      const answer = await input({ title, value: suggested, validate: (t) => (t.trim() ? undefined : "This is needed.") });
      if (!answer) return;
      added[key] = m[key] = answer.trim();
      if (key === "author") localStorage.setItem(AUTHOR, answer.trim());
    }
    if (Object.keys(added).length) {
      try {
        const file = `${ext.dir}${ext.dir!.includes("\\") ? "\\" : "/"}extension.json`;
        const text = new TextDecoder().decode(await opts.readBinary(file));
        await opts.writeBinary(file, new TextEncoder().encode(withValues(text, added)));
        await reloadExtensions();
      } catch (err) {
        await confirmBox(`Couldn't add it to extension.json: ${err instanceof Error ? err.message : err}`, { title: "Couldn't publish" });
        return;
      }
    }
    const token = await input({
      title: `Publish ${m.name} ${m.version}`,
      prompt: "Everything in the extension's folder becomes public once approved.\n\nPaste a GitHub token with no permissions (github.com → Settings → Developer settings → Fine-grained tokens). It only shows who you are, and TIde doesn't keep it.",
      secret: true,
      validate: (v) => (v.trim() ? undefined : "A token is needed."),
    });
    if (!token) return;
    try {
      opts.say(`Publishing ${m.name}…`);
      const status = await uploadExtension(await packageExtension(ext), token.trim());
      await confirmBox(`${m.name} ${m.version} was sent: ${status}.`, { title: "Published" });
    } catch (err) {
      await confirmBox(err instanceof Error ? err.message : String(err), { title: "Couldn't publish" });
    }
  }

  function gearMenu(ext: Extension, at: DOMRect) {
    const m = ext.manifest;
    const dir = ext.dir, sep = dir?.includes("\\") ? "\\" : "/";
    showMenu(at.left, at.bottom + 2, [
      { label: ext.enabled ? "Disable" : "Enable", run: () => void setExtensionEnabled(ext, !ext.enabled).then(() => opts.say(`${m.name} is ${ext.enabled ? "on" : "off"}.`)) },
      ...(dir ? [
        { label: "Uninstall", run: () => void uninstall(ext) },
        "-" as const,
        { label: "Edit extension.json", run: () => void opts.openFile(`${dir}${sep}extension.json`) },
        ...(m.main ? [{ label: `Edit ${m.main}`, run: () => void opts.openFile(`${dir}${sep}${m.main}`) }] : []),
        ...(opts.desktop ? [{ label: "Show in folder", run: () => void opts.reveal(dir) }] : []),
        { label: "Publish…", run: () => void publish(ext) },
        { label: "Export as .TIdeex…", run: () => void exportPackage(ext) },
      ] : []),
      "-" as const,
      { label: "Copy extension id", run: () => void navigator.clipboard?.writeText(ext.id) },
    ]);
  }

  /** One row, as in VS Code: icon, name and version, one line of description, the publisher; a gear or Install on the right. Click to see more. */
  function row(opts2: {
    id: string; name: string; version?: string; author?: string; description?: string; off?: boolean; verified?: boolean;
    details: string[]; error?: string; action: HTMLElement; menu?: (e: MouseEvent) => void;
  }): HTMLElement {
    const open = expanded.has(opts2.id);
    const node = el("div", { className: `ext${opts2.off ? " off" : ""}${open ? " open" : ""}`, tabIndex: 0, role: "button", ariaExpanded: String(open) },
      iconFor(opts2.id, opts2.name),
      el("div", { className: "ext-body" },
        el("div", { className: "ext-top" },
          el("span", { className: "ext-name" }, opts2.name, ...(opts2.version ? [el("small", {}, opts2.version)] : [])),
          opts2.action),
        ...(opts2.description ? [el("div", { className: "ext-desc" }, opts2.description)] : []),
        el("div", { className: "ext-pub" }, opts2.author ?? "",
          ...(opts2.verified ? [el("span", { className: "ext-verified", title: "Verified publisher", role: "img", ariaLabel: "Verified publisher" }, "✓")] : [])),
        ...(opts2.error ? [el("div", { className: "ext-error" }, opts2.error)] : []),
        ...(open ? [el("div", { className: "ext-more" }, ...opts2.details.map(d => el("div", {}, d)), el("div", { className: "ext-id" }, opts2.id))] : [])));
    const toggle = () => { if (expanded.has(opts2.id)) expanded.delete(opts2.id); else expanded.add(opts2.id); render(); };
    node.addEventListener("click", e => { if (!(e.target as HTMLElement).closest("button")) toggle(); });
    node.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target === node) { e.preventDefault(); toggle(); } });
    if (opts2.menu) node.addEventListener("contextmenu", e => { e.preventDefault(); e.stopPropagation(); opts2.menu!(e); });
    return node;
  }

  function card(ext: Extension): HTMLElement {
    const m = ext.manifest;
    const gear = el("button", { type: "button", className: "ext-gear", title: "Manage", ariaLabel: `Manage ${m.name}` }, "⚙");
    gear.addEventListener("click", () => gearMenu(ext, gear.getBoundingClientRect()));
    const upgrade = Array.isArray(online) ? online.find(e => e.id === ext.id && newer(e.version, m.version)) : undefined;
    const action = upgrade ? el("span", { className: "ext-actions" }, updateButton(upgrade), gear) : gear;
    const card = row({
      id: ext.id, name: m.name, version: m.version, author: m.author, description: m.description, off: !ext.enabled, verified: isVerified(ext),
      details: [...(ext.enabled && ext.added.length ? [`Adds ${ext.added.join(", ")}.`] : []), ...(ext.enabled ? [] : ["Disabled."]), ...(!ext.dir ? ["Runs from TIde itself."] : opts.desktop ? [ext.dir] : [])],
      error: ext.error, action,
      menu: e => gearMenu(ext, new DOMRect(e.clientX, e.clientY, 0, 0)),
    });
    showOwnIcon(card, ext);
    return card;
  }

  async function uninstall(ext: Extension) {
    const m = ext.manifest;
    const again = Array.isArray(online) && online.some(e => e.id === ext.id) ? " You can install it again from Available." : "";
    if (!await confirmBox(`Uninstall ${m.name}?${opts.desktop ? " Its folder goes to the Recycle Bin." : ""}${again}`)) return;
    try {
      await uninstallExtension(ext);
      opts.say(`Uninstalled ${m.name}.`);
    } catch (err) {
      opts.say(`Could not uninstall ${m.name}: ${err instanceof Error ? err.message : err}`);
    }
  }

  /** The extensions published on the site, once loaded (null: loading; "failed": couldn't). */
  let online: IndexedExtension[] | null | "failed" = null;
  const newer = (a: string, b = "0") => {
    const pa = a.split(".").map((n) => parseInt(n, 10) || 0), pb = b.split(".").map((n) => parseInt(n, 10) || 0);
    for (let i = 0; i < Math.max(pa.length, pb.length); i++) if ((pa[i] ?? 0) !== (pb[i] ?? 0)) return (pa[i] ?? 0) > (pb[i] ?? 0);
    return false;
  };
  let fetchedAt = 0, fetching = false;
  /** The list is fetched again after a minute, so newly published versions show without restarting TIde. */
  function loadOnline() {
    if (!opts.available || fetching || (online !== null && Date.now() - fetchedAt < 60_000)) return;
    fetching = true;
    const done = () => { fetching = false; fetchedAt = Date.now(); render(); };
    // A refresh that fails keeps the list there was.
    void fetchIndex().then(list => { online = list.filter(e => runsHere(e.platforms)); done(); }, () => { if (!Array.isArray(online)) online = "failed"; done(); });
  }

  function updateButton(e: IndexedExtension): HTMLElement {
    const button = el("button", { type: "button", className: "ext-install" }, installedLabel(e));
    button.addEventListener("click", () => {
      button.disabled = true;
      void downloadExtension(e).then(bytes => install({ name: e.file, bytes }, e.verified))
        .catch(err => opts.say(`Could not get ${e.name}: ${err instanceof Error ? err.message : err}`))
        .finally(() => { button.disabled = false; });
    });
    return button;
  }
  const installedLabel = (e: IndexedExtension) => (extensions().some(x => !x.builtIn && x.id === e.id) ? "Update" : "Install");

  /** A published extension that isn't installed, with an Install button. */
  function onlineCard(e: IndexedExtension): HTMLElement {
    return row({
      id: e.id, name: e.name, version: e.version, author: e.author, description: e.description, verified: e.verified,
      details: [...(e.adds.length ? [`Adds ${e.adds.join(", ")}.`] : []), ...(e.runsCode ? ["Runs its own code in TIde."] : [])],
      action: updateButton(e),
    });
  }

  function nameBox(): HTMLElement {
    const input = el("input", { className: "name-input", placeholder: "Extension name, then Enter", spellcheck: false });
    input.style.margin = "4px 14px 8px";
    input.style.width = "calc(100% - 28px)";
    let done = false;
    const finish = async (make: boolean) => {
      if (done) return;
      done = true;
      naming = false;
      const name = input.value.trim();
      render();
      if (!make || !name) return;
      try {
        const author = await askText({ title: "Author (shown if you publish it; can be left empty)", value: localStorage.getItem(AUTHOR) ?? "" });
        if (author === undefined) return;
        localStorage.setItem(AUTHOR, author.trim());
        const dir = await createExtension(name, author);
        const sep = dir.includes("\\") ? "\\" : "/";
        opts.say(`Made ${name}. Edit it, save, and it reloads.`);
        await opts.openFile(`${dir}${sep}main.js`);
        await opts.openFile(`${dir}${sep}extension.json`);
      } catch (err) {
        opts.say(`Could not make the extension: ${err instanceof Error ? err.message : err}`);
      }
    };
    input.addEventListener("keydown", e => {
      e.stopPropagation();
      if (e.key === "Enter") void finish(true);
      else if (e.key === "Escape") void finish(false);
    });
    input.addEventListener("blur", () => void finish(!!input.value.trim()));
    queueMicrotask(() => input.focus());
    return input;
  }

  /** Installs a .TIdeex file, after showing what it is and asking. */
  async function install(from: string | { name: string; bytes: Uint8Array }, verified = false) {
    const path = typeof from === "string" ? from : from.name;
    opts.show();
    try {
      const pkg = await readPackage(typeof from === "string" ? await opts.readBinary(from) : from.bytes);
      const m = pkg.manifest;
      const lines = [
        `Install ${m.name}${m.version ? ` ${m.version}` : ""}${m.author ? ` by ${m.author}` : ""}?`,
        ...(m.description ? ["", m.description] : []),
        ...(pkg.replaces ? ["", `It replaces the installed ${pkg.replaces.manifest.name}${pkg.replaces.manifest.version ? ` ${pkg.replaces.manifest.version}` : ""}.`] : []),
        ...(m.main ? ["", "It runs its own code in TIde, with TIde's access to your files. Only install extensions you trust."] : []),
      ];
      if (!await confirmBox(lines.join("\n"))) return;
      const ext = await installPackage(pkg, verified);
      opts.say(ext.error ? `Installed ${m.name}, but it has a problem: ${ext.error}` : `Installed ${m.name}.`);
    } catch (err) {
      opts.say(`Could not install ${fileName(path)}: ${err instanceof Error ? err.message : err}`);
    }
  }

  async function exportPackage(ext: Extension) {
    const m = ext.manifest;
    const path = await opts.pickSaveFile(`${ext.id}${m.version ? `-${m.version}` : ""}.tideex`);
    if (!path) return;
    try {
      await opts.writeBinary(path, await packageExtension(ext));
      opts.say(`Exported ${m.name} to ${fileName(path)}.`);
    } catch (err) {
      opts.say(`Could not export ${m.name}: ${err instanceof Error ? err.message : err}`);
    }
  }

  /** A section header with its count that folds the list away, as in VS Code. */
  function section(key: string, title: string, count: number, body: HTMLElement[]): HTMLElement[] {
    const closed = collapsed.has(key);
    const head = el("button", { type: "button", className: "ext-section", ariaExpanded: String(!closed) },
      el("span", { className: "chev" }, closed ? "▸" : "▾"), title, el("span", { className: "count" }, String(count)));
    head.addEventListener("click", () => { if (collapsed.has(key)) collapsed.delete(key); else collapsed.add(key); render(); });
    return [head, ...(closed ? [] : body)];
  }

  function render() {
    // @installed, @enabled and @disabled narrow the list, as in VS Code; the rest is words to find.
    const raw = find.value.trim().toLowerCase();
    const filters: string[] = raw.match(/@\w+/g) ?? [];
    const q = raw.replace(/@\w+/g, "").trim();
    const only = (f: string) => filters.includes(f);
    const matches = (text: string) => !q || q.split(/\s+/).every(w => text.toLowerCase().includes(w));
    loadOnline();
    for (const e of Array.isArray(online) ? online : []) if (e.icon && !icons.has(e.id)) icons.set(e.id, `${EXTENSIONS_SITE}${e.icon}`);
    const all = extensions().filter(x => matches(`${x.manifest.name} ${x.manifest.description ?? ""} ${x.manifest.author ?? ""} ${x.id}`)
      && (!only("@enabled") || x.enabled) && (!only("@disabled") || !x.enabled));
    const installed = all.filter(x => !x.builtIn), builtIn = all.filter(x => x.builtIn);
    const have = new Map(extensions().filter(x => !x.builtIn).map(x => [x.id, x.manifest.version]));
    const wantMarket = opts.available && !only("@installed") && !only("@enabled") && !only("@disabled");
    const market = Array.isArray(online) ? online.filter(e => !have.has(e.id) && matches(`${e.name} ${e.description} ${e.author} ${e.id}`)) : [];
    const hint = (t: string) => el("p", { className: "hint" }, t);
    list.replaceChildren(
      ...(naming ? [nameBox()] : []),
      ...section("installed", "Installed", installed.length, installed.length ? installed.map(card)
        : [hint(opts.available ? (raw ? "No installed extensions match." : "None yet. Install one below, or More ▾ → New extension.") : "Installed extensions load in the desktop app.")]),
      ...(wantMarket ? section("market", "Marketplace", market.length,
        online === "failed" ? [hint(`Couldn't reach ${EXTENSIONS_SITE}. Check your connection.`)]
          : online === null ? [hint("Loading…")]
          : market.length ? market.map(onlineCard)
          : [hint(raw ? "No published extensions match." : "You have every published extension.")]) : []),
      ...(builtIn.length ? section("builtin", "Comes with TIde", builtIn.length, builtIn.map(card)) : []),
    );
  }

  find.addEventListener("input", render);
  // Back in TIde, or with the list left open: pick up what changed outside it.
  const freshen = () => {
    if (document.hidden) return;
    void reloadIfChanged();
    if (list.offsetParent) loadOnline();
  };
  window.addEventListener("focus", freshen);
  window.setInterval(() => { if (list.offsetParent) loadOnline(); }, 60_000);
  onExtensionsChange(render);
  $("ext-menu").addEventListener("click", e => {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    showMenu(r.left, r.bottom + 2, [
      { label: "New extension…", disabled: !opts.available, run: () => { naming = true; render(); } },
      { label: "Install from .TIdeex…", disabled: !opts.available, run: () => void opts.pickPackage().then(p => { if (p) void install(p); }) },
      ...(opts.desktop ? [{ label: "Open extensions folder", run: () => void opts.reveal() }] : []),
      { label: "Reload extensions", disabled: !opts.available, run: () => void (fetchedAt = 0, reloadExtensions()).then(() => opts.say(`Reloaded ${extensions().filter(x => !x.builtIn).length} installed extensions.`)) },
    ]);
  });
  render();
  return { render, folder: extensionsFolder, install };
}
