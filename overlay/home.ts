// Front page: key-tool tiles plus search over every tool (variants: branch prototype/patchbay).
import { categories } from "../src/js/config/tools";

type Tool = { name: string; href: string; subtitle?: string; icon: string };

const base = (window as unknown as { QB_BASE: string }).QB_BASE;
const sprite = `${base}patchbay/icons/lucide.svg`;

// Key tools: [slug, Lucide sprite id, short label]. "PDF" is implied on a PDF site.
const KEY: [string, string, string][] = [
  ["compress-pdf", "shrink", "Compress"],
  ["sanitize-pdf", "shield-check", "Sanitize"],
  ["sign-pdf", "signature", "Sign"],
  ["merge-pdf", "combine", "Merge"],
  ["split-pdf", "scissors", "Split"],
  ["organize-pdf", "layout-grid", "Organize"],
  ["rotate-pdf", "rotate-cw", "Rotate"],
  ["delete-pages", "trash-2", "Delete pages"],
  ["edit-pdf", "square-pen", "Edit"],
  ["remove-metadata", "file-x", "Remove metadata"],
  ["flatten-pdf", "layers", "Flatten"],
  ["unlock-pdf", "lock-open", "Unlock"],
  ["ocr-pdf", "scan-text", "OCR"],
  ["image-to-pdf", "images", "Images to PDF"],
  ["pdf-to-jpg", "file-image", "PDF to JPG"],
];
const slug = (t: Tool) => t.href.split("/").pop()!.replace(".html", "");
const keyIcon = new Map(KEY.map(([s, i]) => [s, i]));

const all: Tool[] = [
  ...new Map(
    categories.flatMap((c) => c.tools as Tool[]).map((t) => [t.href, t]),
  ).values(),
];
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

const app = document.getElementById("app")!;
app.innerHTML = `
  <div class="qb-palette qb-palette--inline">
    <div class="qb-search-row"><input id="q" class="pb-input" type="text" aria-label="Search tools" autocomplete="off" /><kbd>${mac ? "⌘" : "Ctrl"} K</kbd></div>
    <ul id="menu" class="pb-menu" role="menu" aria-label="Search results" hidden></ul>
  </div>
  <div id="tiles" class="qb-tiles">${KEY.map(([s, i, label]) => {
    const t = all.find((x) => slug(x) === s);
    return t
      ? `<a class="pb-btn qb-tile" href="${t.href}">${icon(i, "pb-icon--lg")}<span class="pb-text-strong">${esc(label)}</span></a>`
      : "";
  }).join("")}</div>`;

const q = app.querySelector<HTMLInputElement>("#q")!;
const menu = app.querySelector<HTMLElement>("#menu")!;
const tiles = app.querySelector<HTMLElement>("#tiles")!;

// Types every tool name into the placeholder in turn; static under reduced motion.
if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
  q.placeholder = "Search tools";
} else {
  const names = all.map((t) => t.name).sort(() => Math.random() - 0.5);
  let n = 0;
  let len = 0;
  let deleting = false;
  const tick = () => {
    const word = names[n % names.length];
    len += deleting ? -1 : 1;
    q.placeholder = word.slice(0, len);
    let wait = deleting ? 25 : 60;
    if (!deleting && len === word.length) {
      deleting = true;
      wait = 1200;
    } else if (deleting && len === 0) {
      deleting = false;
      n++;
      wait = 300;
    }
    setTimeout(tick, wait);
  };
  tick();
}

let list: Tool[] = [];
let sel = 0;
function render() {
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
            `<li role="none"><button type="button" role="menuitem" class="pb-menu__item${i === sel ? " active" : ""}" data-href="${t.href}">${icon(keyIcon.get(slug(t)) ?? "file-text", "pb-icon--sm")} ${esc(t.name)}<span class="pb-menu__hint pb-truncate">${esc(t.subtitle)}</span></button></li>`,
        )
        .join("")
    : `<li role="none" class="pb-menu__label">No matches</li>`;
}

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
    sel = (sel + (e.key === "ArrowDown" ? 1 : -1) + list.length) % list.length;
    render();
  } else if (e.key === "Enter" && q.value.trim() && list[sel]) {
    location.href = list[sel].href;
  } else if (e.key === "Escape") {
    q.value = "";
    render();
  }
};
document.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    q.focus();
    q.select();
  }
});

if (matchMedia("(max-width: 40rem)").matches) {
  document.documentElement.dataset.pbLayout = "phone";
}
q.focus();
