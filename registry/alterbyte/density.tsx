"use client";
import { createContext, useCallback, useContext, useSyncExternalStore, type ReactNode } from "react";

export type Density = "ultra" | "compact" | "comfortable";
export const DENSITIES: Density[] = ["ultra", "compact", "comfortable"];

/** Density where an element sits. Popups render outside that place, so they need to be told. */
export const densityOf = (el: Element) => el.closest("[data-density]")?.getAttribute("data-density") ?? undefined;

const Ctx = createContext<{ density: Density; setDensity: (d: Density) => void } | null>(null);

// The saved density lives in localStorage. When storage is blocked it lives here, until reload.
const memory = new Map<string, Density>();
const listeners = new Set<() => void>();

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("storage", onChange); // changes made in other tabs
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

function read(key: string): Density | null {
  const kept = memory.get(key);
  if (kept) return kept;
  try {
    const saved = localStorage.getItem(key) as Density | null;
    return saved && DENSITIES.includes(saved) ? saved : null;
  } catch {
    return null;
  }
}

function write(key: string, density: Density) {
  try {
    localStorage.setItem(key, density);
    memory.delete(key);
  } catch {
    memory.set(key, density);
  }
  listeners.forEach((notify) => notify());
}

export function DensityProvider({ children, defaultDensity = "compact", storageKey = "ab-density" }: { children: ReactNode; defaultDensity?: Density; storageKey?: string }) {
  const density = useSyncExternalStore(subscribe, () => read(storageKey) ?? defaultDensity, () => defaultDensity);
  const setDensity = useCallback((d: Density) => write(storageKey, d), [storageKey]);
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
