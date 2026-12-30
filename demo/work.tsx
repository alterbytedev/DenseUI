// Sample screens for working with data, not only watching it. All data is made up; changes are lost on reload.
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AppBody, AppHeader, AppShell, Main, Sidebar, StatusBar } from "../registry/alterbyte/app-shell";
import { Badge } from "../registry/alterbyte/badge";
import { BarChartPanel } from "../registry/alterbyte/bar-chart";
import { Breadcrumb, BreadcrumbItem } from "../registry/alterbyte/breadcrumb";
import { Button } from "../registry/alterbyte/button";
import { DataGrid, type GridColumn, type GridQuery } from "../registry/alterbyte/data-grid";
import { DataTable, type Column } from "../registry/alterbyte/data-table";
import { DensityProvider, DensitySwitch } from "../registry/alterbyte/density";
import { ConfirmDialog, Dialog, DialogClose } from "../registry/alterbyte/dialog";
import { Drawer } from "../registry/alterbyte/drawer";
import { EmptyState } from "../registry/alterbyte/empty-state";
import { Checkbox, Field, Input, Select } from "../registry/alterbyte/form";
import { ObjectHeader } from "../registry/alterbyte/object-header";
import { Panel, PanelGrid } from "../registry/alterbyte/panel";
import { StatusDot, StatusText, type Tone } from "../registry/alterbyte/status";
import { ThemeSwitch } from "../registry/alterbyte/theme";
import { Toaster, toast } from "../registry/alterbyte/toast";
import { Tree, type TreeNode } from "../registry/alterbyte/tree";
import { SiteMenu } from "./site-menu";

function Screen({ title, sample, children }: { title: string; sample: string; children: ReactNode }) {
  return (
    <DensityProvider storageKey={`ab-sample-${sample}`}>
      <AppShell>
        <AppHeader><SiteMenu /><b>ALTERBYTE</b><span>{title}</span><span className="ab-header-end"><ThemeSwitch /><DensitySwitch /></span></AppHeader>
        {children}
        <StatusBar><span>Sample screen, made-up data</span><span>v{__VERSION__}</span></StatusBar>
        <Toaster />
      </AppShell>
    </DensityProvider>
  );
}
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
    setServers((all) => [{ name: name.trim(), site, role: "Web", os: "Debian 13", cpu: 4, ram: 16, owner: "ops", tone: "neutral" }, ...all]);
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
        </Dialog>
      </ObjectHeader>
      <AppBody>
        <Main>
          <DataGrid label="Servers" columns={columns} rows={servers} rowId={(s) => s.name} selectable pageSize={50}
            actions={(rows, clear) => (
              <ConfirmDialog danger title={`Remove ${rows.length} server(s)?`} description="They are removed from this list." confirmLabel="Remove" trigger={<Button disabled={!rows.length}>Remove</Button>}
                onConfirm={() => { setServers((all) => all.filter((s) => !rows.includes(s))); clear(); toast({ title: `${rows.length} removed` }); }} />
            )} />
        </Main>
      </AppBody>
      <Drawer title={open?.name ?? ""} open={!!open} onOpenChange={(o) => { if (!o) setOpen(undefined); }}>
        {open ? <Facts items={[["State", <StatusText key="s" tone={open.tone}>{STATE[open.tone]}</StatusText>], ["Site", open.site], ["Role", open.role], ["System", open.os], ["CPU", `${open.cpu} cores`], ["Memory", `${open.ram} GB`], ["Owner", open.owner]]} /> : null}
      </Drawer>
    </Screen>
  );
}

/* ---- 2. A long form with a summary ---- */

const EMPTY = { name: "", env: "Production", version: "19c", charset: "AL32UTF8", size: "200", nodes: "2", site: "Jakarta", admin: "", backup: "Daily", archive: true, standby: false, monitor: true, port: "1521", domain: "corp.example", subnet: "10.20.0.0/16", tls: true, team: "DBA", cost: "IT-210", purpose: "", window: "Sunday 01:00" };

export function SampleForm() {
  const [v, setV] = useState(EMPTY);
  const [tried, setTried] = useState(false);
  const errors = {
    name: /^[A-Z][A-Z0-9-]{2,19}$/.test(v.name) ? undefined : "3 to 20 capitals, digits or dashes, starting with a letter",
    size: Number(v.size) >= 10 && Number(v.size) <= 10000 ? undefined : "Enter a number from 10 to 10000",
    admin: /^\S+@\S+\.\S+$/.test(v.admin) ? undefined : "Enter an email address",
  };
  const problems = Object.values(errors).filter(Boolean).length;
  const text = (id: "name" | "size" | "admin" | "port" | "domain" | "subnet" | "cost" | "purpose") => ({ value: v[id], onChange: (e: { target: { value: string } }) => setV({ ...v, [id]: id === "name" ? e.target.value.toUpperCase() : e.target.value }) });
  const pick = (id: "env" | "version" | "charset" | "nodes" | "site" | "backup" | "team" | "window", options: string[]) => (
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
                    <Field label="Environment">{pick("env", ["Production", "Staging", "Development"])}</Field>
                    <Field label="Version">{pick("version", ["19c", "21c", "23ai"])}</Field>
                    <Field label="Character set">{pick("charset", ["AL32UTF8", "WE8ISO8859P1"])}</Field>
                  </div>
                </Panel>
                <Panel title="Capacity">
                  <div className="sample-fields">
                    <Field label="Storage, GB" error={shown("size")}><Input inputMode="numeric" {...text("size")} /></Field>
                    <Field label="Nodes">{pick("nodes", ["1", "2", "4", "8"])}</Field>
                    <Field label="Site">{pick("site", SITES)}</Field>
                    <Field label="Administrator email" error={shown("admin")}><Input type="email" {...text("admin")} /></Field>
                  </div>
                </Panel>
                <Panel title="Protection">
                  <div className="sample-fields">
                    <Field label="Backup">{pick("backup", ["Daily", "Every 12 hours", "Weekly"])}</Field>
                    <div className="sample-checks">{flag("archive", "Archive log mode")}{flag("standby", "Standby database")}{flag("monitor", "Send alerts")}</div>
                  </div>
                </Panel>
                <Panel title="Network">
                  <div className="sample-fields">
                    <Field label="Listener port"><Input inputMode="numeric" {...text("port")} /></Field>
                    <Field label="Domain"><Input {...text("domain")} /></Field>
                    <Field label="Allowed subnet"><Input {...text("subnet")} /></Field>
                    <div className="sample-checks">{flag("tls", "Encrypt connections (TLS)")}</div>
                  </div>
                </Panel>
                <Panel title="Ownership">
                  <div className="sample-fields">
                    <Field label="Owner team">{pick("team", ["DBA", "Operations", "Development", "Finance"])}</Field>
                    <Field label="Cost center"><Input {...text("cost")} /></Field>
                    <Field label="Purpose" hint="One line, shown in the inventory"><Input {...text("purpose")} /></Field>
                    <Field label="Maintenance window">{pick("window", ["Sunday 01:00", "Saturday 23:00", "Daily 03:00"])}</Field>
                  </div>
                </Panel>
              </div>
              <Panel span={4} title="Summary">
                <div className="sample-summary">
                  <Facts items={[["Name", v.name || "-"], ["Environment", v.env], ["Version", v.version], ["Storage", `${v.size} GB`], ["Nodes", v.nodes], ["Site", v.site], ["Backup", v.backup], ["Standby", v.standby ? "Yes" : "No"], ["Port", v.port], ["TLS", v.tls ? "Yes" : "No"], ["Owner", v.team], ["Window", v.window]]} />
                  {tried && problems ? <p role="alert" className="ab-error">{problems} field(s) need attention</p> : null}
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

/* ---- 3. Explorer: tree, contents and properties ---- */

type Item = { id: string; name: string; kind: "Folder" | "File"; size: string; changed: string; children: Item[] };
const item = (path: string, children?: Item[], size = ""): Item => ({ id: path, name: path.split("/").pop()!, kind: children ? "Folder" : "File", size, changed: `${String((path.length % 27) + 1).padStart(2, "0")} Dec`, children: children ?? [] });
const files = (dir: string, names: string[]) => names.map((n, i) => item(`${dir}/${n}`, undefined, `${((i + 2) * 37) % 900 + 4} KB`));
const ROOT = item("shared", [
  item("shared/finance", [item("shared/finance/2026", files("shared/finance/2026", ["budget.xlsx", "forecast.xlsx", "audit.pdf", "tax.pdf", "payroll.csv"])), item("shared/finance/2025", files("shared/finance/2025", ["closing.pdf", "ledger.csv"]))]),
  item("shared/infra", [item("shared/infra/network", files("shared/infra/network", ["topology.drawio", "vlan.csv", "firewall.conf"])), item("shared/infra/database", files("shared/infra/database", ["init.ora", "tnsnames.ora", "backup.sh"])), ...files("shared/infra", ["runbook.md"])]),
  item("shared/projects", [item("shared/projects/portal", files("shared/projects/portal", ["spec.docx", "plan.md"])), item("shared/projects/empty", [])]),
  ...files("shared", ["README.txt", "policy.pdf"]),
]);
const walk = (i: Item): Item[] => [i, ...i.children.flatMap(walk)];
const ALL = walk(ROOT);
const folders = (i: Item): TreeNode => ({ id: i.id, label: i.name, children: i.children.filter((c) => c.kind === "Folder").map(folders) });

export function SampleExplorer() {
  const [dir, setDir] = useState("shared");
  const [picked, setPicked] = useState("shared");
  const here = ALL.find((i) => i.id === dir)!;
  const chosen = ALL.find((i) => i.id === picked)!;
  const go = (id: string) => { setDir(id); setPicked(id); };
  const parts = dir.split("/");
  const columns: Column<Item>[] = [
    { id: "name", header: "Name", value: (i) => i.name, cell: (i) => <button type="button" className="sample-link" onClick={() => (i.kind === "Folder" ? go(i.id) : setPicked(i.id))}>{i.name}</button> },
    { id: "kind", header: "Type", value: (i) => i.kind }, { id: "size", header: "Size", value: (i) => i.size, align: "end" }, { id: "changed", header: "Changed", value: (i) => i.changed },
  ];
  return (
    <Screen title="Files" sample="explorer">
      <ObjectHeader title="Shared drive" facts={[{ label: "Folders", value: ALL.filter((i) => i.kind === "Folder").length }, { label: "Files", value: ALL.filter((i) => i.kind === "File").length }]} />
      <AppBody>
        <Sidebar aria-label="Folders"><Tree label="Folders" nodes={[folders(ROOT)]} selected={dir} onSelect={go} guides="connectors" folders searchable /></Sidebar>
        <Main>
          <Breadcrumb>{parts.map((p, i) => <BreadcrumbItem key={p} onClick={i < parts.length - 1 ? () => go(parts.slice(0, i + 1).join("/")) : undefined}>{p}</BreadcrumbItem>)}</Breadcrumb>
          <PanelGrid className="sample-fill">
            <Panel span={9} title={here.name} note={`${here.children.length} items`}>
              {here.children.length ? <DataTable label="Contents" rows={here.children} rowId={(i) => i.id} columns={columns} /> : <EmptyState title="This folder is empty">Nothing has been put here yet.</EmptyState>}
            </Panel>
            <Panel span={3} title="Properties">
              <div className="sample-summary"><Facts items={[["Name", chosen.name], ["Type", chosen.kind], ["Path", `/${chosen.id}`], [chosen.kind === "Folder" ? "Items" : "Size", chosen.kind === "Folder" ? chosen.children.length : chosen.size], ["Changed", chosen.changed]]} /></div>
            </Panel>
          </PanelGrid>
        </Main>
      </AppBody>
    </Screen>
  );
}

/* ---- 4. Log viewer ---- */

type Log = { id: number; hour: number; at: string; level: "ERROR" | "WARN" | "INFO"; source: string; text: string };
const MESSAGES: [Log["level"], string, string][] = [
  ["INFO", "nginx", "GET /api/orders 200 in 34 ms"], ["INFO", "auth", "User ana signed in from 10.20.4.18"], ["WARN", "db", "Slow query took 4.2 s: SELECT * FROM gl_balances"],
  ["INFO", "worker", "Job invoice-export finished, 1,204 rows"], ["ERROR", "payment", "Connection to the gateway timed out after 30 s"], ["INFO", "nginx", "GET /health 200 in 2 ms"],
  ["WARN", "disk", "Volume /data is 87% full"], ["INFO", "cron", "Backup started"], ["ERROR", "db", "ORA-00060: deadlock detected while waiting for resource"], ["INFO", "auth", "Token refreshed for service etl"], ["INFO", "cache", "Evicted 512 keys"],
];
// Newest first, one every 29 seconds back from 12:00.
const LOGS: Log[] = Array.from({ length: 600 }, (_, i) => {
  const s = 12 * 3600 - 20 - i * 29;
  const [level, source, text] = MESSAGES[(i * 7 + Math.floor(i / 13)) % MESSAGES.length];
  const two = (n: number) => String(n).padStart(2, "0");
  return { id: i, hour: Math.floor(s / 3600), at: `${two(Math.floor(s / 3600))}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}`, level, source, text };
});
const TONE = { ERROR: "critical", WARN: "warning", INFO: "neutral" } as const;
const HOURS = [...new Set(LOGS.map((l) => l.hour))].reverse();

export function SampleLogs() {
  const [find, setFind] = useState("");
  const [level, setLevel] = useState("All");
  const [source, setSource] = useState("All");
  const [open, setOpen] = useState<Log>();
  const shown = LOGS.filter((l) => (level === "All" || l.level === level) && (source === "All" || l.source === source) && l.text.toLowerCase().includes(find.toLowerCase()));
  const columns: Column<Log>[] = [
    { id: "at", header: "Time", value: (l) => l.at, mono: true, width: 90, cell: (l) => <button type="button" className="sample-link" aria-label={`Details of ${l.at}`} onClick={() => setOpen(l)}>{l.at}</button> },
    { id: "level", header: "Level", value: (l) => l.level, width: 90, cell: (l) => <span className="sample-level"><StatusDot tone={TONE[l.level]} />{l.level}</span> },
    { id: "source", header: "Source", value: (l) => l.source, width: 100 },
    { id: "text", header: "Message", value: (l) => l.text, mono: true, truncate: true },
  ];
  return (
    <Screen title="Logs" sample="logs">
      <ObjectHeader title="Application logs" facts={[{ label: "Shown", value: `${shown.length} of ${LOGS.length}` }]}>
        <Input type="search" aria-label="Find in messages" placeholder="Find in messages..." value={find} onChange={(e) => setFind(e.target.value)} />
        <Select aria-label="Level" value={level} onChange={(e) => setLevel(e.target.value)}>{["All", "ERROR", "WARN", "INFO"].map((o) => <option key={o} value={o}>Level: {o}</option>)}</Select>
        <Select aria-label="Source" value={source} onChange={(e) => setSource(e.target.value)}>{["All", ...new Set(MESSAGES.map((m) => m[1]))].map((o) => <option key={o} value={o}>Source: {o}</option>)}</Select>
      </ObjectHeader>
      <AppBody>
        <Main>
          <PanelGrid className="sample-logs">
            <BarChartPanel span={12} title="Problems per hour" stacked categories={HOURS.map((h) => `${h}:00`)}
              series={(["ERROR", "WARN"] as const).map((l) => ({ name: l, color: l === "ERROR" ? "var(--ab-bar-crit)" : "var(--ab-bar-warn)", values: HOURS.map((h) => shown.filter((x) => x.hour === h && x.level === l).length) }))} />
            <Panel span={12} title="Lines" note="newest first"><DataTable label="Lines" rows={shown.slice(0, 200)} rowId={(l) => String(l.id)} columns={columns} empty="No line matches" /></Panel>
          </PanelGrid>
        </Main>
      </AppBody>
      <Drawer title={open ? `${open.level} at ${open.at}` : ""} open={!!open} onOpenChange={(o) => { if (!o) setOpen(undefined); }}>
        {open ? <Facts items={[["Source", open.source], ["Message", open.text], ["Line", open.id + 1]]} /> : null}
      </Drawer>
    </Screen>
  );
}

/* ---- 5. A large table, sorted and paged by a server ---- */

type Order = { id: string; customer: string; site: string; state: "Paid" | "Waiting" | "Failed"; total: number; day: string };
const ORDER_STATES = ["Paid", "Waiting", "Failed"] as const;
const CUSTOMERS = ["Sinar Jaya", "Mitra Abadi", "Karya Utama", "Nusantara Tekno", "Bumi Lestari", "Cahaya Timur", "Delta Logistik"];
let orders: Order[] | undefined;
const allOrders = () => (orders ??= Array.from({ length: 100_000 }, (_, i) => ({
  id: `ORD-${String(100_000 - i).padStart(6, "0")}`, customer: CUSTOMERS[(i * 11) % CUSTOMERS.length], site: SITES[(i * 7) % 4],
  state: ORDER_STATES[i % 17 === 5 ? 2 : i % 6 === 2 ? 1 : 0], total: ((i * 7919) % 90_000) + 1000, day: `2026-${String(12 - Math.floor(i / 9000)).padStart(2, "0")}-${String(28 - (Math.floor(i / 330) % 28)).padStart(2, "0")}`,
})));
/** Stands in for the API and its database. */
function findOrders({ page, pageSize, sort, search, filters }: GridQuery) {
  const text = search.trim().toLowerCase();
  let found = allOrders().filter((o) => (!text || o.id.toLowerCase().includes(text) || o.customer.toLowerCase().includes(text)) && (!filters.site || o.site === filters.site) && (!filters.state || o.state === filters.state));
  if (sort) {
    const key = sort.id as keyof Order;
    found = [...found].sort((a, b) => (a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0) * (sort.desc ? -1 : 1));
  }
  return { rows: found.slice((page - 1) * pageSize, page * pageSize), total: found.length };
}
const ORDER_COLUMNS: GridColumn<Order>[] = [
  { id: "id", header: "Order", value: (o) => o.id, mono: true, hideable: false },
  { id: "customer", header: "Customer", value: (o) => o.customer },
  { id: "site", header: "Site", value: (o) => o.site, filter: true },
  { id: "state", header: "State", value: (o) => o.state, filter: true, cell: (o) => <StatusText tone={o.state === "Paid" ? "ok" : o.state === "Waiting" ? "warning" : "critical"}>{o.state}</StatusText> },
  { id: "total", header: "Total, thousand", value: (o) => o.total, align: "end", cell: (o) => o.total.toLocaleString("en-US") },
  { id: "day", header: "Day", value: (o) => o.day },
];

export function SampleServer() {
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 50, search: "", filters: {} });
  const [attempt, setAttempt] = useState(0);
  const failNext = useRef(false);
  const [fail, setFail] = useState(false);
  const key = `${attempt} ${JSON.stringify(query)}`;
  const [result, setResult] = useState({ key: "", rows: [] as Order[], total: 0, failed: false });
  useEffect(() => {
    // Clearing the timer drops the answer to a query that is no longer wanted.
    const timer = setTimeout(() => {
      const failed = failNext.current;
      failNext.current = false;
      setFail(false);
      setResult((old) => (failed ? { ...old, key, failed } : { key, failed, ...findOrders(query) }));
    }, 400);
    return () => clearTimeout(timer);
  }, [key, query]);
  return (
    <Screen title="Orders" sample="server">
      <ObjectHeader title="Orders" facts={[{ label: "Stored", value: "100,000" }, { label: "Sent to the browser", value: result.rows.length }]}>
        <Checkbox label="Fail the next request" checked={fail} onChange={(e) => { failNext.current = e.target.checked; setFail(e.target.checked); }} />
      </ObjectHeader>
      <AppBody>
        <Main>
          <DataGrid label="Orders" columns={ORDER_COLUMNS} rows={result.rows} rowId={(o) => o.id} selectable
            actions={(rows) => <Button disabled={!rows.length} onClick={() => toast({ title: `${rows.length} invoice(s) queued (demo only)` })}>Send invoice</Button>}
            server={{ total: result.total, query, onQueryChange: setQuery, loading: result.key !== key, error: result.failed && result.key === key ? "The server did not answer." : undefined,
              onRetry: () => setAttempt(attempt + 1), filterOptions: { site: [...SITES].sort(), state: [...ORDER_STATES] } }} />
        </Main>
      </AppBody>
    </Screen>
  );
}
