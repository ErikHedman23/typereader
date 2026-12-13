"use client";

import { useEffect, useSyncExternalStore } from "react";
import {
  DEFAULT_THEME_ID,
  THEME_STORAGE_KEY,
  getTheme,
  themeVars,
  themes,
} from "@/lib/themes";

// The chosen theme lives in localStorage. This event tells the picker about
// a change, so the selected card follows at once.
const THEME_EVENT = "typereader-theme-change";

function subscribe(onChange: () => void) {
  window.addEventListener(THEME_EVENT, onChange);
  return () => window.removeEventListener(THEME_EVENT, onChange);
}

function getSnapshot() {
  return getTheme(localStorage.getItem(THEME_STORAGE_KEY)).id;
}

function getServerSnapshot() {
  return DEFAULT_THEME_ID;
}

/**
 * Pick a color theme. The choice changes the CSS variables on <html> at once
 * and stays in this browser.
 */
export default function ThemePicker() {
  const selected = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  // Put the chosen theme on <html>, so every page follows it.
  useEffect(() => {
    const theme = getTheme(selected);
    const root = document.documentElement;

    Object.entries(themeVars(theme)).forEach(([name, value]) => {
      root.style.setProperty(name, value);
    });
    root.dataset.theme = theme.id;
    root.style.colorScheme = theme.dark ? "dark" : "light";
  }, [selected]);

  function choose(id: string) {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, id);
    } catch {
      // Private mode may block storage. The theme still applies now.
    }

    window.dispatchEvent(new Event(THEME_EVENT));
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {themes.map((theme) => {
        const isSelected = theme.id === selected;

        return (
          <button
            key={theme.id}
            type="button"
            onClick={() => choose(theme.id)}
            aria-pressed={isSelected}
            className={`rounded-lg border p-3 text-left transition ${
              isSelected
                ? "border-accent ring-2 ring-accent"
                : "border-line hover:border-accent"
            }`}
            style={{
              backgroundColor: theme.colors.surface,
              color: theme.colors.text,
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold">{theme.name}</span>
              {isSelected && (
                <span
                  className="text-xs font-medium"
                  style={{ color: theme.colors.accent }}
                >
                  Selected
                </span>
              )}
            </div>

            <div className="mt-2 flex items-center gap-1.5">
              {[
                theme.colors.accent,
                theme.colors.correct,
                theme.colors.wrong,
                theme.colors.faint,
              ].map((color) => (
                <span
                  key={color}
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>

            <p className="mt-2 text-xs" style={{ color: theme.colors.muted }}>
              The quick brown fox
            </p>
          </button>
        );
      })}
    </div>
  );
}
