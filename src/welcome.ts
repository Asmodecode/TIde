// The welcome page: what shows when no tab is open, and Help > Welcome. As in VS Code: things to
// start with on one side, what was open lately on the other.

export interface WelcomeAction {
  label: string;
  /** One of ICONS. */
  icon: keyof typeof ICONS;
  shortcut?: string;
  run: () => void;
}
export interface WelcomeRecent {
  name: string;
  detail: string;
  run: () => void;
}
export interface WelcomeData {
  start: WelcomeAction[];
  learn: WelcomeAction[];
  folders: WelcomeRecent[];
  programs: WelcomeRecent[];
}

const ICONS = {
  program: '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8zM14 3v5h5M12 11v6M9 14h6"/>',
  folder: '<path d="M3 6a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/>',
  calculator: '<rect x="5" y="2" width="14" height="20" rx="2"/><rect x="8" y="5" width="8" height="5"/><path d="M8.5 14h.01M12 14h.01M15.5 14h.01M8.5 17.5h.01M12 17.5h.01M15.5 17.5h.01"/>',
  docs: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 21a2 2 0 0 1 2-2h13v2M8 7h7M8 11h5"/>',
  extensions: '<path d="M3 3h7v7H3zM3 14h7v7H3zM14 14h7v7h-7zM17.5 3v7M14 6.5h7"/>',
  settings: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
  link: '<path d="M14 4h6v6M20 4l-9 9M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/>',
} as const;

const RECENT_PREF = "tide-pref-recent-folders"; // not "tide:", which the browser store treats as a program
const RECENT_MAX = 6;

export function recentFolders(): string[] {
  try {
    const list: unknown = JSON.parse(localStorage.getItem(RECENT_PREF) ?? "[]");
    return Array.isArray(list) ? list.filter((p): p is string => typeof p === "string") : [];
  } catch {
    return [];
  }
}
function saveRecent(list: string[]) {
  try {
    localStorage.setItem(RECENT_PREF, JSON.stringify(list.slice(0, RECENT_MAX)));
  } catch {
    /* storage unavailable */
  }
}
export const addRecentFolder = (path: string) => saveRecent([path, ...recentFolders().filter((p) => p !== path)]);
export const forgetRecentFolder = (path: string) => saveRecent(recentFolders().filter((p) => p !== path));

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className = "", ...children: (Node | string)[]) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.append(...children);
  return node;
}

function actionButton(action: WelcomeAction) {
  const button = el("button", "welcome-action");
  button.type = "button";
  button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[action.icon]}</svg>`;
  button.append(el("span", "welcome-label", action.label));
  if (action.shortcut) button.append(el("kbd", "", action.shortcut));
  button.addEventListener("click", action.run);
  return button;
}

function recentButton(recent: WelcomeRecent) {
  const button = el("button", "welcome-recent", el("span", "welcome-label", recent.name), el("span", "welcome-detail", recent.detail));
  button.type = "button";
  button.title = recent.detail;
  button.addEventListener("click", recent.run);
  return button;
}

const section = (title: string, ...children: Node[]) => el("section", "", el("h2", "", title), ...children);

/** Fills `root` with the welcome page. */
export function renderWelcome(root: HTMLElement, data: WelcomeData) {
  const logo = el("img");
  logo.src = new URL("../app-icon.svg", import.meta.url).href;
  logo.alt = "";
  const head = el("header", "welcome-head", logo, el("div", "", el("h1", "", "TIde"), el("p", "", "An IDE for TI calculators")));
  const recent = [...data.folders, ...data.programs];
  root.replaceChildren(
    el(
      "div",
      "welcome",
      head,
      el("div", "welcome-column", section("Start", ...data.start.map(actionButton)), section("Learn", ...data.learn.map(actionButton))),
      el(
        "div",
        "welcome-column",
        section("Recent", ...(recent.length ? recent.map(recentButton) : [el("p", "hint", "Folders and programs you open show up here.")])),
      ),
    ),
  );
}
