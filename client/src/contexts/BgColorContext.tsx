/**
 * BgColorContext – Hintergrundfarbe der App
 * Optionen: weiß, warm, rosa, dunkelgrau, schwarz, schwarzweiss
 * Bei "dunkelgrau", "schwarz" und "schwarzweiss" wird der Dark Mode aktiviert.
 * "schwarzweiss" = Schwarz/Weiß-Theme (Stoic-Style) mit hellen Farben aber schwarzen Icons
 */

import { createContext, useContext, useState, useEffect, ReactNode } from "react";

export type BgColorKey = "weiss" | "warm" | "rosa" | "dunkelgrau" | "schwarz" | "schwarzweiss";

export interface BgColorDef {
  key: BgColorKey;
  label: string;
  hex: string;        // Hintergrundfarbe (rechte Seite)
  sidebarHex: string; // Sidebar-Hintergrundfarbe (linke Seite)
  swatch: string;
  isDark: boolean;
}

export const BG_COLORS: BgColorDef[] = [
  { key: "weiss",       label: "Weiß",        hex: "#ffffff", sidebarHex: "#ffffff",              swatch: "#ffffff",  isDark: false },
  { key: "warm",        label: "Warm",         hex: "#f0e7db", sidebarHex: "#f0e7db",              swatch: "#f0e7db",  isDark: false },
  { key: "rosa",        label: "Rosa",         hex: "#fce4ec", sidebarHex: "#fce4ec",              swatch: "#fce4ec",  isDark: false },
  { key: "dunkelgrau",  label: "Dunkelgrau",   hex: "#484848", sidebarHex: "rgba(50,50,50,0.96)", swatch: "#484848",  isDark: true  },
  { key: "schwarz",     label: "Schwarz",      hex: "#000000", sidebarHex: "rgba(28,28,30,0.96)", swatch: "#1c1c1e",  isDark: true  },
  { key: "schwarzweiss",label: "Schwarz/Weiß", hex: "#f5f5f3", sidebarHex: "#ffffff",              swatch: "#f5f5f3",  isDark: false },
];

const STORAGE_KEY = "bg_color_v1";
const DEFAULT_KEY: BgColorKey = "weiss";

interface BgColorContextValue {
  bgKey: BgColorKey;
  bgDef: BgColorDef;
  setBgKey: (key: BgColorKey) => void;
}

const BgColorContext = createContext<BgColorContextValue | null>(null);

export function BgColorProvider({ children, onDarkModeChange }: {
  children: ReactNode;
  onDarkModeChange?: (isDark: boolean) => void;
}) {
  const [bgKey, setBgKeyState] = useState<BgColorKey>(() => {
    const stored = localStorage.getItem(STORAGE_KEY) as BgColorKey | null;
    // Migration: alte Keys → neue Keys
    if (stored === ("stoic" as string)) return "schwarzweiss";
    if (stored === ("simpel" as string)) return "schwarzweiss";
    if (stored === ("grau" as string)) return "weiss";
    return stored && BG_COLORS.find(c => c.key === stored) ? stored : DEFAULT_KEY;
  });

  const bgDef = BG_COLORS.find(c => c.key === bgKey)!;

  useEffect(() => {
    // Inject CSS variables for background and sidebar
    document.documentElement.style.setProperty("--app-bg", bgDef.hex);
    document.documentElement.style.setProperty("--app-sidebar-bg", bgDef.sidebarHex);
    // Theme-Klassen setzen
    document.documentElement.classList.toggle("simpel-theme", bgDef.key === "schwarzweiss");
    document.documentElement.classList.toggle("dunkelgrau-theme", bgDef.key === "dunkelgrau");
    // Notify parent about dark mode requirement
    onDarkModeChange?.(bgDef.isDark);
  }, [bgDef, onDarkModeChange]);

  const setBgKey = (key: BgColorKey) => {
    localStorage.setItem(STORAGE_KEY, key);
    setBgKeyState(key);
  };

  return (
    <BgColorContext.Provider value={{ bgKey, bgDef, setBgKey }}>
      {children}
    </BgColorContext.Provider>
  );
}

export function useBgColor() {
  const ctx = useContext(BgColorContext);
  if (!ctx) throw new Error("useBgColor must be used within BgColorProvider");
  return ctx;
}
