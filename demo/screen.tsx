import type { ReactNode } from "react";
import { AppBrand, AppHeader, AppShell, StatusBar } from "../registry/alterbyte/app-shell";
import { DensityProvider, DensitySwitch, type Density } from "../registry/alterbyte/density";
import { ThemeSwitch } from "../registry/alterbyte/theme";
import { Toaster } from "../registry/alterbyte/toast";
import { SiteMenu } from "./site-menu";

/** The frame of a sample screen that works with data. */
export function Screen({ title, sample, density, header, children }: { title: string; sample: string; density?: Density; header?: ReactNode; children: ReactNode }) {
  return (
    <DensityProvider storageKey={`ab-sample-${sample}`} defaultDensity={density}>
      <AppShell>
        <AppHeader><SiteMenu /><AppBrand name="ALTERBYTE" title={title} /><span className="ab-header-end">{header}<ThemeSwitch /><DensitySwitch /></span></AppHeader>
        {children}
        <StatusBar><span>Sample screen, made-up data</span><span>v{__VERSION__}</span></StatusBar>
        <Toaster />
      </AppShell>
    </DensityProvider>
  );
}
