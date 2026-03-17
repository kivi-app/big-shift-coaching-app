/**
 * ThemeColorContext – Globale Akzentfarbe für die gesamte App
 * Design: Apple iOS 18 "Frosted Light/Dark"
 *
 * 8 Farbpaletten: Blau, Grau, Grün, Orange, Rosa, Rot, Violett, Weinrot
 * Jede Palette hat Light- und Dark-Varianten.
 * Die gewählte Farbe wird als CSS-Variable --accent-color in :root injiziert
 * und von allen Komponenten über var(--accent-color) verwendet.
 */

import { createContext, useContext, useState, useEffect, ReactNode } from "react";

export type AccentColorKey =
  | "blau"
  | "grau"
  | "gruen"
  | "orange"
  | "rosa"
  | "rot"
  | "violett"
  | "weinrot";

export interface AccentColorDef {
  key: AccentColorKey;
  label: string;
  light: string;       // Primary color in light mode
  dark: string;        // Primary color in dark mode
  lightBg: string;     // Subtle background tint (light)
  darkBg: string;      // Subtle background tint (dark)
  lightHover: string;  // Hover tint (light)
  darkHover: string;   // Hover tint (dark)
  hex: string;         // Display swatch color
}

export const ACCENT_COLORS: AccentColorDef[] = [
  {
    key: "blau",
    label: "Blau",
    light: "#0071C5",
    dark: "#0A84FF",
    lightBg: "rgba(0, 113, 197, 0.10)",
    darkBg: "rgba(10, 132, 255, 0.16)",
    lightHover: "rgba(0, 113, 197, 0.08)",
    darkHover: "rgba(10, 132, 255, 0.12)",
    hex: "#0071C5",
  },
  {
    key: "grau",
    label: "Grau",
    light: "#6D6D72",
    dark: "#8E8E93",
    lightBg: "rgba(109, 109, 114, 0.10)",
    darkBg: "rgba(142, 142, 147, 0.16)",
    lightHover: "rgba(109, 109, 114, 0.08)",
    darkHover: "rgba(142, 142, 147, 0.12)",
    hex: "#8E8E93",
  },
  {
    key: "gruen",
    label: "Grün",
    light: "#5C8A5C",
    dark: "#30D158",
    lightBg: "rgba(92, 138, 92, 0.10)",
    darkBg: "rgba(48, 209, 88, 0.16)",
    lightHover: "rgba(92, 138, 92, 0.08)",
    darkHover: "rgba(48, 209, 88, 0.12)",
    hex: "#7DAA7D",
  },
  {
    key: "orange",
    label: "Orange",
    light: "#E8620A",
    dark: "#FF9F0A",
    lightBg: "rgba(232, 98, 10, 0.10)",
    darkBg: "rgba(255, 159, 10, 0.16)",
    lightHover: "rgba(232, 98, 10, 0.08)",
    darkHover: "rgba(255, 159, 10, 0.12)",
    hex: "#FF7A00",
  },
  {
    key: "rosa",
    label: "Rosa",
    light: "#D4608A",
    dark: "#FF6B9D",
    lightBg: "rgba(212, 96, 138, 0.10)",
    darkBg: "rgba(255, 107, 157, 0.16)",
    lightHover: "rgba(212, 96, 138, 0.08)",
    darkHover: "rgba(255, 107, 157, 0.12)",
    hex: "#F4A0C0",
  },
  {
    key: "rot",
    label: "Rot",
    light: "#E0185A",
    dark: "#FF375F",
    lightBg: "rgba(224, 24, 90, 0.10)",
    darkBg: "rgba(255, 55, 95, 0.16)",
    lightHover: "rgba(224, 24, 90, 0.08)",
    darkHover: "rgba(255, 55, 95, 0.12)",
    hex: "#FF2D55",
  },
  {
    key: "violett",
    label: "Violett",
    light: "#9B30D0",
    dark: "#BF5AF2",
    lightBg: "rgba(155, 48, 208, 0.10)",
    darkBg: "rgba(191, 90, 242, 0.16)",
    lightHover: "rgba(155, 48, 208, 0.08)",
    darkHover: "rgba(191, 90, 242, 0.12)",
    hex: "#BF5AF2",
  },
  {
    key: "weinrot",
    label: "Weinrot",
    light: "#8B1A1A",
    dark: "#C0392B",
    lightBg: "rgba(139, 26, 26, 0.10)",
    darkBg: "rgba(192, 57, 43, 0.16)",
    lightHover: "rgba(139, 26, 26, 0.08)",
    darkHover: "rgba(192, 57, 43, 0.12)",
    hex: "#8B1A1A",
  },
];

const STORAGE_KEY = "accent_color_v1";
const DEFAULT_KEY: AccentColorKey = "blau";

interface ThemeColorContextValue {
  accentKey: AccentColorKey;
  accent: AccentColorDef;
  setAccentKey: (key: AccentColorKey) => void;
}

const ThemeColorContext = createContext<ThemeColorContextValue | null>(null);

function injectCSSVariables(def: AccentColorDef, isDark: boolean) {
  const root = document.documentElement;
  root.style.setProperty("--accent-color", isDark ? def.dark : def.light);
  root.style.setProperty("--accent-color-bg", isDark ? def.darkBg : def.lightBg);
  root.style.setProperty("--accent-color-hover", isDark ? def.darkHover : def.lightHover);
  root.style.setProperty("--accent-color-hex", def.hex);
  // Also update shadcn primary token so all shadcn components pick it up
  // We convert hex to oklch approximation via a lookup
  const oklchMap: Record<AccentColorKey, { light: string; dark: string }> = {
    blau:    { light: "oklch(0.48 0.22 250)", dark: "oklch(0.58 0.22 250)" },
    grau:    { light: "oklch(0.50 0.01 250)", dark: "oklch(0.62 0.01 250)" },
    gruen:   { light: "oklch(0.52 0.12 145)", dark: "oklch(0.72 0.20 145)" },
    orange:  { light: "oklch(0.60 0.20 55)",  dark: "oklch(0.75 0.18 60)"  },
    rosa:    { light: "oklch(0.60 0.18 0)",   dark: "oklch(0.72 0.18 355)" },
    rot:     { light: "oklch(0.52 0.25 15)",  dark: "oklch(0.62 0.25 15)"  },
    violett: { light: "oklch(0.50 0.28 300)", dark: "oklch(0.65 0.28 300)" },
    weinrot: { light: "oklch(0.38 0.18 20)",  dark: "oklch(0.48 0.18 20)"  },
  };
  const oklch = oklchMap[def.key];
  root.style.setProperty("--primary", isDark ? oklch.dark : oklch.light);
  root.style.setProperty("--ring", isDark ? oklch.dark : oklch.light);
  root.style.setProperty("--sidebar-primary", isDark ? oklch.dark : oklch.light);
}

export function ThemeColorProvider({ children }: { children: ReactNode }) {
  const [accentKey, setAccentKeyState] = useState<AccentColorKey>(() => {
    const stored = localStorage.getItem(STORAGE_KEY) as AccentColorKey | null;
    return stored && ACCENT_COLORS.find(c => c.key === stored) ? stored : DEFAULT_KEY;
  });

  const accent = ACCENT_COLORS.find(c => c.key === accentKey)!;

  // Inject CSS variables whenever accent or dark mode changes
  useEffect(() => {
    const apply = () => {
      const isDark = document.documentElement.classList.contains("dark");
      injectCSSVariables(accent, isDark);
    };
    apply();
    // Watch for dark mode class changes
    const observer = new MutationObserver(apply);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, [accent]);

  const setAccentKey = (key: AccentColorKey) => {
    localStorage.setItem(STORAGE_KEY, key);
    setAccentKeyState(key);
  };

  return (
    <ThemeColorContext.Provider value={{ accentKey, accent, setAccentKey }}>
      {children}
    </ThemeColorContext.Provider>
  );
}

export function useThemeColor() {
  const ctx = useContext(ThemeColorContext);
  if (!ctx) throw new Error("useThemeColor must be used within ThemeColorProvider");
  return ctx;
}
