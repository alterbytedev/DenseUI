import { useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";
import "./demo.css";
import { Button } from "../registry/alterbyte/button";
import { DensityProvider } from "../registry/alterbyte/density";
import { DesktopOnly } from "../registry/alterbyte/desktop-only";
import { ThemeProvider, ThemeSwitch } from "../registry/alterbyte/theme";
import { Console } from "./console/console";
import { Login, Settings } from "./screens";
import { SiteMenu } from "./site-menu";

const onHash = (notify: () => void) => { window.addEventListener("hashchange", notify); return () => window.removeEventListener("hashchange", notify); };
/** The console is too dense for a phone, so small screens get a message and a way out. */
function WideConsole() {
  return (
    <DesktopOnly header={<><SiteMenu /><b>ALTERBYTE</b><span className="ab-header-end"><ThemeSwitch /></span></>}
      action={<Button onClick={() => { location.hash = "settings"; }}>Open the settings screen (works on phones)</Button>}>
      <Console />
    </DesktopOnly>
  );
}

function App() {
  const hash = useSyncExternalStore(onHash, () => location.hash);
  const screen = hash === "#login" ? <Login /> : hash === "#settings" ? <Settings /> : <WideConsole />;
  return (
    <ThemeProvider>
      <DensityProvider defaultDensity="ultra" storageKey="ab-console-density">{screen}</DensityProvider>
    </ThemeProvider>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
