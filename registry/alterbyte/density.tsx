"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Density = "ultra" | "compact" | "comfortable";
export const DENSITIES: Density[] = ["ultra", "compact", "comfortable"];

const Ctx = createContext<{ density: Density; setDensity: (d: Density) => void } | null>(null);

export function DensityProvider({ children, defaultDensity = "compact", storageKey = "ab-density" }: { children: ReactNode; defaultDensity?: Density; storageKey?: string }) {
  const [density, set] = useState<Density>(defaultDensity);
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey) as Density | null;
      if (saved && DENSITIES.includes(saved)) set(saved);
    } catch {}
  }, [storageKey]);
  const setDensity = (d: Density) => {
    set(d);
    try { localStorage.setItem(storageKey, d); } catch {}
  };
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
