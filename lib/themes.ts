/**
 * Color themes for the whole site.
 *
 * Each theme sets the same set of colors, so the pages look right in every
 * theme. The colors are copied from well known text editor themes.
 */

export type ThemeColors = {
  bg: string;
  surface: string;
  border: string;
  text: string;
  muted: string;
  faint: string;
  accent: string;
  accentText: string;
  correct: string;
  wrong: string;
  caret: string;
};

export type Theme = {
  id: string;
  name: string;
  dark: boolean;
  colors: ThemeColors;
};

/** The name of the localStorage key that keeps the chosen theme. */
export const THEME_STORAGE_KEY = "typereader-theme";

export const DEFAULT_THEME_ID = "default-light";

export const themes: Theme[] = [
  {
    id: "default-light",
    name: "Default Light",
    dark: false,
    colors: {
      bg: "#f9fafb",
      surface: "#ffffff",
      border: "#e5e7eb",
      text: "#111827",
      muted: "#6b7280",
      faint: "#9ca3af",
      accent: "#2563eb",
      accentText: "#ffffff",
      correct: "#16a34a",
      wrong: "#dc2626",
      caret: "#2563eb",
    },
  },
  {
    id: "default-dark",
    name: "Default Dark",
    dark: true,
    colors: {
      bg: "#0f1115",
      surface: "#171a21",
      border: "#2a2f3a",
      text: "#e5e7eb",
      muted: "#9aa3b2",
      faint: "#6b7280",
      accent: "#3b82f6",
      accentText: "#ffffff",
      correct: "#4ade80",
      wrong: "#f87171",
      caret: "#3b82f6",
    },
  },
  {
    id: "catppuccin-latte",
    name: "Catppuccin Latte",
    dark: false,
    colors: {
      bg: "#eff1f5",
      surface: "#ffffff",
      border: "#ccd0da",
      text: "#4c4f69",
      muted: "#6c6f85",
      faint: "#9ca0b0",
      accent: "#8839ef",
      accentText: "#ffffff",
      correct: "#40a02b",
      wrong: "#d20f39",
      caret: "#dc8a78",
    },
  },
  {
    id: "catppuccin-mocha",
    name: "Catppuccin Mocha",
    dark: true,
    colors: {
      bg: "#1e1e2e",
      surface: "#181825",
      border: "#313244",
      text: "#cdd6f4",
      muted: "#a6adc8",
      faint: "#6c7086",
      accent: "#cba6f7",
      accentText: "#1e1e2e",
      correct: "#a6e3a1",
      wrong: "#f38ba8",
      caret: "#f5e0dc",
    },
  },
  {
    id: "rose-pine",
    name: "Rosé Pine",
    dark: true,
    colors: {
      bg: "#191724",
      surface: "#1f1d2e",
      border: "#403d52",
      text: "#e0def4",
      muted: "#908caa",
      faint: "#6e6a86",
      accent: "#c4a7e7",
      accentText: "#191724",
      correct: "#9ccfd8",
      wrong: "#eb6f92",
      caret: "#ebbcba",
    },
  },
  {
    id: "rose-pine-moon",
    name: "Rosé Pine Moon",
    dark: true,
    colors: {
      bg: "#232136",
      surface: "#2a273f",
      border: "#44415a",
      text: "#e0def4",
      muted: "#908caa",
      faint: "#6e6a86",
      accent: "#c4a7e7",
      accentText: "#232136",
      correct: "#9ccfd8",
      wrong: "#eb6f92",
      caret: "#ea9a97",
    },
  },
  {
    id: "rose-pine-dawn",
    name: "Rosé Pine Dawn",
    dark: false,
    colors: {
      bg: "#faf4ed",
      surface: "#fffaf3",
      border: "#dfdad9",
      text: "#575279",
      muted: "#797593",
      faint: "#9893a5",
      accent: "#907aa9",
      accentText: "#fffaf3",
      correct: "#56949f",
      wrong: "#b4637a",
      caret: "#d7827e",
    },
  },
  {
    id: "nord",
    name: "Nord",
    dark: true,
    colors: {
      bg: "#2e3440",
      surface: "#3b4252",
      border: "#4c566a",
      text: "#eceff4",
      muted: "#a3abbd",
      faint: "#7b869c",
      accent: "#88c0d0",
      accentText: "#2e3440",
      correct: "#a3be8c",
      wrong: "#bf616a",
      caret: "#88c0d0",
    },
  },
  {
    id: "gruvbox-dark",
    name: "Gruvbox Dark",
    dark: true,
    colors: {
      bg: "#282828",
      surface: "#32302f",
      border: "#504945",
      text: "#ebdbb2",
      muted: "#a89984",
      faint: "#7c6f64",
      accent: "#fabd2f",
      accentText: "#282828",
      correct: "#b8bb26",
      wrong: "#fb4934",
      caret: "#fabd2f",
    },
  },
  {
    id: "tokyo-night",
    name: "Tokyo Night",
    dark: true,
    colors: {
      bg: "#1a1b26",
      surface: "#16161e",
      border: "#2f3549",
      text: "#c0caf5",
      muted: "#9aa5ce",
      faint: "#565f89",
      accent: "#7aa2f7",
      accentText: "#1a1b26",
      correct: "#9ece6a",
      wrong: "#f7768e",
      caret: "#c0caf5",
    },
  },
  {
    id: "one-dark",
    name: "One Dark",
    dark: true,
    colors: {
      bg: "#282c34",
      surface: "#21252b",
      border: "#3e4451",
      text: "#abb2bf",
      muted: "#7f848e",
      faint: "#5c6370",
      accent: "#61afef",
      accentText: "#282c34",
      correct: "#98c379",
      wrong: "#e06c75",
      caret: "#528bff",
    },
  },
  {
    id: "github-light",
    name: "GitHub Light",
    dark: false,
    colors: {
      bg: "#ffffff",
      surface: "#f6f8fa",
      border: "#d0d7de",
      text: "#1f2328",
      muted: "#59636e",
      faint: "#8c959f",
      accent: "#0969da",
      accentText: "#ffffff",
      correct: "#1a7f37",
      wrong: "#cf222e",
      caret: "#0969da",
    },
  },
  {
    id: "github-dark",
    name: "GitHub Dark",
    dark: true,
    colors: {
      bg: "#0d1117",
      surface: "#161b22",
      border: "#30363d",
      text: "#e6edf3",
      muted: "#8b949e",
      faint: "#6e7681",
      accent: "#2f81f7",
      accentText: "#ffffff",
      correct: "#3fb950",
      wrong: "#f85149",
      caret: "#2f81f7",
    },
  },
  {
    id: "solarized-light",
    name: "Solarized Light",
    dark: false,
    colors: {
      bg: "#fdf6e3",
      surface: "#fffbf0",
      border: "#e0d8c3",
      text: "#586e75",
      muted: "#657b83",
      faint: "#93a1a1",
      accent: "#268bd2",
      accentText: "#fdf6e3",
      correct: "#859900",
      wrong: "#dc322f",
      caret: "#268bd2",
    },
  },
];

/** Find a theme by its id. Unknown ids give the default theme. */
export function getTheme(id: string | null | undefined): Theme {
  return (
    themes.find((theme) => theme.id === id) ??
    themes.find((theme) => theme.id === DEFAULT_THEME_ID) ??
    themes[0]
  );
}

/** The CSS variables for one theme. */
export function themeVars(theme: Theme): Record<string, string> {
  return {
    "--tr-bg": theme.colors.bg,
    "--tr-surface": theme.colors.surface,
    "--tr-border": theme.colors.border,
    "--tr-text": theme.colors.text,
    "--tr-muted": theme.colors.muted,
    "--tr-faint": theme.colors.faint,
    "--tr-accent": theme.colors.accent,
    "--tr-accent-text": theme.colors.accentText,
    "--tr-correct": theme.colors.correct,
    "--tr-wrong": theme.colors.wrong,
    "--tr-caret": theme.colors.caret,
  };
}

/** All themes as CSS variables, keyed by theme id. It goes into the page. */
export function allThemeVars(): Record<string, Record<string, string>> {
  return Object.fromEntries(themes.map((theme) => [theme.id, themeVars(theme)]));
}
