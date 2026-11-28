// Lays the Quick PDF Tool overlay onto a clean BentoPDF checkout. Run from that checkout
// after copying overlay/ to ./quick-pdf-tool (scripts/build.sh does both).
import fs from "fs";
import path from "path";

const root = process.cwd();
const overlay = path.join(root, "quick-pdf-tool");

function replace(rel, from) {
  const dest = path.join(root, rel);
  // Fail loudly if upstream moves a file, so a release can't ship half-patched.
  if (!fs.existsSync(dest))
    throw new Error(`quick-pdf-tool: upstream has no ${rel}`);
  fs.copyFileSync(path.join(overlay, from), dest);
}

replace("index.html", "index.html");
for (const name of ["navbar.html", "footer.html", "footer-compact.html"]) {
  replace(`src/partials/${name}`, `partials/${name}`);
}

// PROTOTYPE: vendored patchbay is served from public/patchbay.
fs.cpSync(path.join(overlay, "public"), path.join(root, "public"), {
  recursive: true,
});

// Upstream's SEO audit guards bentopdf.com and fails on a noindex, BASE_URL-hosted build.
const pkgFile = path.join(root, "package.json");
const pkg = JSON.parse(fs.readFileSync(pkgFile, "utf8"));
const audit = " && node scripts/seo-audit.mjs";
if (!pkg.scripts.build.includes(audit)) {
  throw new Error("quick-pdf-tool: seo-audit step not found in the build script");
}
pkg.scripts.build = pkg.scripts.build.replace(audit, "");
fs.writeFileSync(pkgFile, JSON.stringify(pkg, null, 2) + "\n");

console.log("quick-pdf-tool: overlay applied");
