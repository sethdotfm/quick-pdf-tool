#!/usr/bin/env bash
# Builds Quick PDF Tool: BentoPDF at the pinned release plus overlay/. Output: upstream/dist.
# Usage: scripts/build.sh [tag]   (default: the tag in BENTOPDF_VERSION)
set -euo pipefail

repo=$(cd "$(dirname "$0")/.." && pwd)
tag=${1:-$(tr -d '[:space:]' < "$repo/BENTOPDF_VERSION")}
src="$repo/upstream"

rm -rf "$src"
git clone --quiet --depth 1 --branch "$tag" https://github.com/alam00000/bentopdf.git "$src"
cp -R "$repo/overlay" "$src/quick-pdf-tool"

cd "$src"
export BASE_URL=${BASE_URL:-/quick-pdf-tool/}
# Not bentopdf.com, so upstream's build marks every page noindex.
export SITE_URL=${SITE_URL:-https://sethdotfm.github.io/quick-pdf-tool}
export HUSKY=0
npm ci --no-audit --no-fund
node quick-pdf-tool/apply.mjs
npm run build

# Marketing pages; nothing in Quick PDF Tool links to them.
for page in about contact faq licensing privacy terms advertise kura hyper-compress; do
  rm -f "dist/$page.html"
done
rm -rf dist/blog

echo "quick-pdf-tool: built BentoPDF $tag into upstream/dist"
