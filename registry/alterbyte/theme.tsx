"use client";
import { createContext, useContext, type ReactNode } from "react";
import { useSaved } from "./saved";

/** "system" follows the operating system, through CSS, so it is right on the first paint. */
export type Theme = "light" | "dark" | "system";
export const THEMES: Theme[] = ["light", "dark", "system"];

const Ctx = createContext<{ theme: Theme; setTheme: (t: Theme) => void } | null>(null);

export function ThemeProvider({ children, defaultTheme = "light", storageKey = "ab-theme" }: { children: ReactNode; defaultTheme?: Theme; storageKey?: string }) {
  const [theme, setTheme] = useSaved(storageKey, THEMES, defaultTheme);
  return (
    <Ctx.Provider value={{ theme, setTheme }}>
      <div data-theme={theme} style={{ display: "contents" }}>{children}</div>
    </Ctx.Provider>
  );
}

export function useTheme() {
  const value = useContext(Ctx);
  if (!value) throw new Error("useTheme must be used inside <ThemeProvider>");
  return value;
}

export function ThemeSwitch() {
  const { theme, setTheme } = useTheme();
  return (
    <select className="ab-input" style={{ width: "auto" }} aria-label="Theme" value={theme} onChange={(e) => setTheme(e.target.value as Theme)}>
      <option value="light">Theme: Light</option>
      <option value="dark">Theme: Dark</option>
      <option value="system">Theme: System</option>
    </select>
  );
}
