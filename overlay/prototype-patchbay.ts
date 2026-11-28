// PROTOTYPE: patchbay front pages, ?variant=D|A|B|C (D = A + C), arrows cycle. Throwaway.
import { categories } from "../src/js/config/tools";

type Tool = { name: string; href: string; subtitle?: string; icon: string };

const base = (window as unknown as { QB_BASE: string }).QB_BASE;
const sprite = `${base}patchbay/icons/lucide.svg`;

// Key tools and their Lucide sprite ids (patchbay icons only; upstream uses Phosphor).
const KEY: [string, string][] = [
  ["compress-pdf", "shrink"],
  ["sanitize-pdf", "shield-check"],
  ["sign-pdf", "signature"],
  ["merge-pdf", "combine"],
  ["split-pdf", "scissors"],
  ["organize-pdf", "layout-grid"],
  ["rotate-pdf", "rotate-cw"],
  ["delete-pages", "trash-2"],
  ["edit-pdf", "square-pen"],
  ["remove-metadata", "file-x"],
  ["flatten-pdf", "layers"],
  ["unlock-pdf", "lock-open"],
  ["ocr-pdf", "scan-text"],
  ["image-to-pdf", "images"],
  ["pdf-to-jpg", "file-image"],
];
const keyIcon = new Map(KEY);
const slug = (t: Tool) => t.href.split("/").pop()!.replace(".html", "");

const all: Tool[] = [
  ...new Map(
    categories.flatMap((c) => c.tools as Tool[]).map((t) => [t.href, t]),
  ).values(),
];
const keyTools = KEY.map(([s]) => all.find((t) => slug(t) === s)!).filter(
  Boolean,
);
const iconFor = (t: Tool) => keyIcon.get(slug(t)) ?? "file-text";
const match = (q: string) =>
  all.filter((t) =>
    `${t.name} ${t.subtitle ?? ""}`.toLowerCase().includes(q.toLowerCase()),
  );

const esc = (s = "") =>
  s.replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!,
  );
const icon = (id: string, mod = "") =>
  `<svg class="pb-icon ${mod}" viewBox="0 0 24 24" aria-hidden="true"><use href="${sprite}#${id}"/></svg>`;
const mac = navigator.userAgent.toUpperCase().includes("MAC");
const kbd = `<kbd>${mac ? "⌘" : "Ctrl"} K</kbd>`;
const brand = `<img class="qb-logo" src="${base}images/favicon-no-bg.svg" alt="" /><span class="pb-toolbar__title">Quick PDF Tool</span>`;
const local = `<span class="pb-status"><span class="pb-dot pb-dot--ok" aria-hidden="true"></span>Files stay on this device</span>`;
const gh = `<a class="pb-btn pb-btn--ghost pb-btn--icon pb-tip--end" href="https://github.com/sethdotfm/quick-pdf-tool" aria-label="Source on GitHub" data-pb-tip="Source on GitHub">${icon("github")}</a>`;
const foot = `<footer class="qb-foot pb-text-muted">A fork of <a href="https://github.com/alam00000/bentopdf">BentoPDF</a>, AGPL-3.0. Source: <a href="https://github.com/sethdotfm/quick-pdf-tool">sethdotfm/quick-pdf-tool</a></footer>`;

const app = document.getElementById("app")!;

function focusSearchOnCmdK(input: HTMLInputElement) {
  document.onkeydown = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      input.focus();
      input.select();
    }
  };
}

// A: toolbar + panel of large button tiles.
function variantA() {
  app.innerHTML = `
    <div class="pb-toolbar">${brand}<span class="pb-toolbar__spacer"></span>
      <span class="pb-toolbar__group">${local}
        <input id="q" class="pb-input qb-search" type="search" placeholder="Search all tools" aria-label="Search all tools" />${kbd}
      </span>${gh}</div>
    <main class="qb-main">
      <section class="pb-panel">
        <div class="pb-header" id="title">Key tools</div>
        <div class="pb-body"><div id="tiles" class="qb-tiles"></div>
          <div id="none" class="pb-empty" hidden><div class="pb-empty__title">No tools match</div></div></div>
      </section>
    </main>${foot}`;
  const q = app.querySelector<HTMLInputElement>("#q")!;
  const render = () => {
    const list = q.value.trim() ? match(q.value.trim()) : keyTools;
    app.querySelector("#title")!.textContent = q.value.trim()
      ? `${list.length} results`
      : "Key tools";
    app.querySelector("#tiles")!.innerHTML = list
      .map(
        (t) =>
          `<a class="pb-btn qb-tile" href="${t.href}">${icon(iconFor(t), "pb-icon--lg")}<span class="pb-text-strong">${esc(t.name)}</span><span class="pb-text-muted pb-clamp-2">${esc(t.subtitle)}</span></a>`,
      )
      .join("");
    (app.querySelector("#none") as HTMLElement).hidden = list.length > 0;
  };
  q.oninput = render;
  q.onkeydown = (e) => {
    if (e.key === "Enter")
      app.querySelector<HTMLAnchorElement>("#tiles a")?.click();
  };
  focusSearchOnCmdK(q);
  render();
}

// B: one dense table, keyboard-driven, key tools or all tools.
function variantB() {
  app.innerHTML = `
    <div class="pb-toolbar">${brand}<span class="pb-toolbar__spacer"></span>${local}${gh}</div>
    <main class="qb-main"><section class="pb-panel qb-table-wrap">
      <div class="pb-header">Tools
        <span class="pb-header__actions">
          <label class="pb-check"><input id="all" type="checkbox" role="switch" class="pb-switch__input" /><span class="pb-check__label">Show all ${all.length}</span></label>
          <input id="q" class="pb-input pb-w-lg" type="search" placeholder="Filter" aria-label="Filter tools" />${kbd}
        </span></div>
      <div class="pb-body pb-body--flush">
        <table class="pb-table qb-table"><thead><tr><th>Tool</th><th>What it does</th></tr></thead><tbody id="rows"></tbody></table>
        <div id="none" class="pb-empty" hidden><div class="pb-empty__title">No tools match</div></div>
      </div>
      <div class="pb-savebar"><div class="pb-savebar__row pb-text-muted">↑ ↓ to move, Enter to open</div></div>
    </section></main>${foot}`;
  const q = app.querySelector<HTMLInputElement>("#q")!;
  const allBox = app.querySelector<HTMLInputElement>("#all")!;
  let rows: Tool[] = [];
  let sel = 0;
  const render = () => {
    const text = q.value.trim();
    rows = text ? match(text) : allBox.checked ? all : keyTools;
    sel = Math.min(sel, Math.max(rows.length - 1, 0));
    app.querySelector("#rows")!.innerHTML = rows
      .map(
        (t, i) =>
          `<tr aria-selected="${i === sel}" data-i="${i}"><td><span class="pb-row pb-row--tight">${icon(iconFor(t))}<span class="pb-text-strong">${esc(t.name)}</span></span></td><td class="pb-text-muted">${esc(t.subtitle)}</td></tr>`,
      )
      .join("");
    (app.querySelector("#none") as HTMLElement).hidden = rows.length > 0;
  };
  app.querySelector("#rows")!.addEventListener("click", (e) => {
    const tr = (e.target as HTMLElement).closest("tr");
    if (tr) location.href = rows[+tr.dataset.i!].href;
  });
  q.oninput = () => {
    sel = 0;
    render();
  };
  allBox.onchange = render;
  q.onkeydown = (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      sel =
        (sel + (e.key === "ArrowDown" ? 1 : -1) + rows.length) % rows.length;
      render();
    } else if (e.key === "Enter" && rows[sel]) location.href = rows[sel].href;
  };
  focusSearchOnCmdK(q);
  render();
  q.focus();
}

// C: search-first command palette, nothing else on screen.
function variantC() {
  app.innerHTML = `
    <main class="qb-palette">
      <div class="pb-row">${brand}</div>
      <p class="pb-text-muted">Type a tool name. Everything runs in your browser.</p>
      <input id="q" class="pb-input" type="search" placeholder="Compress, sanitize, sign…" aria-label="Search tools" autocomplete="off" />
      <ul id="menu" class="pb-menu" role="menu" aria-label="Tools"></ul>
      <div class="pb-row qb-palette-foot">${local}${gh}</div>
    </main>${foot}`;
  const q = app.querySelector<HTMLInputElement>("#q")!;
  let list: Tool[] = [];
  app.querySelector("#menu")!.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>("[data-href]");
    if (b) location.href = b.dataset.href!;
  });
  let sel = 0;
  const render = () => {
    const text = q.value.trim();
    list = text ? match(text) : keyTools;
    sel = Math.min(sel, Math.max(list.length - 1, 0));
    const head = text
      ? `<li role="none" class="pb-menu__label">${list.length} results</li>`
      : `<li role="none" class="pb-menu__label">Key tools</li>`;
    app.querySelector("#menu")!.innerHTML =
      head +
      (list.length
        ? list
            .map(
              (t, i) =>
                `<li role="none"><button type="button" role="menuitem" class="pb-menu__item${i === sel ? " active" : ""}" data-href="${t.href}">${icon(iconFor(t), "pb-icon--sm")} ${esc(t.name)}<span class="pb-menu__hint">${esc(t.subtitle)}</span></button></li>`,
            )
            .join("")
        : `<li role="none" class="pb-menu__label">No tools match</li>`);
  };
  q.oninput = () => {
    sel = 0;
    render();
  };
  q.onkeydown = (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      sel =
        (sel + (e.key === "ArrowDown" ? 1 : -1) + list.length) % list.length;
      render();
    } else if (e.key === "Enter" && list[sel]) location.href = list[sel].href;
  };
  focusSearchOnCmdK(q);
  render();
  q.focus();
}

// Short tile labels: every tool here is a PDF tool, so "PDF" is noise.
const SHORT: Record<string, string> = {
  "compress-pdf": "Compress",
  "sanitize-pdf": "Sanitize",
  "sign-pdf": "Sign",
  "merge-pdf": "Merge",
  "split-pdf": "Split",
  "organize-pdf": "Organize",
  "rotate-pdf": "Rotate",
  "delete-pages": "Delete pages",
  "edit-pdf": "Edit",
  "remove-metadata": "Remove metadata",
  "flatten-pdf": "Flatten",
  "unlock-pdf": "Unlock",
  "ocr-pdf": "OCR",
  "image-to-pdf": "Images to PDF",
  "pdf-to-jpg": "PDF to JPG",
};

// Types tool names into the placeholder, one after another. Returns a stop function.
function typePlaceholder(input: HTMLInputElement): () => void {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    input.placeholder = "Search tools";
    return () => {};
  }
  const names = all.map((t) => t.name).sort(() => Math.random() - 0.5);
  let n = 0;
  let len = 0;
  let deleting = false;
  let timer = 0;
  const tick = () => {
    const word = names[n % names.length];
    len += deleting ? -1 : 1;
    input.placeholder = word.slice(0, len);
    let wait = deleting ? 25 : 60;
    if (!deleting && len === word.length) {
      deleting = true;
      wait = 1200;
    } else if (deleting && len === 0) {
      deleting = false;
      n++;
      wait = 300;
    }
    timer = window.setTimeout(tick, wait);
  };
  tick();
  return () => clearTimeout(timer);
}
let stopTyping = () => {};

// D: A's toolbar and tiles with C's search-first palette.
function variantD() {
  app.innerHTML = `
    <header class="pb-toolbar qb-top">
      <a class="pb-row qb-brand" href="${base}"><img class="qb-logo-lg" src="${base}images/favicon-no-bg.svg" alt="" /><span class="qb-brand-name">Quick PDF Tool</span></a>
      <span class="pb-text-muted">Files never leave your device</span>
      <span class="qb-top-end">${gh}</span>
    </header>
    <main class="qb-main">
      <div class="qb-palette qb-palette--inline">
        <div class="qb-search-row"><input id="q" class="pb-input" type="text" aria-label="Search tools" autocomplete="off" />${kbd}</div>
        <ul id="menu" class="pb-menu" role="menu" aria-label="Search results" hidden></ul>
      </div>
      <div id="tiles" class="qb-tiles">${keyTools
        .map(
          (t) =>
            `<a class="pb-btn qb-tile qb-tile--short" href="${t.href}">${icon(iconFor(t), "pb-icon--lg")}<span class="pb-text-strong">${esc(SHORT[slug(t)] ?? t.name)}</span></a>`,
        )
        .join("")}</div>
    </main>
    <footer class="qb-foot pb-text-muted"><a href="https://github.com/alam00000/bentopdf">BentoPDF</a> · AGPL-3.0</footer>`;
  const q = app.querySelector<HTMLInputElement>("#q")!;
  const menu = app.querySelector<HTMLElement>("#menu")!;
  const tiles = app.querySelector<HTMLElement>("#tiles")!;
  stopTyping = typePlaceholder(q);
  let list: Tool[] = [];
  let sel = 0;
  const render = () => {
    const text = q.value.trim();
    menu.hidden = !text;
    tiles.hidden = !!text;
    if (!text) return;
    list = match(text);
    sel = Math.min(sel, Math.max(list.length - 1, 0));
    menu.innerHTML = list.length
      ? list
          .map(
            (t, i) =>
              `<li role="none"><button type="button" role="menuitem" class="pb-menu__item${i === sel ? " active" : ""}" data-href="${t.href}">${icon(iconFor(t), "pb-icon--sm")} ${esc(t.name)}<span class="pb-menu__hint pb-truncate">${esc(t.subtitle)}</span></button></li>`,
          )
          .join("")
      : `<li role="none" class="pb-menu__label">No matches</li>`;
  };
  menu.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>("[data-href]");
    if (b) location.href = b.dataset.href!;
  });
  q.oninput = () => {
    sel = 0;
    render();
  };
  q.onkeydown = (e) => {
    if ((e.key === "ArrowDown" || e.key === "ArrowUp") && list.length) {
      e.preventDefault();
      sel =
        (sel + (e.key === "ArrowDown" ? 1 : -1) + list.length) % list.length;
      render();
    } else if (e.key === "Enter" && q.value.trim() && list[sel]) {
      location.href = list[sel].href;
    } else if (e.key === "Escape") {
      q.value = "";
      render();
    }
  };
  focusSearchOnCmdK(q);
  render();
}

const VARIANTS = [
  ["D", "Panels + palette", variantD],
  ["A", "Panels", variantA],
  ["B", "Table", variantB],
  ["C", "Palette", variantC],
] as const;

function show(key: string) {
  const i = Math.max(
    VARIANTS.findIndex(([k]) => k === key),
    0,
  );
  const [k, name, render] = VARIANTS[i];
  const url = new URL(location.href);
  url.searchParams.set("variant", k);
  history.replaceState(null, "", url);
  stopTyping();
  render();
  switcher(i, name);
}

function switcher(i: number, name: string) {
  const bar = document.createElement("div");
  bar.className = "pb-btn-group qb-switcher";
  bar.innerHTML = `<button class="pb-btn pb-btn--icon" aria-label="Previous variant">${icon("chevron-left")}</button>
    <span class="pb-chip pb-chip--static">${VARIANTS[i][0]} (${name})</span>
    <button class="pb-btn pb-btn--icon" aria-label="Next variant">${icon("chevron-right")}</button>`;
  const [prev, , next] = bar.children as unknown as HTMLElement[];
  const step = (d: number) =>
    show(VARIANTS[(i + d + VARIANTS.length) % VARIANTS.length][0]);
  prev.onclick = () => step(-1);
  next.onclick = () => step(1);
  app.append(bar);
  window.onkeydown = (e) => {
    const t = e.target as HTMLElement;
    if (t.matches("input, textarea, [contenteditable]")) return;
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  };
}

if (matchMedia("(max-width: 40rem)").matches) {
  document.documentElement.dataset.pbLayout = "phone";
}
show(new URLSearchParams(location.search).get("variant") ?? "D");
