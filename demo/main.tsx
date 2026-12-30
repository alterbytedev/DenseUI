import { useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";
import "./demo.css";
import { DensityProvider } from "../registry/alterbyte/density";
import { ThemeProvider } from "../registry/alterbyte/theme";
import { Console } from "./console/console";
import { Login, Settings } from "./screens";

const onHash = (notify: () => void) => { window.addEventListener("hashchange", notify); return () => window.removeEventListener("hashchange", notify); };
function App() {
  const hash = useSyncExternalStore(onHash, () => location.hash);
  const screen = hash === "#login" ? <Login /> : hash === "#settings" ? <Settings /> : <Console />;
  return (
    <ThemeProvider>
      <DensityProvider defaultDensity="ultra" storageKey="ab-console-density">{screen}</DensityProvider>
    </ThemeProvider>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
