// Lays the Quick PDF Tool overlay onto a clean BentoPDF checkout. Run from that checkout
// after copying overlay/ to ./quick-pdf-tool (scripts/build.sh does both).
import fs from "fs";
import path from "path";
import { recolor, recolorCanvas, squareCorners } from "./recolor.mjs";

const root = process.cwd();
const overlay = path.join(root, "quick-pdf-tool");

function replace(rel, from) {
  const dest = path.join(root, rel);
  // Fail loudly if upstream moves a file, so a release can't ship half-patched.
  if (!fs.existsSync(dest))
    throw new Error(`quick-pdf-tool: upstream has no ${rel}`);
  fs.copyFileSync(path.join(overlay, from), dest);
}

// Exact-string patch of an upstream file; throws if the string is gone.
function patch(rel, from, to) {
  const file = path.join(root, rel);
  const text = fs.readFileSync(file, "utf8");
  if (!text.includes(from))
    throw new Error(`quick-pdf-tool: patch target missing in ${rel}`);
  fs.writeFileSync(file, text.replace(from, to));
}

replace("index.html", "index.html");
for (const name of ["navbar.html", "footer.html", "footer-compact.html"]) {
  replace(`src/partials/${name}`, `partials/${name}`);
}

// PROTOTYPE: dark patchbay theme for the two embedded viewers and the markdown editor.
replace("src/js/config/viewer-theme.ts", "viewer-theme.ts");
patch(
  "public/pdfjs-viewer/viewer.mjs",
  "viewerCssTheme: {\n    value: 0,",
  "viewerCssTheme: {\n    value: 2,",
);
patch(
  "public/pdfjs-annotation-viewer/web/viewer.mjs",
  "defaultOptions.viewerCssTheme = {\n    value: 0,",
  "defaultOptions.viewerCssTheme = {\n    value: 2,",
);
patch(
  "public/pdfjs-viewer/viewer.mjs",
  "    viewerCssTheme: 0,\n",
  "    viewerCssTheme: 2,\n",
);
// That viewer's preference defaults also carry the theme and win over AppOptions.
patch(
  "public/pdfjs-annotation-viewer/web/viewer.mjs",
  "enableXfa: true,\n    viewerCssTheme: 0\n",
  "enableXfa: true,\n    viewerCssTheme: 2\n",
);
patch(
  "src/js/utils/markdown-editor.ts",
  '<div class="md-editor light-mode">',
  '<div class="md-editor">',
);

// PROTOTYPE: hard-coded palette colours in upstream CSS and pages' <style> blocks.
for (const name of fs.readdirSync(path.join(root, "src/css"))) {
  if (!name.endsWith(".css")) continue;
  const file = path.join(root, "src/css", name);
  fs.writeFileSync(file, squareCorners(recolor(fs.readFileSync(file, "utf8"))));
}
for (const name of fs.readdirSync(path.join(root, "src/pages"))) {
  if (!name.endsWith(".html")) continue;
  const file = path.join(root, "src/pages", name);
  const html = fs.readFileSync(file, "utf8");
  fs.writeFileSync(
    file,
    html.replace(
      /(<style[^>]*>)([\s\S]*?)(<\/style>)/g,
      (m, a, css, b) => a + recolor(css) + b,
    ),
  );
}

// PROTOTYPE: workflow editor nodes are built from inline styles in TS template strings
// (DOM, so var() works there); categories share the accent instead of one hue each.
{
  const rel = "src/js/workflow/editor.ts";
  const file = path.join(root, rel);
  let js = fs.readFileSync(file, "utf8");
  const map = js.match(/const categoryColors[^{]*\{[\s\S]*?\n\};/);
  if (!map) throw new Error(`quick-pdf-tool: categoryColors missing in ${rel}`);
  js = js.replace(
    map[0],
    map[0].replace(/'#[0-9a-fA-F]{6}'/g, "'var(--pb-accent)'"),
  );
  fs.writeFileSync(file, squareCorners(recolor(js)));
}
patch(
  "src/js/logic/pdf-booklet-page.ts",
  "isFront ? '#1f2937' : '#1a2e1a'",
  "isFront ? '#1f2937' : '#1a2e1a'",
);
{
  const file = path.join(root, "src/js/logic/pdf-booklet-page.ts");
  fs.writeFileSync(file, recolorCanvas(fs.readFileSync(file, "utf8")));
}
for (const rel of [
  "public/pdfjs-viewer/viewer.css",
  "public/pdfjs-annotation-viewer/web/viewer.css",
]) {
  fs.appendFileSync(
    path.join(root, rel),
    fs.readFileSync(path.join(overlay, "pdfjs-dialogs.css"), "utf8"),
  );
}

// PROTOTYPE: patchbay skin on every tool page. Upstream pages all load styles.css, so the
// fonts, tokens, patchbay.css and our CSS ride at its end, after Tailwind.
const pb = path.join(overlay, "public/patchbay");
const fonts = fs
  .readFileSync(path.join(pb, "fonts/plex.css"), "utf8")
  .replace(/url\("([^"/]+\.woff2)"\)/g, 'url("/patchbay/fonts/$1")');
const skin = [
  fonts,
  fs.readFileSync(path.join(pb, "css/patchbay.tokens.css"), "utf8"),
  fs.readFileSync(path.join(pb, "css/patchbay.css"), "utf8"),
  fs.readFileSync(path.join(overlay, "chrome.css"), "utf8"),
  fs.readFileSync(path.join(overlay, "skin.css"), "utf8"),
].join("\n");
fs.appendFileSync(path.join(root, "src/css/styles.css"), "\n" + skin);

// PROTOTYPE: vendored patchbay is served from public/patchbay.
fs.cpSync(path.join(overlay, "public"), path.join(root, "public"), {
  recursive: true,
});

// Upstream's SEO audit guards bentopdf.com and fails on a noindex, BASE_URL-hosted build.
const pkgFile = path.join(root, "package.json");
const pkg = JSON.parse(fs.readFileSync(pkgFile, "utf8"));
const audit = " && node scripts/seo-audit.mjs";
if (!pkg.scripts.build.includes(audit)) {
  throw new Error(
    "quick-pdf-tool: seo-audit step not found in the build script",
  );
}
pkg.scripts.build = pkg.scripts.build.replace(audit, "");
fs.writeFileSync(pkgFile, JSON.stringify(pkg, null, 2) + "\n");

console.log("quick-pdf-tool: overlay applied");
