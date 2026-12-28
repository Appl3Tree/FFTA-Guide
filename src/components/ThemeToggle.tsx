import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

export type ThemeMode = "light" | "dark";

export const THEME_STORAGE_KEY = "fftaProgress.theme";
const THEME_EVENT_NAME = "ffta-theme-change";

function readStoredTheme(): ThemeMode | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (raw === "light" || raw === "dark") return raw;
  } catch {
    // Ignore storage access failures in restricted environments.
  }
  return null;
}

function readSystemTheme(): ThemeMode {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return "light";
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function applyThemeToDocument(theme: ThemeMode): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
  root.dataset.theme = theme;
}

// eslint-disable-next-line react-refresh/only-export-components
export function initTheme(): ThemeMode {
  const initial = readStoredTheme() ?? readSystemTheme();
  applyThemeToDocument(initial);
  return initial;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTheme() {
  const [theme, setThemeState] = useState<ThemeMode>(() => readStoredTheme() ?? readSystemTheme());

  useLayoutEffect(() => {
    applyThemeToDocument(theme);
  }, [theme]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleCustomEvent = (event: Event) => {
      const custom = event as CustomEvent<ThemeMode>;
      if (custom.detail === "light" || custom.detail === "dark") {
        setThemeState(custom.detail);
      }
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key !== THEME_STORAGE_KEY) return;
      if (event.newValue === "light" || event.newValue === "dark") {
        setThemeState(event.newValue);
      } else {
        setThemeState(readSystemTheme());
      }
    };

    const mediaQuery =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-color-scheme: dark)")
        : null;

    const handleMediaChange = (event: MediaQueryListEvent) => {
      if (readStoredTheme() === null) {
        setThemeState(event.matches ? "dark" : "light");
      }
    };

    window.addEventListener(THEME_EVENT_NAME, handleCustomEvent);
    window.addEventListener("storage", handleStorage);
    mediaQuery?.addEventListener("change", handleMediaChange);

    return () => {
      window.removeEventListener(THEME_EVENT_NAME, handleCustomEvent);
      window.removeEventListener("storage", handleStorage);
      mediaQuery?.removeEventListener("change", handleMediaChange);
    };
  }, []);

  const setTheme = useCallback((next: ThemeMode) => {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Ignore storage write errors (e.g. private browsing quota).
    }
    applyThemeToDocument(next);
    setThemeState(next);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent<ThemeMode>(THEME_EVENT_NAME, { detail: next }));
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === "dark" ? "light" : "dark");
  }, [setTheme, theme]);

  return {
    theme,
    isDark: theme === "dark",
    setTheme,
    toggleTheme,
  };
}

export type ThemeToggleProps = {
  className?: string;
  showLabel?: boolean;
  theme?: ThemeMode;
  onToggle?: () => void;
};

export function ThemeToggle({
  className = "",
  showLabel = true,
  theme: controlledTheme,
  onToggle: controlledOnToggle,
}: ThemeToggleProps) {
  const internal = useTheme();
  const activeTheme = controlledTheme ?? internal.theme;
  const handleToggle = controlledOnToggle ?? internal.toggleTheme;
  const isDark = activeTheme === "dark";
  const nextLabel = isDark ? "Switch to light mode" : "Switch to dark mode";

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={nextLabel}
      title={nextLabel}
      className={[
        "inline-flex min-h-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3 py-1.5 text-sm font-medium text-white backdrop-blur-sm transition-colors hover:bg-white/20",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {isDark ? (
        <Sun className="h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
      ) : (
        <Moon className="h-4 w-4 shrink-0 text-amber-200" aria-hidden="true" />
      )}
      {showLabel && (
        <span className="whitespace-nowrap">{isDark ? "Light mode" : "Dark mode"}</span>
      )}
    </button>
  );
}
