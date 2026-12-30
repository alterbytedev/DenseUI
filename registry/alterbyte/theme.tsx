"use client";
import { createContext, useContext, type ReactNode } from "react";
import { pointerFocus } from "./cx";
import { useSaved } from "./saved";
import { useText } from "./locale";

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
  const { t } = useText();
  const { theme, setTheme } = useTheme();
  return (
    <label className="ab-pref">
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><circle cx="8" cy="8" r="3" /><path d="M8 1v2M8 13v2M1 8h2M13 8h2M3 3l1.5 1.5M11.5 11.5 13 13M13 3l-1.5 1.5M4.5 11.5 3 13" /></svg>
      <select {...pointerFocus} aria-label={t("Theme")} title={t("Theme")} value={theme} onChange={(e) => setTheme(e.target.value as Theme)}>
        <option value="light">{t("Light")}</option>
        <option value="dark">{t("Dark")}</option>
        <option value="system">{t("System")}</option>
      </select>
    </label>
  );
}
