"use client";
import { createContext, useCallback, useContext, useRef, type ReactNode } from "react";
import { pointerFocus } from "./cx";
import { useSaved } from "./saved";
import { useText } from "./locale";

export type Density = "ultra" | "compact" | "comfortable";
export const DENSITIES: Density[] = ["ultra", "compact", "comfortable"];

/** Density where an element sits. Popups render outside that place, so they need to be told. */
export const densityOf = (el: Element) => el.closest("[data-density]")?.getAttribute("data-density") ?? undefined;

/**
 * For popups: put `marker` where the popup belongs and `adopt` as the popup's ref, so it takes that
 * density and theme. Destructure the result: `place.marker` trips the react-hooks/refs lint rule.
 */
export function usePlace() {
  const at = useRef<HTMLSpanElement>(null);
  const adopt = useCallback((popup: HTMLElement | null) => {
    for (const name of ["data-density", "data-theme", "dir"]) {
      const value = at.current?.closest(`[${name}]`)?.getAttribute(name);
      if (popup && value) popup.setAttribute(name, value);
    }
  }, []);
  return { marker: <span ref={at} hidden />, adopt };
}

const Ctx = createContext<{ density: Density; setDensity: (d: Density) => void } | null>(null);

export function DensityProvider({ children, defaultDensity = "ultra", storageKey = "ab-density" }: { children: ReactNode; defaultDensity?: Density; storageKey?: string }) {
  const [density, setDensity] = useSaved(storageKey, DENSITIES, defaultDensity);
  return (
    <Ctx.Provider value={{ density, setDensity }}>
      <div data-density={density} style={{ display: "contents" }}>{children}</div>
    </Ctx.Provider>
  );
}

export function useDensity() {
  const value = useContext(Ctx);
  if (!value) throw new Error("useDensity must be used inside <DensityProvider>");
  return value;
}

export function DensitySwitch() {
  const { t } = useText();
  const { density, setDensity } = useDensity();
  return (
    <label className="ab-pref">
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="M2 3h12M2 6.3h12M2 9.6h12M2 13h12" /></svg>
      <select {...pointerFocus} aria-label={t("Density")} title={t("Density")} value={density} onChange={(e) => setDensity(e.target.value as Density)}>
        <option value="ultra">{t("Ultra")}</option>
        <option value="compact">{t("Compact")}</option>
        <option value="comfortable">{t("Comfortable")}</option>
      </select>
    </label>
  );
}
