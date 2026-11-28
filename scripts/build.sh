#!/usr/bin/env bash
# Builds Quick Bento: BentoPDF at the pinned release plus overlay/. Output: upstream/dist.
# Usage: scripts/build.sh [tag]   (default: the tag in BENTOPDF_VERSION)
set -euo pipefail

repo=$(cd "$(dirname "$0")/.." && pwd)
tag=${1:-$(tr -d '[:space:]' < "$repo/BENTOPDF_VERSION")}
src="$repo/upstream"

rm -rf "$src"
git clone --quiet --depth 1 --branch "$tag" https://github.com/alam00000/bentopdf.git "$src"
cp -R "$repo/overlay" "$src/quick-bento"

cd "$src"
export BASE_URL=${BASE_URL:-/quick-bento/}
# Not bentopdf.com, so upstream's build marks every page noindex.
export SITE_URL=${SITE_URL:-https://sethdotfm.github.io/quick-bento}
export HUSKY=0
npm ci --no-audit --no-fund
node quick-bento/apply.mjs
npm run build

# Marketing pages; nothing in Quick Bento links to them.
for page in about contact faq licensing privacy terms advertise kura hyper-compress; do
  rm -f "dist/$page.html"
done
rm -rf dist/blog

echo "quick-bento: built BentoPDF $tag into upstream/dist"
