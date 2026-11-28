// PROTOTYPE: maps upstream's hard-coded Tailwind palette colours to patchbay tokens in CSS
// text (upstream .css files and pages' <style> blocks). JS-drawn colours are left alone,
// since var() means nothing on a canvas. #fff and #000 are ambiguous, so they stay.
const v = (name) => `var(--pb-${name})`;
const mix = (name, a) =>
  `color-mix(in srgb, var(--pb-${name}) ${Math.round(a * 100)}%, transparent)`;

const HEX = {
  // Upstream's dark greys and Tailwind gray/slate.
  222222: v("surface-base"),
  "2a2a2a": v("surface-raised"),
  383838: v("surface-control"),
  444444: v("surface-hover"),
  111827: v("surface-base"),
  "1f2937": v("surface-raised"),
  374151: v("surface-control"),
  "4b5563": v("surface-hover"),
  "0f172a": v("surface-base"),
  "1e293b": v("surface-raised"),
  334155: v("surface-control"),
  475569: v("surface-hover"),
  "6b7280": v("text-muted"),
  "9ca3af": v("text-muted"),
  "64748b": v("text-muted"),
  "94a3b8": v("text-muted"),
  b4b4b0: v("text-muted"),
  d1d5db: v("text"),
  e5e7eb: v("text"),
  cbd5e1: v("text"),
  e2e8f0: v("text"),
  f3f4f6: v("text-strong"),
  f9fafb: v("text-strong"),
  // Indigo/violet: the one accent.
  "6366f1": v("accent"),
  "4f46e5": v("accent"),
  "4338ca": v("accent"),
  "818cf8": v("accent-hover"),
  a5b4fc: v("accent-hover"),
  c7d2fe: v("accent-hover"),
  c4b5fd: v("accent-hover"),
  a78bfa: v("accent-hover"),
  "8b5cf6": v("accent"),
  // Status hues.
  ef4444: v("status-error"),
  dc2626: v("status-error"),
  b91c1c: v("status-error"),
  f87171: v("status-error"),
  fca5a5: v("status-error"),
  "22c55e": v("status-ok"),
  "16a34a": v("status-ok"),
  "4ade80": v("status-ok"),
  "86efac": v("status-ok"),
  f59e0b: v("status-warn"),
  eab308: v("status-warn"),
  fbbf24: v("status-warn"),
  fcd34d: v("status-warn"),
  f2b84b: v("status-warn"),
  "3b82f6": v("status-info"),
  "2563eb": v("status-info"),
  "1d4ed8": v("status-info"),
  "60a5fa": v("status-info"),
  "93c5fd": v("status-info"),
  "2b7fff": v("status-info"),
};

// Same palette written as rgb()/rgba(), keyed "r,g,b".
const RGB = {
  "17,24,39": "surface-base",
  "31,41,55": "surface-raised",
  "55,65,81": "surface-control",
  "75,85,99": "surface-hover",
  "51,65,85": "surface-control",
  "107,114,128": "text-muted",
  "156,163,175": "text-muted",
  "229,231,235": "text",
  "249,250,251": "text-strong",
  "79,70,229": "accent",
  "99,102,241": "accent",
  "129,140,248": "accent-hover",
  "96,165,250": "status-info",
  "29,78,216": "status-info",
  "59,130,246": "status-info",
  "239,68,68": "status-error",
  "220,38,38": "status-error",
  "185,28,28": "status-error",
  "248,113,113": "status-error",
  "252,165,165": "status-error",
  "134,239,172": "status-ok",
  "251,191,36": "status-warn",
  "245,158,11": "status-warn",
  "34,197,94": "status-ok",
  "15,23,42": "surface-base",
  "30,41,59": "surface-raised",
  "168,85,247": "accent",
  "139,92,246": "accent",
  "243,244,246": "text-strong",
  "209,213,219": "text",
};

// Light neutrals are text colours on a dark page, but fills or rules when they sit in a
// background or border declaration (upstream's light-themed panels and headers).
const LIGHT = new Set(["text", "text-strong"]);
const FILL_PROPS = /^(background|background-color|fill)$/;
const EDGE_PROPS = /^(border|border-[a-z-]+|outline|outline-color|stroke)$/;

export function recolor(css) {
  return css.replace(/([a-z-]+)(\s*:\s*)([^;{}]+)/g, (m, prop, sep, value) => {
    const out = recolorValue(value);
    if (FILL_PROPS.test(prop))
      return prop + sep + swapLight(out, "surface-control");
    if (EDGE_PROPS.test(prop)) return prop + sep + swapLight(out, "edge-soft");
    return prop + sep + out;
  });
}

function swapLight(value, to) {
  return value.replace(/var\(--pb-(text|text-strong)\)/g, (m, name) =>
    LIGHT.has(name) ? v(to) : m,
  );
}

function recolorValue(css) {
  return css
    .replace(/#([0-9a-fA-F]{6})\b/g, (m, h) => HEX[h.toLowerCase()] ?? m)
    .replace(
      /rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)\s*(?:[,/]\s*([\d.]+%?)\s*)?\)/g,
      (m, r, g, b, a) => {
        const name = RGB[`${r},${g},${b}`];
        if (!name) return m;
        if (a === undefined) return v(name);
        const alpha = a.endsWith("%") ? parseFloat(a) / 100 : parseFloat(a);
        return mix(name, alpha);
      },
    );
}

// Patchbay has no radius: drops fixed radii, keeps circles (50%, 9999px) for dots and swatches.
export function squareCorners(css) {
  return css.replace(
    /border-radius:\s*(?![^;"]*(?:50%|9999px|999px|100%))[^;"}]+/g,
    "border-radius: 0",
  );
}

// Canvas fill/stroke literals (var() means nothing there): Tailwind greys to patchbay dark hex.
const CANVAS = {
  "#1f2937": "#0f0f0f",
  "#1a2e1a": "#141414",
  "#374151": "#1e1e1e",
  "#4b5563": "#2c2c2c",
  "#6b7280": "#6e6e6e",
  "#9ca3af": "#a0a0a0",
};
export function recolorCanvas(js) {
  return js.replace(/#[0-9a-fA-F]{6}\b/g, (m) => CANVAS[m.toLowerCase()] ?? m);
}
