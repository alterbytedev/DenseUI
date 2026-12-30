// Sample screens for working with data, not only watching it. All data is made up; changes are lost on reload.
import { useMemo, useState, type ReactNode } from "react";
import { AppBody, Main } from "../registry/alterbyte/app-shell";
import { Badge } from "../registry/alterbyte/badge";
import { Button } from "../registry/alterbyte/button";
import { DataGrid, type GridColumn } from "../registry/alterbyte/data-grid";
import { ConfirmDialog, Dialog, DialogClose } from "../registry/alterbyte/dialog";
import { Drawer } from "../registry/alterbyte/drawer";
import { Checkbox, Field, Input, InputGroup, RadioGroup, Select, Textarea } from "../registry/alterbyte/form";
import { ObjectHeader } from "../registry/alterbyte/object-header";
import { Panel, PanelGrid } from "../registry/alterbyte/panel";
import { StatusText, type Tone } from "../registry/alterbyte/status";
import { toast } from "../registry/alterbyte/toast";
import { MultiCombobox } from "../registry/alterbyte/combobox";
import { DatePicker, TimeInput } from "../registry/alterbyte/date-picker";
import { NumberField } from "../registry/alterbyte/number-field";
import { Slider } from "../registry/alterbyte/slider";
import { Trace } from "../registry/alterbyte/trace";
import { Screen } from "./screen";

/** A label above a control that names itself, such as DatePicker. */
const Labelled = ({ label, children }: { label: string; children: ReactNode }) => <div className="ab-field sample-own"><span className="ab-label" aria-hidden="true">{label}</span>{children}</div>;
const Facts = ({ items }: { items: [string, ReactNode][] }) => (
  <dl className="sample-facts">{items.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
);

/* ---- 1. List and detail ---- */

type Server = { name: string; site: string; role: string; os: string; cpu: number; ram: number; owner: string; tone: Tone };
const SITES = ["Jakarta", "Surabaya", "Bandung", "Medan"];
const ROLES = ["Web", "Database", "Application", "Backup"];
const STATE: Record<Tone, string> = { ok: "Running", warning: "Degraded", critical: "Down", neutral: "Planned" };
const SERVERS: Server[] = Array.from({ length: 120 }, (_, i) => ({
  name: `${["web", "db", "app", "bak"][i % 4]}-${String(i + 1).padStart(3, "0")}`, site: SITES[(i * 7) % 4], role: ROLES[i % 4], os: i % 3 ? "Debian 13" : "Oracle Linux 9",
  cpu: [4, 8, 16, 32][(i * 5) % 4], ram: [16, 32, 64, 128][(i * 3) % 4], owner: ["ops", "dba", "dev"][i % 3], tone: i % 29 === 7 ? "critical" : i % 11 === 3 ? "warning" : "ok",
}));

export function SampleList() {
  const [servers, setServers] = useState(SERVERS);
  const [open, setOpen] = useState<Server>();
  const [name, setName] = useState("");
  const [site, setSite] = useState(SITES[0]);
  const [role, setRole] = useState(ROLES[0]);
  const [cpu, setCpu] = useState<number | null>(4);
  const taken = servers.some((s) => s.name === name.trim());
  const columns = useMemo<GridColumn<Server>[]>(() => [
    { id: "name", header: "Name", value: (s) => s.name, hideable: false, cell: (s) => <button type="button" className="sample-link" onClick={() => setOpen(s)}>{s.name}</button> },
    { id: "state", header: "State", value: (s) => STATE[s.tone], filter: true, cell: (s) => <StatusText tone={s.tone}>{STATE[s.tone]}</StatusText> },
    { id: "site", header: "Site", value: (s) => s.site, filter: true },
    { id: "role", header: "Role", value: (s) => s.role, filter: true },
    { id: "os", header: "System", value: (s) => s.os },
    { id: "cpu", header: "CPU", value: (s) => s.cpu, align: "end" },
    { id: "ram", header: "RAM GB", value: (s) => s.ram, align: "end" },
    { id: "owner", header: "Owner", value: (s) => s.owner },
  ], []);
  const add = () => {
    setServers((all) => [{ name: name.trim(), site, role, os: "Debian 13", cpu: cpu ?? 4, ram: 16, owner: "ops", tone: "neutral" }, ...all]);
    toast({ title: `${name.trim()} added`, tone: "ok" });
    setName("");
  };
  return (
    <Screen title="Inventory" sample="list">
      <ObjectHeader title="Servers" facts={[{ label: "Total", value: servers.length }, { label: "Down", value: servers.filter((s) => s.tone === "critical").length }]}>
        <Dialog title="Add server" size="small" trigger={<Button variant="primary">Add server</Button>}
          footer={<><DialogClose render={<Button>Cancel</Button>} /><DialogClose render={<Button variant="primary" disabled={!name.trim() || taken} onClick={add}>Add</Button>} /></>}>
          <Field label="Name" error={taken ? "This name is already used" : undefined}><Input value={name} onChange={(e) => setName(e.target.value)} /></Field>
          <Field label="Site"><Select value={site} onChange={(e) => setSite(e.target.value)}>{SITES.map((s) => <option key={s}>{s}</option>)}</Select></Field>
          <RadioGroup label="Role" inline options={ROLES.map((r) => ({ value: r, label: r }))} value={role} onValueChange={setRole} />
          <Labelled label="CPU cores"><NumberField label="CPU cores" value={cpu} onValueChange={setCpu} min={1} max={128} /></Labelled>
          <Labelled label="Go live"><DatePicker label="Go live" /></Labelled>
        </Dialog>
      </ObjectHeader>
      <AppBody>
        <Main>
          <DataGrid label="Servers" columns={columns} rows={servers} rowId={(s) => s.name} selectable pageSize={50}
            actions={(rows, clear) => (
              <ConfirmDialog danger title={`Remove ${rows.length} server${rows.length === 1 ? "" : "s"}?`} description="They are removed from this list." confirmLabel="Remove" trigger={<Button disabled={!rows.length}>Remove</Button>}
                onConfirm={() => { setServers((all) => all.filter((s) => !rows.includes(s))); clear(); toast({ title: `${rows.length} removed` }); }} />
            )} />
        </Main>
      </AppBody>
      <Drawer title={open?.name ?? ""} open={!!open} onOpenChange={(o) => { if (!o) setOpen(undefined); }}>
        {open ? <Facts items={[["State", <StatusText key="s" tone={open.tone}>{STATE[open.tone]}</StatusText>], ["Site", open.site], ["Role", open.role], ["System", open.os], ["CPU", `${open.cpu} cores`], ["Memory", `${open.ram} GB`], ["Owner", open.owner]]} /> : null}
        {open ? <Trace label="Recent jobs" steps={[{ id: "backup", title: "Backup", meta: "02:00" }, { id: "patch", title: "Patch check", meta: "Sunday" }, { id: "scan", title: "Security scan", status: open.tone === "ok" ? "done" : "error", meta: "Monday" }]} /> : null}
      </Drawer>
    </Screen>
  );
}

/* ---- 2. A long form with a summary ---- */

const EMPTY = { name: "", env: "Production", version: "19c", charset: "AL32UTF8", size: 200 as number | null, warn: 80, golive: undefined as Date | undefined, alert: ["dba"], nodes: "2", site: "Jakarta", admin: "", backup: "Daily", archive: true, standby: false, monitor: true, port: "1521", domain: "corp.example", subnet: "10.20.0.0/16", tls: true, team: "DBA", cost: "IT-210", purpose: "", window: "01:00" };

export function SampleForm() {
  const [v, setV] = useState(EMPTY);
  const [tried, setTried] = useState(false);
  const errors = {
    name: /^[A-Z][A-Z0-9-]{2,19}$/.test(v.name) ? undefined : "3 to 20 capitals, digits or dashes, starting with a letter",
    size: v.size !== null ? undefined : "Enter the storage in GB",
    admin: /^\S+@\S+\.\S+$/.test(v.admin) ? undefined : "Enter an email address",
  };
  const problems = Object.values(errors).filter(Boolean).length;
  const text = (id: "name" | "admin" | "port" | "domain" | "subnet" | "cost" | "purpose") => ({ value: v[id], onChange: (e: { target: { value: string } }) => setV({ ...v, [id]: id === "name" ? e.target.value.toUpperCase() : e.target.value }) });
  const pick = (id: "version" | "charset" | "nodes" | "site" | "backup" | "team", options: string[]) => (
    <Select value={v[id]} onChange={(e) => setV({ ...v, [id]: e.target.value })}>{options.map((o) => <option key={o}>{o}</option>)}</Select>
  );
  const flag = (id: "archive" | "standby" | "monitor" | "tls", label: string) => <Checkbox label={label} checked={v[id]} onChange={(e) => setV({ ...v, [id]: e.target.checked })} />;
  const shown = (id: keyof typeof errors) => (tried ? errors[id] : undefined);
  return (
    <Screen title="Provisioning" sample="form">
      <ObjectHeader title="New database" status={<Badge tone="info">DRAFT</Badge>} />
      <AppBody>
        <Main>
          <form className="sample-page" noValidate onSubmit={(e) => { e.preventDefault(); setTried(true); if (!problems) toast({ title: `${v.name} requested`, tone: "ok" }); }}>
            <PanelGrid>
              <div className="sample-stack" style={{ gridColumn: "span 8" }}>
                <Panel title="Identity">
                  <div className="sample-fields">
                    <Field label="Database name" hint="Example: ERP-PROD-03" error={shown("name")}><Input {...text("name")} /></Field>
                    <RadioGroup label="Environment" inline options={["Production", "Staging", "Development"].map((o) => ({ value: o, label: o }))} value={v.env} onValueChange={(env) => setV({ ...v, env })} />
                    <Field label="Version">{pick("version", ["19c", "21c", "23ai"])}</Field>
                    <Field label="Character set">{pick("charset", ["AL32UTF8", "WE8ISO8859P1"])}</Field>
                  </div>
                </Panel>
                <Panel title="Capacity">
                  <div className="sample-fields">
                    <Labelled label="Storage, GB">
                      <NumberField label="Storage, GB" min={10} max={10000} step={10} value={v.size} onValueChange={(size) => setV({ ...v, size })} />
                      {shown("size") ? <span className="ab-error">{shown("size")}</span> : null}
                    </Labelled>
                    <Field label="Nodes">{pick("nodes", ["1", "2", "4", "8"])}</Field>
                    <Field label="Site">{pick("site", SITES)}</Field>
                    <Field label="Administrator email" error={shown("admin")}><Input type="email" {...text("admin")} /></Field>
                  </div>
                </Panel>
                <Panel title="Protection">
                  <div className="sample-fields">
                    <Field label="Backup">{pick("backup", ["Daily", "Every 12 hours", "Weekly"])}</Field>
                    <div className="sample-checks">{flag("archive", "Archive log mode")}{flag("standby", "Standby database")}{flag("monitor", "Send alerts")}</div>
                    <Slider label="Warn when storage is used above" unit="%" min={50} max={95} step={5} value={v.warn} disabled={!v.monitor} onValueChange={(warn) => setV({ ...v, warn: warn as number })} />
                    <Labelled label="Send alerts to">
                      <MultiCombobox label="Send alerts to" disabled={!v.monitor} options={[{ value: "dba", label: "DBA team" }, { value: "ops", label: "Operations" }, { value: "dev", label: "Developers" }, { value: "lead", label: "Team lead" }]} value={v.alert} onValueChange={(alert) => setV({ ...v, alert })} />
                    </Labelled>
                  </div>
                </Panel>
                <Panel title="Network">
                  <div className="sample-fields">
                    <Field label="Listener port"><Input inputMode="numeric" {...text("port")} /></Field>
                    <div className="ab-field"><span className="ab-label" aria-hidden="true">Domain</span><InputGroup aria-label="Domain" start="db." {...text("domain")} /></div>
                    <Field label="Allowed subnet"><Input {...text("subnet")} /></Field>
                    <div className="sample-checks">{flag("tls", "Encrypt connections (TLS)")}</div>
                  </div>
                </Panel>
                <Panel title="Ownership">
                  <div className="sample-fields">
                    <Field label="Owner team">{pick("team", ["DBA", "Operations", "Development", "Finance"])}</Field>
                    <Field label="Cost center"><Input {...text("cost")} /></Field>
                    <Field label="Purpose" hint="Shown in the inventory"><Textarea {...text("purpose")} /></Field>
                    <div className="sample-pair">
                    <Labelled label="Go live"><DatePicker label="Go live" value={v.golive} onValueChange={(golive) => setV({ ...v, golive })} /></Labelled>
                    <Field label="Sunday maintenance starts"><TimeInput value={v.window} onChange={(e) => setV({ ...v, window: e.target.value })} /></Field>
                    </div>
                  </div>
                </Panel>
              </div>
              <Panel span={4} title="Summary">
                <div className="sample-summary">
                  <Facts items={[["Name", v.name || "-"], ["Environment", v.env], ["Version", v.version], ["Storage", v.size === null ? "-" : `${v.size} GB`], ["Nodes", v.nodes], ["Site", v.site], ["Backup", v.backup], ["Standby", v.standby ? "Yes" : "No"], ["Port", v.port], ["TLS", v.tls ? "Yes" : "No"], ["Owner", v.team], ["Go live", v.golive?.toLocaleDateString("en-GB") ?? "-"], ["Window", `Sunday ${v.window}`]]} />
                  {tried && problems ? <p role="alert" className="ab-error">{problems === 1 ? "1 field needs" : `${problems} fields need`} attention</p> : null}
                  <div className="sample-buttons"><Button onClick={() => { setV(EMPTY); setTried(false); }}>Reset</Button><Button type="submit" variant="primary">Create database</Button></div>
                </div>
              </Panel>
            </PanelGrid>
          </form>
        </Main>
      </AppBody>
    </Screen>
  );
}

