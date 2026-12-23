import { useState, useEffect, useCallback } from "react";
import { ColorTheme } from "@/src/types";

const THEME_STORAGE_KEY = "fittgenz_color_theme";

export function getStoredTheme(): ColorTheme {
  if (typeof window === "undefined") return "tactical";
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === "kinetic" || stored === "tactical") {
      return stored;
    }
  } catch {
    // ignore storage access errors in restricted iframes
  }
  return "tactical";
}

export function applyThemeToDOM(theme: ColorTheme) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.setAttribute("data-theme", theme);
  if (theme === "kinetic") {
    root.classList.add("theme-kinetic");
    root.classList.remove("theme-tactical");
    document.body.classList.add("theme-kinetic");
    document.body.classList.remove("theme-tactical");
  } else {
    root.classList.add("theme-tactical");
    root.classList.remove("theme-kinetic");
    document.body.classList.add("theme-tactical");
    document.body.classList.remove("theme-kinetic");
  }
}

export function useTheme() {
  const [theme, setThemeState] = useState<ColorTheme>(() => {
    const initial = getStoredTheme();
    applyThemeToDOM(initial);
    return initial;
  });

  const setTheme = useCallback((newTheme: ColorTheme) => {
    setThemeState(newTheme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, newTheme);
    } catch {
      // ignore storage access errors
    }
    applyThemeToDOM(newTheme);
    window.dispatchEvent(new CustomEvent("fittgenz-theme-change", { detail: newTheme }));
  }, []);

  const toggleTheme = useCallback(() => {
    const nextTheme: ColorTheme = theme === "tactical" ? "kinetic" : "tactical";
    setTheme(nextTheme);
  }, [theme, setTheme]);

  useEffect(() => {
    const handleThemeChange = (e: CustomEvent<ColorTheme>) => {
      if (e.detail && (e.detail === "tactical" || e.detail === "kinetic")) {
        setThemeState(e.detail);
        applyThemeToDOM(e.detail);
      }
    };

    const handleStorage = (e: StorageEvent) => {
      if (e.key === THEME_STORAGE_KEY && e.newValue) {
        const val = e.newValue as ColorTheme;
        if (val === "tactical" || val === "kinetic") {
          setThemeState(val);
          applyThemeToDOM(val);
        }
      }
    };

    window.addEventListener("fittgenz-theme-change", handleThemeChange as EventListener);
    window.addEventListener("storage", handleStorage);

    // Initial check
    applyThemeToDOM(theme);

    return () => {
      window.removeEventListener("fittgenz-theme-change", handleThemeChange as EventListener);
      window.removeEventListener("storage", handleStorage);
    };
  }, [theme]);

  return {
    theme,
    setTheme,
    toggleTheme,
    isKinetic: theme === "kinetic",
  };
}
