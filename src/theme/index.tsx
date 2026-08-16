import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { StatusBar } from "expo-status-bar";
import { colors, accentShift } from "./tokens";

export type ThemeMode = "dark" | "light";

interface ThemeCtx {
  mode: ThemeMode;
  toggle: () => void;
  c: (typeof colors)["dark"];
  accent: string; // couleur d'accent interpolée selon l'heure
  isDark: boolean;
}

const ThemeContext = createContext<ThemeCtx | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>("dark");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem("legazy.theme")
      .then((v) => {
        if (v === "light" || v === "dark") setMode(v);
      })
      .finally(() => setReady(true));
  }, []);

  function toggle() {
    setMode((m) => {
      const next = m === "dark" ? "light" : "dark";
      AsyncStorage.setItem("legazy.theme", next).catch(() => {});
      return next;
    });
  }

  const value = useMemo<ThemeCtx>(() => {
    const palette = colors[mode];
    const hour = new Date().getHours();
    const t = accentShift(hour);
    // Interpolation indigo → corail (simple, en RGB)
    const a = 1 - t;
    const hex = (n: number) => Math.round(n).toString(16).padStart(2, "0");
    const accent = `#${hex(0x7c * a + 0xff * t)}${hex(0x6c * a + 0x6f * t)}${hex(0xf6 * a + 0x91 * t)}`;
    return { mode, toggle, c: palette, accent, isDark: mode === "dark" };
  }, [mode]);

  if (!ready) return null;

  return (
    <ThemeContext.Provider value={value}>
      <StatusBar style={mode === "dark" ? "light" : "dark"} />
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeCtx {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme doit être utilisé dans ThemeProvider");
  return ctx;
}
