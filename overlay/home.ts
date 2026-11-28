// Front page: the key tools are static HTML; search covers every upstream tool.
import "@phosphor-icons/web/regular";
import { categories } from "../src/js/config/tools";

const searchBar = document.getElementById("search-bar") as HTMLInputElement;
const grid = document.getElementById("tool-grid") as HTMLElement;
const empty = document.getElementById("search-empty") as HTMLElement;
const shortcut = document.getElementById("shortcut") as HTMLElement;
const keyTiles = Array.from(grid.children) as HTMLElement[];

// Upstream lists some tools in several categories.
const allTools = [
  ...new Map(
    categories.flatMap((c) => c.tools).map((t) => [t.href, t]),
  ).values(),
];

const isPhone = /Android|iPhone|iPod/i.test(navigator.userAgent);
shortcut.textContent = isPhone
  ? ""
  : navigator.userAgent.toUpperCase().includes("MAC")
    ? "⌘ K"
    : "Ctrl K";
shortcut.hidden = isPhone;

function tile(tool: (typeof allTools)[number]): HTMLElement {
  const wrap = document.createElement("div");
  wrap.className = "tool-tile";
  wrap.dataset.result = "";
  const a = document.createElement("a");
  a.href = tool.href;
  a.className =
    "tool-card block bg-gray-800 rounded-xl p-4 cursor-pointer flex flex-col items-center justify-center text-center no-underline hover:shadow-lg transition duration-200";
  const icon = document.createElement("i");
  // Upstream mixes Phosphor and Lucide names; Lucide ones get a neutral icon.
  icon.className = `ph ${tool.icon.startsWith("ph-") ? tool.icon : "ph-file-pdf"} text-4xl mb-3 text-indigo-400`;
  const name = document.createElement("h3");
  name.className = "font-semibold text-white";
  name.textContent = tool.name;
  a.append(icon, name);
  if (tool.subtitle) {
    const sub = document.createElement("p");
    sub.className = "text-xs text-gray-400 mt-1 px-2";
    sub.textContent = tool.subtitle;
    a.append(sub);
  }
  wrap.append(a);
  return wrap;
}

function render(): void {
  const q = searchBar.value.toLowerCase().trim();
  grid.querySelectorAll("[data-result]").forEach((el) => el.remove());
  keyTiles.forEach((el) => (el.hidden = !!q));
  if (!q) {
    empty.classList.add("hidden");
    return;
  }
  const hits = allTools.filter((t) =>
    `${t.name} ${t.subtitle ?? ""}`.toLowerCase().includes(q),
  );
  hits.forEach((t) => grid.append(tile(t)));
  empty.classList.toggle("hidden", hits.length > 0);
}

searchBar.addEventListener("input", render);
searchBar.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    grid.querySelector<HTMLAnchorElement>("[data-result] a")?.click();
  } else if (e.key === "Escape") {
    searchBar.value = "";
    render();
    searchBar.blur();
  }
});
document.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    searchBar.focus();
    searchBar.select();
  }
});
