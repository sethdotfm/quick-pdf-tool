#!/usr/bin/env bash
# PROTOTYPE helper: live dev server on BentoPDF + overlay at http://127.0.0.1:5199/.
set -euo pipefail
repo=$(cd "$(dirname "$0")/.." && pwd)
tag=$(tr -d '[:space:]' < "$repo/BENTOPDF_VERSION")
src="$repo/upstream"
[ -d "$src/.git" ] || git clone --quiet --depth 1 --branch "$tag" https://github.com/alam00000/bentopdf.git "$src"
cd "$src"
git checkout --quiet -- . && rm -rf quick-pdf-tool
cp -R "$repo/overlay" quick-pdf-tool
[ -d node_modules ] || npm ci --no-audit --no-fund
node quick-pdf-tool/apply.mjs
node scripts/generate-static-tool-links.mjs
exec npx vite --host 127.0.0.1 --port 5199 --strictPort
