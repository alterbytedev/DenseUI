"use client";
import { createContext, useCallback, useContext, useRef, type ReactNode } from "react";
import { useSaved } from "./saved";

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
    for (const name of ["data-density", "data-theme"]) {
      const value = at.current?.closest(`[${name}]`)?.getAttribute(name);
      if (popup && value) popup.setAttribute(name, value);
    }
  }, []);
  return { marker: <span ref={at} hidden />, adopt };
}

const Ctx = createContext<{ density: Density; setDensity: (d: Density) => void } | null>(null);

export function DensityProvider({ children, defaultDensity = "compact", storageKey = "ab-density" }: { children: ReactNode; defaultDensity?: Density; storageKey?: string }) {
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
  const { density, setDensity } = useDensity();
  return (
    <select className="ab-input" style={{ width: "auto" }} aria-label="Density" value={density} onChange={(e) => setDensity(e.target.value as Density)}>
      <option value="ultra">Density: Ultra</option>
      <option value="compact">Density: Compact</option>
      <option value="comfortable">Density: Comfortable</option>
    </select>
  );
}
