// "Toolchains": every toolchain TIde can set up, each with whether it's installed and what can be done about
// it: download it, use one you already have, or read how to install it. Opened from the menu and Settings.

function el<K extends keyof HTMLElementTagNameMap>(tag: K, props: Record<string, unknown> = {}, ...kids: (Node | string)[]): HTMLElementTagNameMap[K] {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...kids);
  return node;
}

export interface ToolchainRow {
  /** The toolchain's name in tide.json, such as "ce" or "fasmg". */
  kind: string;
  name: string;
  summary: string;
  /** Where it is, if it's installed. */
  status(): Promise<{ found: boolean; path: string | null }>;
  /** Downloading it: the size to say, and the work (resolves with a line to show). Missing: not offered. */
  install?: { size: string; run: () => Promise<string> };
  /** Why there is no download here. */
  unavailable?: string | null;
  /** Using an install you have: resolves false if nothing was picked. */
  use?: () => Promise<boolean>;
  guide: { label: string; url: string };
}

/** Shows the window; resolves when it's closed. */
export function showToolchains(rows: ToolchainRow[], openUrl: (url: string) => void, only?: { kinds: string[]; note: string }): Promise<void> {
  return new Promise((resolve) => {
    const list = el("div", { className: "toolchain-list" });
    const dialog = el("dialog", { className: "update-dialog toolchain-dialog toolchain-all" },
      el("h2", {}, "Toolchains"),
      el("p", { className: "hint" }, "What TIde builds your projects with. Downloaded ones go in TIde's data folder, and their programs are on PATH in builds and terminals."),
      ...(only ? [el("p", { className: "hint" }, only.note)] : []),
      list);
    const others: HTMLElement[] = [];
    const none = el("p", { className: "hint" }, "This project needs none of the toolchains TIde downloads.");
    const close = el("button", { type: "button", className: "primary" }, "Done");
    const showAll = el("button", { type: "button" }, "Show all toolchains");
    showAll.addEventListener("click", () => {
      for (const item of others) item.hidden = false;
      none.remove();
      showAll.remove();
    });
    dialog.append(el("div", { className: "actions" }, ...(only && rows.some((r) => !only.kinds.includes(r.kind)) ? [showAll] : []), el("span", { className: "spacer" }), close));
    if (only && !rows.some((r) => only.kinds.includes(r.kind))) list.append(none);
    const done = () => { dialog.close(); dialog.remove(); resolve(); };
    close.addEventListener("click", done);
    dialog.addEventListener("cancel", (e) => { e.preventDefault(); if (!list.querySelector("button:disabled")) done(); });

    for (const row of rows) {
      const state = el("p", { className: "toolchain-state", role: "status" }, "Checking…");
      const message = el("p", { className: "toolchain-status", hidden: true, role: "status" });
      const buttons = el("div", { className: "toolchain-buttons" });
      const say = (text: string, kind: "" | "ok" | "err" = "") => { message.hidden = !text; message.textContent = text; message.className = `toolchain-status${kind ? ` ${kind}` : ""}`; };
      const busy = (on: boolean) => { for (const b of buttons.querySelectorAll("button")) b.disabled = on; };
      const refresh = async () => {
        const status = await row.status().catch(() => ({ found: false, path: null }));
        state.textContent = status.found ? (status.path ? `Installed: ${status.path}` : "Installed") : "Not installed";
        state.className = `toolchain-state${status.found ? " ok" : ""}`;
        return status.found;
      };
      buttons.append(el("a", { className: "toolchain-guide", href: row.guide.url, onclick: (e: Event) => { e.preventDefault(); openUrl(row.guide.url); } }, row.guide.label), el("span", { className: "spacer" }));
      const act = (label: string, work: string, run: () => Promise<string | boolean>, primary = false) => {
        const b = el("button", { type: "button", className: primary ? "primary" : "" }, label);
        b.addEventListener("click", async () => {
          busy(true);
          if (work) say(work);
          try {
            const result = await run();
            say(typeof result === "string" ? result : "", "ok");
          } catch (err) {
            say(err instanceof Error ? err.message : String(err), "err");
          } finally {
            busy(false);
            void refresh();
          }
        });
        buttons.append(b);
      };
      if (row.use) act("Use one I have…", "", async () => ((await row.use!()) ? "Using it." : ""));
      if (row.install) {
        const install = row.install;
        act("Download and install", `Downloading… (${install.size})`, install.run, true);
      }
      const item = el("section", { className: "toolchain-item", hidden: !!only && !only.kinds.includes(row.kind) },
        el("h3", {}, row.name),
        el("p", { className: "hint" }, row.summary),
        state,
        ...(row.unavailable ? [el("p", { className: "toolchain-note" }, row.unavailable)] : []),
        message, buttons);
      if (item.hidden) others.push(item);
      list.append(item);
      void refresh();
    }
    document.body.append(dialog);
    dialog.showModal();
  });
}
