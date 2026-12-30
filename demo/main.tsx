import { useState, useSyncExternalStore, type FormEvent } from "react";
import { createRoot } from "react-dom/client";
import "./demo.css";
import { AppShell, AppHeader, AppBody, Sidebar, Main, StatusBar } from "../registry/alterbyte/app-shell";
import { ChartPage, GridPage, NavigationPage, TreePage, OverlayPage } from "./gallery";
import { Toolbar, ToolbarButton } from "../registry/alterbyte/toolbar";
import { Button } from "../registry/alterbyte/button";
import { Badge } from "../registry/alterbyte/badge";
import { Input, Select, Checkbox, Field } from "../registry/alterbyte/form";
import { DensityProvider, DensitySwitch, useDensity } from "../registry/alterbyte/density";

import { ThemeProvider, ThemeSwitch } from "../registry/alterbyte/theme";
import { Switch } from "../registry/alterbyte/switch";
import { Console } from "./console/console";
import { Login, Settings } from "./screens";

const PAGES = ["Buttons", "Form fields", "Badges", "Density scope", "Tailwind", "Data grid", "Tree", "Navigation", "Charts", "Overlays"];

function Demo() {
  const { density } = useDensity();
  const [page, setPage] = useState(PAGES[0]);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("Ready");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    setError(name.trim() ? "" : "Enter a hostname first");
    setMsg(name.trim() ? `Saved ${name} (demo only)` : "Not saved");
  };
  return (
    <AppShell>
      <AppHeader>
        <b>ALTERBYTE UI</b>
        <Button variant="ghost" onClick={() => { location.hash = ""; }}>Console</Button>
        <Input aria-label="Search" placeholder="Search..." style={{ maxWidth: 360 }} />
        <Badge tone="critical">3 CRITICAL</Badge>
        <span className="ab-header-end"><ThemeSwitch /><DensitySwitch /></span>
      </AppHeader>
      <Toolbar landmark aria-label="Actions">
        {["Start", "Stop", "Restart", "Export CSV", "Refresh"].map((x) => (
          <ToolbarButton key={x} onClick={() => setMsg(`Clicked: ${x}`)}>{x}</ToolbarButton>
        ))}
      </Toolbar>
      <AppBody>
        <Sidebar title="COMPONENTS">
          {PAGES.map((p) => (
            <Button key={p} variant="ghost" aria-current={p === page ? "page" : undefined}
              style={{ justifyContent: "flex-start", background: p === page ? "var(--ab-subtle)" : undefined }}
              onClick={() => setPage(p)}>{p}</Button>
          ))}
        </Sidebar>
        <Main>
          <h1 style={{ fontSize: "1.25em", margin: 0 }}>{page}</h1>
          {page === "Buttons" && (
            <div className="ab-panel" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              <Button>Default</Button><Button variant="primary">Primary</Button><Button variant="danger">Delete</Button>
              <Button variant="ghost">Ghost</Button><Button disabled>Disabled</Button>
            </div>
          )}
          {page === "Form fields" && (
            <form className="ab-panel" onSubmit={submit} style={{ display: "grid", gap: 10, maxWidth: 420 }}>
              <Field label="Hostname" hint="Example: host-01.corp" error={error || undefined}>
                <Input value={name} onChange={(e) => { setName(e.target.value); setError(""); }} />
              </Field>
              <Field label="Environment"><Select><option>Production</option><option>Staging</option></Select></Field>
              <Field label="Owner"><Input disabled value="team-net" readOnly /></Field>
              <Checkbox label="Monitor this host" defaultChecked />
              <Switch label="Send alerts" />
              <div><Button type="submit" variant="primary">Save</Button></div>
            </form>
          )}
          {page === "Badges" && (
            <div className="ab-panel" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              <Badge tone="ok">RUNNING</Badge><Badge tone="warning">DEGRADED</Badge><Badge tone="critical">CRITICAL</Badge>
              <Badge tone="info">STANDBY</Badge><Badge>UNKNOWN</Badge>
            </div>
          )}
          {page === "Density scope" && (["ultra", "compact", "comfortable"] as const).map((d) => (
            <div key={d} data-density={d} className="ab-panel" style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
              <b style={{ width: 100 }}>{d}</b><Button>Restart</Button><Input aria-label={`${d} input`} placeholder="Filter..." style={{ width: 160 }} /><Checkbox label="Select" /><Badge tone="ok">RUNNING</Badge>
            </div>
          ))}
          {page === "Tailwind" && (["ultra", "compact", "comfortable"] as const).map((d) => (
            <div key={d} data-density={d} data-testid={`tw-${d}`} className="flex flex-wrap items-center gap-2 border border-ab-line bg-ab-surface p-ab-pad">
              <b className="w-24">{d}</b>
              <div data-testid={`tw-row-${d}`} className="flex h-ab-row items-center bg-ab-subtle px-ab-pad text-ab text-ab-text">h-ab-row px-ab-pad text-ab</div>
              <Button className="rounded-md px-6">Button with rounded-md px-6</Button>
              <span className="text-ab-small text-ab-muted">text-ab-small text-ab-muted</span>
            </div>
          ))}
          {page === "Data grid" && <GridPage />}
          {page === "Tree" && <TreePage />}
          {page === "Navigation" && <NavigationPage />}
          {page === "Charts" && <ChartPage />}
          {page === "Overlays" && <OverlayPage />}
        </Main>
      </AppBody>
      <StatusBar><span role="status">{msg}</span><span>Density: {density}</span></StatusBar>
    </AppShell>
  );
}

const onHash = (notify: () => void) => { window.addEventListener("hashchange", notify); return () => window.removeEventListener("hashchange", notify); };
function App() {
  const hash = useSyncExternalStore(onHash, () => location.hash);
  // Separate keys: the console starts at ultra, the component pages at compact.
  const screen = hash === "#login" ? <Login /> : hash === "#settings" ? <Settings /> : <Console />;
  return (
    <ThemeProvider>
      {hash === "#components"
        ? <DensityProvider key="components"><Demo /></DensityProvider>
        : <DensityProvider key="console" defaultDensity="ultra" storageKey="ab-console-density">{screen}</DensityProvider>}
    </ThemeProvider>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
