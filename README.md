DISCLOSURE: This was written by an LLM.

<p align="center">
  <img src="https://raw.githubusercontent.com/alam00000/bentopdf/main/public/images/favicon-no-bg.svg" width="64" alt="BentoPDF logo" />
</p>

<h1 align="center">Quick PDF Tool</h1>

<p align="center">
  The key PDF tools from <a href="https://github.com/alam00000/bentopdf">BentoPDF</a>, with nothing else. Everything runs in your browser.
</p>

<p align="center">
  <a href="https://sethdotfm.github.io/quick-pdf-tool/"><img src="https://img.shields.io/badge/site-live-22c55e" alt="Site: live" /></a>
  <a href="https://github.com/sethdotfm/quick-pdf-tool/actions/workflows/deploy.yml"><img src="https://github.com/sethdotfm/quick-pdf-tool/actions/workflows/deploy.yml/badge.svg" alt="Deploy status" /></a>
  <a href="https://github.com/sethdotfm/quick-pdf-tool/actions/workflows/upstream.yml"><img src="https://github.com/sethdotfm/quick-pdf-tool/actions/workflows/upstream.yml/badge.svg" alt="Upstream release status" /></a>
  <a href="BENTOPDF_VERSION"><img src="https://img.shields.io/github/v/release/alam00000/bentopdf?label=BentoPDF%20latest" alt="BentoPDF latest release" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-AGPL--3.0-blue" alt="License: AGPL-3.0" /></a>
</p>

<p align="center">
  <img src="docs/screenshots/home.png" alt="Quick PDF Tool front page" width="820" />
</p>

## Goals

- **Only the key tools.** Compress, sanitize, sign, merge, split, organize, rotate, edit, OCR and a few more. Cmd+K (Ctrl+K) searches every BentoPDF tool.
- **Nothing leaves your device.** All processing is BentoPDF's own client-side code. No server, no uploads, no analytics.
- **No bloat.** No marketing pages, SEO sections, blog, star counts or menus. Every page has the same small top bar. The search box is focused when the page opens.
- **Patchbay look.** Every page, tool pages included, uses the [patchbay](https://github.com/sethdotfm/patchbay) design system: dark, square, one accent. Dark only for now.
- **Stay current for free.** This repo holds only the changes. Each build starts from a released BentoPDF tag, so upstream updates never conflict.
- **Quick to host.** Static files on GitHub Pages. Pages are marked `noindex`.

## Screenshots

| Front page                                                           | Phone                                                                                 | Tool page                                                                       |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| <img src="docs/screenshots/home.png" width="320" alt="Front page" /> | <img src="docs/screenshots/home-phone.jpg" width="160" alt="Front page on a phone" /> | <img src="docs/screenshots/sanitize.png" width="320" alt="Sanitize PDF tool" /> |

## How it works

```
BENTOPDF_VERSION   pinned BentoPDF release tag, for example v2.8.12
overlay/           everything Quick PDF Tool changes
  index.html       front page: key-tool tiles and search
  home.ts, .css    search over every BentoPDF tool, Cmd+K, typing placeholder
  partials/        top bar and footer for every page
  chrome.css       layout for the top bar and footer
  skin.css         patchbay skin for BentoPDF's Tailwind pages (theme variables)
  recolor.mjs      hard-coded palette colours in upstream CSS to patchbay tokens
  viewer-theme.ts  dark theme for the embedded PDF editor
  pdfjs-dialogs.css  patchbay look inside the pdf.js viewers
  public/patchbay/ vendored patchbay (css, fonts, icons)
  apply.mjs        copies and patches all of this into a BentoPDF checkout
scripts/build.sh   clone BentoPDF at the pinned tag, apply, build
scripts/dev.sh     live dev server on the same overlay
```

`scripts/build.sh` clones BentoPDF at the pinned tag into `upstream/`, copies `overlay/` in, runs `apply.mjs` and BentoPDF's own `npm run build`, then removes the marketing pages. `apply.mjs` fails the build if upstream moved a file it replaces, so a release can't ship half-patched.

## Updates from BentoPDF

The [Upstream release](.github/workflows/upstream.yml) workflow runs every day:

1. It reads BentoPDF's latest release tag.
2. If the tag is newer than `BENTOPDF_VERSION`, it builds Quick PDF Tool on that tag.
3. If the build passes, it commits the new tag and deploys.
4. If the build fails, it opens an issue, and the site stays on the old version.

Only tagged releases go live, never upstream's `main`. To build a specific tag, run the workflow by hand with the `tag` input. To roll back, set `BENTOPDF_VERSION` to the old tag and push.

## Run locally

```bash
BASE_URL=/ scripts/build.sh
npx serve upstream/dist
```

For live editing, run `scripts/dev.sh` (a Vite dev server on http://127.0.0.1:5199/). It copies `overlay/` into `upstream/` once at start, so restart it after editing `overlay/`.

## Credits and license

All PDF processing is [BentoPDF](https://github.com/alam00000/bentopdf) by alam00000. Use the upstream project for the full toolkit, Docker images and commercial licensing.

Quick PDF Tool is AGPL-3.0, the same as BentoPDF. The hosted site links to this repo so its source stays available.
