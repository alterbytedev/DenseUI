import { useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";
import "./demo.css";
import { AppBrand } from "../registry/alterbyte/app-shell";
import { Button } from "../registry/alterbyte/button";
import { DensityProvider } from "../registry/alterbyte/density";
import { DesktopOnly } from "../registry/alterbyte/desktop-only";
import { ThemeProvider, ThemeSwitch } from "../registry/alterbyte/theme";
import { Dashboard2 } from "./desk";
import { Dashboard3 } from "./sales";
import { Console } from "./console/console";
import { Wordmark } from "./logo";
import { Login, Settings } from "./screens";
import { SiteMenu } from "./site-menu";
import { SampleForm, SampleList } from "./work";

const onHash = (notify: () => void) => { window.addEventListener("hashchange", notify); return () => window.removeEventListener("hashchange", notify); };
/** The console is too dense for a phone, so small screens get a message and a way out. */
function WideConsole() {
  return (
    <DesktopOnly header={<><SiteMenu /><AppBrand name="ALTERBYTE" logo={<Wordmark />} /><span className="ab-header-end"><ThemeSwitch /></span></>}
      action={<Button onClick={() => { location.hash = "settings"; }}>Open the settings screen (works on phones)</Button>}>
      <Console />
    </DesktopOnly>
  );
}

function App() {
  const hash = useSyncExternalStore(onHash, () => location.hash);
  const screens: Record<string, () => ReturnType<typeof Login>> = { "#login": Login, "#settings": Settings, "#list": SampleList, "#form": SampleForm, "#dashboard-2": Dashboard2, "#dashboard-3": Dashboard3 };
  // What follows a slash is a view inside the screen.
  const name = hash.split("/")[0]!;
  const Screen = screens[name] ?? WideConsole;
  return (
    <ThemeProvider>
      <DensityProvider defaultDensity="ultra" storageKey="ab-console-density"><Screen key={name} /></DensityProvider>
    </ThemeProvider>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
