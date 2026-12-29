import { useState, type FormEvent } from "react";
import { createRoot } from "react-dom/client";
import "../registry/alterbyte/alterbyte.css";
import { AppShell, AppHeader, Toolbar, AppBody, Sidebar, Main, StatusBar } from "../registry/alterbyte/app-shell";
import { Button } from "../registry/alterbyte/button";
import { Badge } from "../registry/alterbyte/badge";
import { Input, Select, Checkbox, Field } from "../registry/alterbyte/form";
import { DensityProvider, DensitySwitch, useDensity } from "../registry/alterbyte/density";

const PAGES = ["Buttons", "Form fields", "Badges", "Density scope"];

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
        <Input aria-label="Search" placeholder="Search..." style={{ maxWidth: 360 }} />
        <Badge tone="critical">3 CRITICAL</Badge>
        <span style={{ marginLeft: "auto" }}><DensitySwitch /></span>
      </AppHeader>
      <Toolbar aria-label="Actions">
        {["Actions ▾", "Start", "Stop", "Restart", "Export CSV ▾", "Refresh"].map((x) => (
          <Button key={x} onClick={() => setMsg(`Clicked: ${x}`)}>{x}</Button>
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
        </Main>
      </AppBody>
      <StatusBar><span role="status">{msg}</span><span>Density: {density}</span></StatusBar>
    </AppShell>
  );
}

createRoot(document.getElementById("root")!).render(<DensityProvider><Demo /></DensityProvider>);
