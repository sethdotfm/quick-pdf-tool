// PROTOTYPE: replaces upstream's src/js/config/viewer-theme.ts (EmbedPDF viewer in the
// multi tool and editor). Patchbay dark values as hex: the viewer takes literals, not
// CSS variables. Dark only, to match the rest of the app.
import type { ThemeConfig } from "bentopdf-viewer";

const dark = {
  background: {
    app: "#080808",
    surface: "#0f0f0f",
    surfaceAlt: "#141414",
    elevated: "#141414",
    input: "#000000",
  },
  foreground: { onAccent: "#14131f" },
  border: { default: "#2c2c2c", subtle: "#1e1e1e", strong: "#6e6e6e" },
  accent: {
    primary: "#8b93ff",
    primaryHover: "#a3a9ff",
    primaryActive: "#a3a9ff",
    primaryLight: "#1d1f33",
    primaryForeground: "#14131f",
  },
  interactive: {
    hover: "#2c2c2c",
    active: "#1e1e1e",
    selected: "#1d1f33",
    focus: "#8b93ff",
    focusRing: "#3a44c4",
  },
  state: { info: "#8b93ff", infoLight: "#1d1f33" },
  scrollbar: { track: "#0f0f0f", thumb: "#2c2c2c", thumbHover: "#6e6e6e" },
};

export const viewerTheme = {
  preference: "dark",
  dark,
} as ThemeConfig;
