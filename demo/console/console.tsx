import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { AppBody, AppBrand, AppHeader, AppShell, Main, Sidebar, StatusBar } from "../../registry/alterbyte/app-shell";
import { Wordmark } from "../logo";
import { Badge } from "../../registry/alterbyte/badge";
import { Button } from "../../registry/alterbyte/button";
import { CommandPalette, SearchButton, type CommandGroup } from "../../registry/alterbyte/command-palette";
import { ConfirmDialog } from "../../registry/alterbyte/dialog";
import { Drawer } from "../../registry/alterbyte/drawer";
import { EmptyState } from "../../registry/alterbyte/empty-state";
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "../../registry/alterbyte/menu";
import { Progress } from "../../registry/alterbyte/progress";
import { Toaster, toast } from "../../registry/alterbyte/toast";
import { ThemeSwitch } from "../../registry/alterbyte/theme";
import { destinations, SiteMenu } from "../site-menu";
import { DataGrid, type GridColumn } from "../../registry/alterbyte/data-grid";
import { DataTable, type Column } from "../../registry/alterbyte/data-table";
import { DensitySwitch } from "../../registry/alterbyte/density";
import { Select } from "../../registry/alterbyte/form";
import { BarValue, Meter } from "../../registry/alterbyte/meter";
import { ObjectHeader } from "../../registry/alterbyte/object-header";
import { Resizable } from "../../registry/alterbyte/resizable";
import { Panel, PanelGrid } from "../../registry/alterbyte/panel";
import { Sparkline } from "../../registry/alterbyte/sparkline";
import { Stat, StatGroup, StatStrip } from "../../registry/alterbyte/stat-strip";
import { StatusDot, StatusText } from "../../registry/alterbyte/status";
import { Tab, TabList, TabPanel, Tabs } from "../../registry/alterbyte/tabs";
import { TimeChartPanel } from "../../registry/alterbyte/time-chart";
import { Tree, type TreeNode } from "../../registry/alterbyte/tree";
import { CORES, PARAMETERS, SAMPLE_SECONDS, TREE, load, toneOf, type Data } from "./data";
import "./console.css";

type Row<K extends keyof Data> = Data[K] extends (infer R)[] ? R : never;
const int = (v: number) => Math.round(v).toLocaleString("en-US");
const short = (v: number) => (v >= 1e6 ? `${(v / 1e6).toFixed(1)}M` : v >= 1e4 ? `${(v / 1e3).toFixed(0)}K` : int(v));

const NODES: TreeNode[] = TREE.map((g) => ({
  id: g.group, label: g.group, note: g.items.length, selectable: false,
  children: g.items.map((i) => ({ id: i.name, label: i.name, icon: <StatusDot tone={i.tone} /> })),
}));

const SESSIONS: GridColumn<Row<"sessions">>[] = [
  { id: "sid", header: "SID", value: (s) => s.sid, align: "end", hideable: false },
  { id: "serial", header: "Serial", value: (s) => s.serial, align: "end" },
  { id: "user", header: "User", value: (s) => s.user },
  { id: "status", header: "Status", value: (s) => s.status, filter: true, cell: (s) => <StatusText tone={s.status === "BLOCKED" ? "critical" : s.status === "ACTIVE" ? "ok" : "neutral"}>{s.status}</StatusText> },
  { id: "program", header: "Program", value: (s) => s.program },
  { id: "machine", header: "Machine", value: (s) => s.machine },
  { id: "module", header: "Module", value: (s) => s.module },
  { id: "sql", header: "SQL ID", value: (s) => s.sql, mono: true },
  { id: "wait", header: "Wait event", value: (s) => s.wait },
  { id: "cls", header: "Class", value: (s) => s.cls, filter: true },
  { id: "secs", header: "Secs", value: (s) => s.secs, cell: (s) => int(s.secs), align: "end" },
  { id: "cpu", header: "CPU %", value: (s) => s.cpu, cell: (s) => s.cpu.toFixed(1), align: "end" },
  { id: "reads", header: "Log. reads", value: (s) => s.reads, cell: (s) => short(s.reads), align: "end" },
  { id: "phys", header: "Phys. reads", value: (s) => s.phys, cell: (s) => short(s.phys), align: "end" },
  { id: "mem", header: "Mem MB", value: (s) => s.mem, cell: (s) => s.mem.toFixed(1), align: "end" },
];
const WAITS: Column<Row<"waits">>[] = [
  { id: "event", header: "Event", value: (w) => w.event, truncate: true },
  { id: "time", header: "Time s", value: (w) => int(w.time), align: "end" },
  { id: "pct", header: "%", value: (w) => w.pct.toFixed(1), align: "end" },
  { id: "avg", header: "Avg ms", value: (w) => w.avg?.toFixed(1), align: "end" },
];
const HOSTS: Column<Row<"hosts">>[] = [
  { id: "name", header: "Host", value: (h) => h.name },
  { id: "cpu", header: "CPU", value: (h) => h.cpu, cell: (h) => <Meter value={h.cpu} />, width: "28%" },
  { id: "trend", header: "Trend", value: () => null, cell: (h) => <Sparkline values={h.trend} height={13} />, className: "wide" },
  { id: "mem", header: "Memory", value: (h) => h.mem, cell: (h) => <Meter value={h.mem} />, width: "28%" },
  { id: "load", header: "Load", value: (h) => h.load.toFixed(1), align: "end" },
  { id: "disk", header: "Disk ms", value: (h) => h.disk.toFixed(1), align: "end" },
];
const GROUPS: Column<Row<"groups">>[] = [
  { id: "name", header: "Group", value: (g) => g.name },
  { id: "used", header: "Used", value: (g) => g.pct, cell: (g) => <Meter value={g.pct} />, width: "40%" },
  { id: "total", header: "Total TB", value: (g) => g.total, align: "end" },
  { id: "free", header: "Free TB", value: (g) => (g.total * (1 - g.pct / 100)).toFixed(1), align: "end" },
  { id: "disks", header: "Disks", value: (g) => g.disks, align: "end" },
];
const ALERTS: Column<Row<"alerts">>[] = [
  { id: "level", header: "Level", value: (a) => a.tone, cell: (a) => <StatusDot tone={a.tone} label={a.tone === "ok" ? "Info" : undefined} /> },
  { id: "at", header: "Time", value: (a) => a.at },
  { id: "text", header: "Message", value: (a) => a.text, truncate: true, width: "100%" },
];
const SPACES: Column<Row<"spaces">>[] = [
  { id: "name", header: "Name", value: (s) => s.name },
  { id: "used", header: "Used", value: (s) => s.pct, cell: (s) => <Meter value={s.pct} />, width: "50%" },
  { id: "size", header: "GB", value: (s) => int(s.size), align: "end" },
  { id: "days", header: "Full in", value: (s) => (s.days === null ? "" : s.days > 365 ? "> 1 y" : `${s.days} d`), align: "end" },
];
const JOBS: Column<Row<"jobs">>[] = [
  { id: "name", header: "Job", value: (j) => j.name },
  { id: "state", header: "State", value: (j) => j.state, cell: (j) => <StatusText tone={j.state === "FAILED" ? "critical" : j.state === "WAITING" ? "neutral" : "ok"}>{j.state}</StatusText> },
  { id: "start", header: "Start", value: (j) => j.start, align: "end" },
  { id: "mins", header: "Min", value: (j) => (j.state === "WAITING" ? "" : j.mins), align: "end" },
];
const PARAMS: Column<string[]>[] = [
  { id: "name", header: "Name", value: (p) => p[0], mono: true }, { id: "value", header: "Value", value: (p) => p[1] }, { id: "default", header: "Default", value: (p) => p[2] },
  { id: "changed", header: "Changed", value: (p) => (p[1] === p[2] ? "" : "changed") }, { id: "dynamic", header: "Dynamic", value: (p) => p[3] },
];

const RANGES = { "15 min": 60, "1 hour": 240, "3 hours": 720 };
const START = 9 * 3600 + 42 * 60;
const clock = (s: number) => [s / 3600, (s / 60) % 60, s % 60].map((v) => String(Math.floor(v)).padStart(2, "0")).join(":");
const last = (v: number[]) => v[v.length - 1];

/** The rail beside the grid needs this much room. Below it, its lists are tabs. */
const WIDE = "(min-width: 1600px)";
const watchWide = (changed: () => void) => { const m = matchMedia(WIDE); m.addEventListener("change", changed); return () => m.removeEventListener("change", changed); };
const useWide = () => useSyncExternalStore(watchWide, () => matchMedia(WIDE).matches);
const NARROW_TABS = ["alerts", "spaces", "hosts", "groups", "jobs"];

type Lock = { s: Row<"sessions">; depth: number; holder?: number };
/** Who holds whom, the session at the top of each chain first. Made up: every third waiter is held by the first one. */
function lockTree(blocked: Row<"sessions">[], running: Row<"sessions">[]): Lock[] {
  const holderOf = new Map(blocked.map((s, i) => [s.sid, i && i % 3 === 0 ? blocked[0].sid : running[s.sid % Math.min(running.length, 2)]?.sid]));
  const walk = (s: Row<"sessions">, depth: number): Lock[] => [{ s, depth, holder: holderOf.get(s.sid) }, ...blocked.filter((w) => holderOf.get(w.sid) === s.sid).flatMap((w) => walk(w, depth + 1))];
  return running.filter((r) => blocked.some((w) => holderOf.get(w.sid) === r.sid)).flatMap((r) => walk(r, 0));
}

function EndSessions({ rows, onDone, label = "End session" }: { rows: Row<"sessions">[]; onDone: () => void; label?: string }) {
  return (
    <ConfirmDialog danger title={rows.length === 1 ? "End 1 session?" : `End ${rows.length} sessions?`} confirmLabel="End"
      description={`SID ${rows.map((r) => r.sid).join(", ")}. Work that is not committed is rolled back. This is a demo: nothing happens.`}
      trigger={<Button disabled={!rows.length}>{label}</Button>}
      onConfirm={() => { toast({ title: `End session: ${rows.map((r) => r.sid).join(", ")} (demo only)`, tone: "ok" }); onDone(); }} />
  );
}

export function Console() {
  const [target, setTarget] = useState("ERP-PROD-01");
  const [range, setRange] = useState<keyof typeof RANGES>("1 hour");
  const [tick, setTick] = useState(0);
  const [auto, setAuto] = useState(true);
  const [session, setSession] = useState<Row<"sessions">>();
  const [sessionOpen, setSessionOpen] = useState(false);
  const [backup, setBackup] = useState<number>();
  useEffect(() => {
    if (backup === undefined) return;
    const timer = setTimeout(() => {
      if (backup >= 100) { setBackup(undefined); toast({ title: "Backup finished (demo only)", tone: "ok" }); }
      else setBackup(backup + 10);
    }, 600);
    return () => clearTimeout(timer);
  }, [backup]);
  const [message, setMessage] = useState("Ready");
  const [chosen, setTab] = useState("sessions");
  const wide = useWide();
  const tab = wide && NARROW_TABS.includes(chosen) ? "sessions" : chosen;
  useEffect(() => {
    if (!auto) return;
    const timer = setInterval(() => setTick((t) => t + 1), SAMPLE_SECONDS * 1000);
    return () => clearInterval(timer);
  }, [auto]);

  const samples = RANGES[range];
  const data = useMemo(() => load(target, tick, samples), [target, tick, samples]);
  const now = START + tick * SAMPLE_SECONDS;
  const times = useMemo(() => Array.from({ length: samples }, (_, i) => clock(now - (samples - 1 - i) * SAMPLE_SECONDS)), [samples, now]);
  const throughput = useMemo(() => [{ name: "Read", values: data.read }, { name: "Write", values: data.write }], [data]);
  const response = useMemo(() => [{ name: "p95", values: data.p95 }], [data]);

  const tone = toneOf(target);
  const count = (t: string) => data.alerts.filter((a) => a.tone === t).length;
  const blocked = data.sessions.filter((s) => s.status === "BLOCKED");
  const running = data.sessions.filter((s) => s.status === "ACTIVE");
  const active = blocked.length + running.length;
  const cpu = last(data.cpu);
  const fullest = data.spaces[0];
  const locks = lockTree(blocked, running);
  const lockColumns: Column<Lock>[] = [
    { id: "sid", header: "SID", value: (l) => l.s.sid, cell: (l) => <span style={{ paddingInlineStart: l.depth * 16 }}>{l.depth ? "└ " : ""}{l.s.sid}</span> },
    { id: "user", header: "User", value: (l) => l.s.user },
    { id: "role", header: "State", value: (l) => (l.depth ? "waits" : "holds"), cell: (l) => (l.depth ? `waits for ${l.holder}` : <StatusText tone="critical">Holds the lock</StatusText>) },
    { id: "wait", header: "Event", value: (l) => (l.depth ? l.s.wait : "") }, { id: "module", header: "Module", value: (l) => l.s.module }, { id: "sql", header: "SQL ID", value: (l) => l.s.sql, mono: true },
    { id: "secs", header: "Waiting, s", value: (l) => (l.depth ? int(l.s.secs) : ""), align: "end" },
    { id: "act", header: "Action", value: () => null, cell: (l) => (l.depth ? null : <EndSessions label={`End ${l.s.sid}`} rows={[l.s]} onDone={() => {}} />) },
  ];
  const topSql: Column<Row<"topSql">>[] = [
    { id: "id", header: "SQL ID", value: (q) => q.id, mono: true },
    { id: "load", header: "Load", value: (q) => q.load, cell: (q) => <BarValue value={q.load} max={data.topSql[0].load} text={`${q.load.toFixed(1)}%`} /> },
    { id: "execs", header: "Execs", value: (q) => short(q.execs), align: "end" }, { id: "avg", header: "Avg s", value: (q) => q.avg.toFixed(3), align: "end" }, { id: "rows", header: "Rows", value: (q) => short(q.rows), align: "end" },
    { id: "plan", header: "Plan", value: (q) => (q.change ? "New" : "Same"), cell: (q) => (q.change ? <StatusText tone="warning">New</StatusText> : "Same") },
    { id: "text", header: "Statement", value: (q) => q.text, mono: true, truncate: true },
  ];

  const sessionColumns = useMemo(() => SESSIONS.map((c) => (c.id === "sid" ? { ...c, cell: (row: Row<"sessions">) => <button type="button" className="console-link" aria-label={`Details of session ${row.sid}`} onClick={() => { setSession(row); setSessionOpen(true); }}>{row.sid}</button> } : c)), []);
  const open = (name: string) => { setTarget(name); setTab("sessions"); setMessage(`Opened ${name}`); };
  const refresh = () => { setTick(tick + 1); setMessage("Refreshed"); };
  // Alerts and tablespaces are in the rail on a wide screen, and tabs on a narrower one.
  const show = (id: "alerts" | "spaces") => (wide ? document.getElementById(`console-${id}`)?.focus() : setTab(id));
  const lists = {
    alerts: <DataTable label="Alerts" columns={ALERTS} rows={data.alerts} rowId={(a) => a.at} />,
    spaces: <DataTable label="Tablespaces" columns={SPACES} rows={data.spaces} rowId={(s) => s.name} />,
    hosts: <DataTable label="Hosts" columns={HOSTS} rows={data.hosts} rowId={(h) => h.name} />,
    groups: <DataTable label="Disk groups" columns={GROUPS} rows={data.groups} rowId={(g) => g.name} />,
    jobs: <DataTable label="Jobs" columns={JOBS} rows={data.jobs} rowId={(j) => j.name} />,
  };
  const commands: CommandGroup[] = [
    { label: "Actions", items: [
      { id: "refresh", label: "Refresh now", run: refresh },
      { id: "pause", label: auto ? "Pause updates" : "Resume updates", run: () => setAuto(!auto) },
      { id: "backup", label: "Start backup", run: () => setBackup((b) => b ?? 0) },
    ] },
    { label: "Go to", items: destinations().map((d) => ({ id: d.label, label: d.label, run: d.open })) },
    { label: "Open database", items: TREE.flatMap((g) => g.items.map((i) => ({ id: i.name, label: i.name, keywords: g.group, hint: g.group, run: () => open(i.name) }))) },
  ];

  return (
    <AppShell>
      <AppHeader>
        <SiteMenu />
        <AppBrand name="ALTERBYTE" logo={<Wordmark />} title="Database Operations" />
        <CommandPalette groups={commands} trigger={<SearchButton />} />
        <span className="ab-header-end">
          <span>Signed in as <b>dba.ops</b></span>
          <ThemeSwitch />
          <DensitySwitch />
        </span>
      </AppHeader>
      <ObjectHeader title={target} status={<Badge tone={tone}>{tone === "ok" ? "UP" : tone === "warning" ? "UP, WARNINGS" : "UP, CRITICAL"}</Badge>}
        facts={[{ label: "Role", value: target.includes("DR") ? "Standby" : "Primary" }, { label: "Version", value: "19.24" }, { label: "Nodes", value: "8 of 8 up" }, { label: "Up since", value: "14 Nov, 02:10" }]}>
        <Select aria-label="Time range" value={range} onChange={(e) => setRange(e.target.value as keyof typeof RANGES)}>{Object.keys(RANGES).map((r) => <option key={r} value={r}>Last {r}</option>)}</Select>
        <Button onClick={() => setAuto(!auto)}>{auto ? "Pause" : "Resume"}</Button>
        <Button onClick={refresh}>Refresh</Button>
        <Menu>
          <MenuTrigger>Actions</MenuTrigger>
          <MenuContent align="end">
            <MenuItem disabled={backup !== undefined} onClick={() => setBackup(0)}>Start backup</MenuItem>
            <MenuItem onClick={() => toast({ title: "Statistics job queued (demo only)" })}>Gather statistics</MenuItem>
            <MenuSeparator />
            <MenuItem danger onClick={() => toast({ title: "Shutdown is blocked in this demo", tone: "critical" })}>Shut down</MenuItem>
          </MenuContent>
        </Menu>
        {backup !== undefined && <Progress className="console-progress" label="Backup" value={backup} />}
      </ObjectHeader>
      <AppBody>
        <Sidebar aria-label="Databases"><Tree label="Databases" nodes={NODES} selected={target} searchable searchPlaceholder="Filter databases..." onSelect={open} /></Sidebar>
        <Main>
          <StatStrip>
            <StatGroup title="Load">
              <Stat label="CPU" value={cpu.toFixed(0)} unit="%" tone={cpu >= 92 ? "critical" : cpu >= 85 ? "warning" : undefined} />
              <Stat label="Active sessions" value={active} unit={`/ ${CORES} cores`} tone={active > CORES ? "warning" : undefined} />
              <Stat label="Transactions" value={int(last(data.tps))} unit="/s" />
              <Stat label="Response p95" value={last(data.p95).toFixed(1)} unit="ms" />
            </StatGroup>
            <StatGroup title="Sessions">
              <Stat label="Connected" value={data.sessions.length} unit="/ 1,200" />
              <Stat label="Blocked" value={blocked.length} tone={blocked.length ? "critical" : undefined} onOpen={blocked.length ? () => setTab("locks") : undefined} />
              <Stat label="Alerts, critical" value={count("critical")} tone={count("critical") ? "critical" : undefined} onOpen={count("critical") ? () => show("alerts") : undefined} />
              <Stat label="Alerts, warning" value={count("warning")} tone={count("warning") ? "warning" : undefined} onOpen={count("warning") ? () => show("alerts") : undefined} />
            </StatGroup>
            <StatGroup title="I/O and memory">
              <Stat label="Read" value={int(last(data.read))} unit="MB/s" />
              <Stat label="Write" value={int(last(data.write))} unit="MB/s" />
              <Stat label="Cache hit" value="99.2" unit="%" />
              <Stat label="Data used" value={(data.spaces.reduce((a, s) => a + s.used, 0) / 1000).toFixed(2)} unit="TB" />
            </StatGroup>
            <StatGroup title="Protection and space">
              <Stat label={`${fullest.name} full`} value={fullest.pct.toFixed(1)} unit="%" tone={fullest.pct >= 92 ? "critical" : fullest.pct >= 80 ? "warning" : undefined} onOpen={fullest.pct >= 80 ? () => show("spaces") : undefined} />
              <Stat label="Standby lag" value={tone === "ok" ? 0 : 42} unit="s" tone={tone === "ok" ? undefined : "warning"} />
              <Stat label="Last backup" value="4.7" unit="h ago" />
            </StatGroup>
          </StatStrip>
          <div className="console">
            <Resizable label="Room for the sessions" direction="vertical" defaultSize={54} min={20} max={80}>
              <PanelGrid className="console-top">
                <TimeChartPanel span={6} title="Active sessions" note="average, by wait class" stacked digits={1} times={times} series={data.activity} limit={{ value: CORES, name: "CPU cores" }} formatTick={(t) => t.slice(0, 5)} />
                <TimeChartPanel span={3} title="Throughput" note="MB/s" unit=" MB/s" times={times} series={throughput} formatTick={(t) => t.slice(0, 5)} />
                <TimeChartPanel span={3} title="Response time" note="p95, ms" unit=" ms" digits={1} times={times} series={response} formatTick={(t) => t.slice(0, 5)} />

                <Panel className="console-sql" span={wide ? 5 : 8} title="Top SQL" note="share of database time"><DataTable label="Top SQL" columns={topSql} rows={data.topSql} rowId={(q) => q.id} /></Panel>
                <Panel span={wide ? 3 : 4} title="Wait events" note="in the time range"><DataTable label="Wait events" columns={WAITS} rows={data.waits} rowId={(w) => w.event} /></Panel>
                {wide && (
                  <div className="console-stack">
                    <Panel title="Hosts" note={`${data.hosts.length} nodes`}>{lists.hosts}</Panel>
                    <Panel title="Disk groups" note="shared storage">{lists.groups}</Panel>
                  </div>
                )}
              </PanelGrid>

              <Tabs framed value={tab} onValueChange={(v) => setTab(String(v))}>
                <TabList aria-label="Workbench">
                  <Tab value="sessions">Sessions ({data.sessions.length})</Tab><Tab value="locks">Lock waits ({blocked.length})</Tab>
                  {!wide && <><Tab value="alerts">Alerts ({data.alerts.length})</Tab><Tab value="spaces">Tablespaces</Tab><Tab value="hosts">Hosts</Tab><Tab value="groups">Disk groups</Tab><Tab value="jobs">Jobs</Tab></>}
                  <Tab value="parameters">Parameters</Tab>
                </TabList>
                <TabPanel value="sessions">
                  <DataGrid key={target} label="Sessions" columns={sessionColumns} rows={data.sessions} rowId={(s) => String(s.sid)} selectable defaultSort={{ id: "cpu", desc: true }} searchPlaceholder="Filter: SID, user, SQL ID, wait..."
                    actions={(rows, clear) => (
                      <>
                        <Button disabled={!rows.length} onClick={() => { toast({ title: `Trace: ${rows.map((r) => r.sid).join(", ")} (demo only)`, tone: "ok" }); clear(); }}>Trace</Button>
                        <EndSessions rows={rows} onDone={clear} />
                      </>
                    )} />
                </TabPanel>
                <TabPanel value="locks">{locks.length ? <DataTable label="Lock waits" columns={lockColumns} rows={locks} rowId={(l) => String(l.s.sid)} /> : <EmptyState title="No lock waits">No session is waiting for a lock.</EmptyState>}</TabPanel>
                {!wide && NARROW_TABS.map((id) => <TabPanel key={id} value={id}>{lists[id as keyof typeof lists]}</TabPanel>)}
                <TabPanel value="parameters"><DataTable label="Parameters" columns={PARAMS} rows={PARAMETERS} rowId={(p) => p[0]} /></TabPanel>
              </Tabs>
            </Resizable>

            {wide && (
              <div className="console-rail">
                <Panel id="console-alerts" tabIndex={-1} title="Alerts" note={`${data.alerts.length} today`}>{lists.alerts}</Panel>
                <Panel id="console-spaces" tabIndex={-1} title="Tablespaces" note="fullest first">{lists.spaces}</Panel>
                <Panel title="Jobs" note="today">{lists.jobs}</Panel>
              </div>
            )}
          </div>
        </Main>
      </AppBody>
      <Drawer open={sessionOpen} onOpenChange={setSessionOpen} title={session ? `Session ${session.sid}` : "Session"} description={session ? `${session.user} on ${session.machine}, ${session.program}` : undefined}
        footer={<Button onClick={() => { toast({ title: `Trace: ${session?.sid} (demo only)`, tone: "ok" }); setSessionOpen(false); }}>Trace session</Button>}>
        {session && <DataTable label="Session figures" rowId={(r) => r[0]} columns={[{ id: "n", header: "Figure", value: (r: string[]) => r[0] }, { id: "v", header: "Value", value: (r: string[]) => r[1] }]}
          rows={[["Status", session.status], ["Module", session.module], ["SQL ID", session.sql || "none"], ["Wait event", session.wait], ["Seconds", int(session.secs)], ["CPU %", session.cpu.toFixed(1)], ["Logical reads", int(session.reads)], ["Memory, MB", session.mem.toFixed(1)]]} />}
      </Drawer>
      <Toaster />
      <StatusBar><span role="status">{message}</span><span>Simulated data</span><span style={{ marginLeft: "auto" }}>{auto ? `Updates every ${SAMPLE_SECONDS} s` : "Paused"}</span><span>Last sample {clock(now)}</span></StatusBar>
    </AppShell>
  );
}
