import { useEffect, useMemo, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { AppBody, AppHeader, AppShell, Main, Sidebar, StatusBar } from "../../registry/alterbyte/app-shell";
import { Badge } from "../../registry/alterbyte/badge";
import { Button } from "../../registry/alterbyte/button";
import { DensitySwitch } from "../../registry/alterbyte/density";
import { Input, Select } from "../../registry/alterbyte/form";
import { Chart, Spark } from "./chart";
import { CORES, PARAMETERS, SAMPLE_SECONDS, TREE, load, toneOf, type Data, type Tone } from "./data";
import "./console.css";

const int = (v: number) => Math.round(v).toLocaleString("en-US");
const short = (v: number) => (v >= 1e6 ? `${(v / 1e6).toFixed(1)}M` : v >= 1e4 ? `${(v / 1e3).toFixed(0)}K` : int(v));
const severity = (pct: number): Tone => (pct >= 92 ? "critical" : pct >= 82 ? "warning" : "ok");
const COLORS = ["var(--s1)", "var(--s2)", "var(--s3)", "var(--s4)", "var(--s5)"];
const TONE_NAME: Record<Tone, string> = { ok: "Up", warning: "Warning", critical: "Critical" };

const Dot = ({ tone, label = TONE_NAME[tone] }: { tone: Tone; label?: string }) => <span className="con-dot" data-tone={tone} role="img" aria-label={label}>{tone === "ok" ? "✓" : "!"}</span>;
const State = ({ tone, children }: { tone: Tone | "idle"; children: ReactNode }) => <span className="st" data-tone={tone}>{tone !== "idle" && <span aria-hidden="true">{tone === "ok" ? "●" : "▲"}</span>}{children}</span>;
const Meter = ({ pct }: { pct: number }) => <span className="con-meter" data-tone={severity(pct)}><span className="track"><i style={{ width: `${pct}%` }} /></span><span>{pct.toFixed(1)}%</span></span>;

function Panel({ title, note, action, span, children }: { title: string; note?: string; action?: ReactNode; span?: number; children: ReactNode }) {
  return (
    <section className="con-panel" aria-label={title} style={span ? { gridColumn: `span ${span}` } : undefined}>
      <header><h2>{title}</h2>{note && <small>{note}</small>}{action && <span className="con-push">{action}</span>}</header>
      {children}
    </section>
  );
}

type Col<T> = { head: string; cell: (row: T) => ReactNode; cls?: string; style?: CSSProperties };
function Table<T>({ label, cols, rows, id }: { label: string; cols: Col<T>[]; rows: T[]; id: (row: T) => string }) {
  return (
    <div className="con-scroll" tabIndex={0} role="group" aria-label={`${label}, table`}>
      <table className="con-table">
        <thead><tr>{cols.map((c) => <th key={c.head} className={c.cls?.replace("mono", "").replace("cut", "")} style={c.style}>{c.head}</th>)}</tr></thead>
        <tbody>{rows.map((r) => <tr key={id(r)}>{cols.map((c) => <td key={c.head} className={c.cls}>{c.cell(r)}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

function ChartPanel({ title, note, span, ...chart }: { title: string; note: string; span: number } & Omit<Parameters<typeof Chart>[0], "label" | "table">) {
  const [table, setTable] = useState(false);
  return (
    <Panel title={title} note={note} span={span} action={<Button variant="ghost" aria-pressed={table} aria-label={`${title}: show as table`} onClick={() => setTable(!table)}>{table ? "Chart" : "Table"}</Button>}>
      <Chart label={title} table={table} {...chart} />
    </Panel>
  );
}

type Session = Data["sessions"][number];
const SESSION_COLS: { key: keyof Session; head: string; num?: boolean; mono?: boolean; show?: (s: Session) => ReactNode }[] = [
  { key: "sid", head: "SID", num: true, show: (s) => s.sid }, { key: "serial", head: "Serial", num: true, show: (s) => s.serial }, { key: "user", head: "User" },
  { key: "status", head: "Status", show: (s) => <State tone={s.status === "BLOCKED" ? "critical" : s.status === "ACTIVE" ? "ok" : "idle"}>{s.status}</State> },
  { key: "program", head: "Program" }, { key: "machine", head: "Machine" }, { key: "module", head: "Module" }, { key: "sql", head: "SQL ID", mono: true },
  { key: "wait", head: "Wait event" }, { key: "cls", head: "Class" }, { key: "secs", head: "Secs", num: true, show: (s) => int(s.secs) }, { key: "cpu", head: "CPU %", num: true, show: (s) => s.cpu.toFixed(1) },
  { key: "reads", head: "Log. reads", num: true, show: (s) => short(s.reads) }, { key: "phys", head: "Phys. reads", num: true, show: (s) => short(s.phys) }, { key: "mem", head: "Mem MB", num: true, show: (s) => s.mem.toFixed(1) },
];

function Sessions({ rows, onMessage }: { rows: Session[]; onMessage: (m: string) => void }) {
  const [sort, setSort] = useState<{ key: keyof Session; down: boolean }>({ key: "cpu", down: true });
  const [find, setFind] = useState("");
  const [status, setStatus] = useState("All");
  const [picked, setPicked] = useState<Set<number>>(new Set());
  const shown = useMemo(() => rows
    .filter((r) => (status === "All" || r.status === status) && `${r.sid} ${r.user} ${r.program} ${r.machine} ${r.module} ${r.sql} ${r.wait}`.toLowerCase().includes(find.toLowerCase()))
    .sort((a, b) => { const [x, y] = [a[sort.key], b[sort.key]]; return (typeof x === "number" ? x - (y as number) : x.localeCompare(y as string)) * (sort.down ? -1 : 1); }), [rows, find, status, sort]);
  const chosen = shown.filter((r) => picked.has(r.sid));
  const all = shown.length > 0 && chosen.length === shown.length;
  const act = (what: string) => { onMessage(`${what}: ${chosen.map((r) => r.sid).join(", ")} (demo only)`); setPicked(new Set()); };
  return (
    <>
      <div className="con-bar">
        <Input aria-label="Filter sessions" placeholder="Filter: SID, user, SQL ID, wait..." value={find} onChange={(e) => setFind(e.target.value)} />
        <Select aria-label="Session status" style={{ width: "auto" }} value={status} onChange={(e) => setStatus(e.target.value)}>{["All", "ACTIVE", "BLOCKED", "INACTIVE"].map((s) => <option key={s}>{s}</option>)}</Select>
        <Button disabled={!chosen.length} onClick={() => act("Trace started")}>Trace</Button>
        <Button disabled={!chosen.length} onClick={() => act("Sessions ended")}>End session</Button>
        <span className="count">{chosen.length} selected, {shown.length} of {rows.length} rows</span>
      </div>
      <div className="con-scroll" tabIndex={0} role="group" aria-label="Sessions, table">
        <table className="con-table con-grid">
          <thead><tr>
            <th className="pickcell"><label><input type="checkbox" aria-label="Select all rows" checked={all} ref={(e) => { if (e) e.indeterminate = !all && chosen.length > 0; }} onChange={() => setPicked(all ? new Set() : new Set(shown.map((r) => r.sid)))} /></label></th>
            {SESSION_COLS.map((c) => { const on = sort.key === c.key; return <th key={c.key} className={c.num ? "num" : undefined} aria-sort={on ? (sort.down ? "descending" : "ascending") : undefined}><button type="button" onClick={() => setSort({ key: c.key, down: on ? !sort.down : !!c.num })}>{c.head}{on && <span aria-hidden="true">{sort.down ? " ▾" : " ▴"}</span>}</button></th>; })}
          </tr></thead>
          <tbody>{shown.map((r) => (
            <tr key={r.sid} data-picked={picked.has(r.sid) || undefined}>
              <td className="pickcell"><label><input type="checkbox" aria-label={`Select session ${r.sid}`} checked={picked.has(r.sid)} onChange={() => setPicked((p) => { const next = new Set(p); if (!next.delete(r.sid)) next.add(r.sid); return next; })} /></label></td>
              {SESSION_COLS.map((c) => <td key={c.key} className={c.num ? "num" : c.mono ? "mono" : undefined}>{c.show ? c.show(r) : (r[c.key] as string)}</td>)}
            </tr>
          ))}</tbody>
        </table>
      </div>
    </>
  );
}

const TABS = ["Sessions", "Lock waits", "Parameters"] as const;
function Workbench({ data, onMessage }: { data: Data; onMessage: (m: string) => void }) {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Sessions");
  const locks = data.sessions.filter((s) => s.status === "BLOCKED");
  const holders = data.sessions.filter((s) => s.status === "ACTIVE");
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const move = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!move) return;
    const i = (TABS.indexOf(tab) + move + TABS.length) % TABS.length;
    setTab(TABS[i]);
    (e.currentTarget.children[i] as HTMLElement).focus();
  };
  return (
    <section className="con-panel" aria-label="Workbench" style={{ gridColumn: "span 12" }}>
      <header><div className="con-tabs" role="tablist" aria-label="Workbench" onKeyDown={onKey}>
        {TABS.map((t) => <button key={t} id={`tab-${t}`} type="button" role="tab" aria-selected={t === tab} aria-controls="workbench" tabIndex={t === tab ? 0 : -1} onClick={() => setTab(t)}>{t}{t === "Sessions" ? ` (${data.sessions.length})` : t === "Lock waits" ? ` (${locks.length})` : ""}</button>)}
      </div></header>
      <div id="workbench" role="tabpanel" aria-labelledby={`tab-${tab}`} style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0 }}>
        {tab === "Sessions" && <Sessions rows={data.sessions} onMessage={onMessage} />}
        {tab === "Lock waits" && (locks.length ? <Table label="Lock waits" rows={locks} id={(r) => String(r.sid)} cols={[
          { head: "Waiting SID", cell: (r) => r.sid, cls: "num" }, { head: "User", cell: (r) => r.user }, { head: "Held by SID", cell: (r) => holders[r.sid % holders.length]?.sid, cls: "num" }, { head: "Event", cell: (r) => r.wait }, { head: "Module", cell: (r) => r.module }, { head: "SQL ID", cell: (r) => r.sql, cls: "mono" }, { head: "Waiting, s", cell: (r) => int(r.secs), cls: "num" }]} />
          : <p style={{ margin: 8 }}>No session is waiting for a lock.</p>)}
        {tab === "Parameters" && <Table label="Parameters" rows={PARAMETERS} id={(r) => r[0]} cols={[{ head: "Name", cell: (r) => r[0], cls: "mono" }, { head: "Value", cell: (r) => r[1] }, { head: "Default", cell: (r) => r[2] }, { head: "Changed", cell: (r) => (r[1] === r[2] ? "" : "changed") }, { head: "Dynamic", cell: (r) => r[3] }]} />}
      </div>
    </section>
  );
}

function Tree({ target, onSelect }: { target: string; onSelect: (t: string) => void }) {
  const [find, setFind] = useState("");
  const [closed, setClosed] = useState<string[]>([]);
  return (
    <>
      <Input aria-label="Filter databases" placeholder="Filter databases..." value={find} onChange={(e) => setFind(e.target.value)} />
      <nav className="con-tree" aria-label="Databases">
        {TREE.map((g) => {
          const items = g.items.filter((i) => i.name.toLowerCase().includes(find.toLowerCase()));
          const open = !closed.includes(g.group);
          return items.length > 0 && (
            <div key={g.group}>
              <button type="button" className="group" aria-expanded={open} onClick={() => setClosed(open ? [...closed, g.group] : closed.filter((c) => c !== g.group))}><span aria-hidden="true">{open ? "▾" : "▸"}</span>{g.group}<span className="n">{items.length}</span></button>
              {open && <ul>{items.map((i) => <li key={i.name}><button type="button" aria-current={i.name === target ? "true" : undefined} onClick={() => onSelect(i.name)}><Dot tone={i.tone} />{i.name}</button></li>)}</ul>}
            </div>
          );
        })}
      </nav>
    </>
  );
}

const RANGES = { "15 min": 60, "1 hour": 240, "3 hours": 720 };
const START = 9 * 3600 + 42 * 60;
const clock = (s: number) => [s / 3600, (s / 60) % 60, s % 60].map((v) => String(Math.floor(v)).padStart(2, "0")).join(":");

export function Console() {
  const [target, setTarget] = useState("ERP-PROD-01");
  const [range, setRange] = useState<keyof typeof RANGES>("1 hour");
  const [tick, setTick] = useState(0);
  const [auto, setAuto] = useState(true);
  const [message, setMessage] = useState("Ready");
  useEffect(() => {
    if (!auto) return;
    const timer = setInterval(() => setTick((t) => t + 1), SAMPLE_SECONDS * 1000);
    return () => clearInterval(timer);
  }, [auto]);

  const samples = RANGES[range];
  const data = useMemo(() => load(target, tick, samples), [target, tick, samples]);
  const now = START + tick * SAMPLE_SECONDS;
  const times = useMemo(() => Array.from({ length: samples }, (_, i) => clock(now - (samples - 1 - i) * SAMPLE_SECONDS)), [samples, now]);
  const last = (v: number[]) => v[v.length - 1];
  const tone = toneOf(target);
  const count = (t: Tone) => data.alerts.filter((a) => a.tone === t).length;
  const active = data.sessions.filter((s) => s.status !== "INACTIVE").length;
  const blocked = data.sessions.filter((s) => s.status === "BLOCKED").length;
  const usedTb = data.spaces.reduce((a, s) => a + s.used, 0) / 1000;
  const fullest = data.spaces[0];

  const kpis: { name: string; value: string; unit?: string; trend?: number[]; tone?: Tone }[] = [
    { name: "CPU", value: last(data.cpu).toFixed(0), unit: "%", trend: data.cpu, tone: severity(last(data.cpu)) },
    { name: "Active sessions", value: String(active), unit: `/ ${CORES} cores`, tone: active > CORES ? "warning" : undefined },
    { name: "Blocked", value: String(blocked), tone: blocked ? "critical" : undefined },
    { name: "Sessions", value: String(data.sessions.length), unit: "/ 1,200" },
    { name: "Transactions", value: int(last(data.tps)), unit: "/s", trend: data.tps },
    { name: "Response p95", value: last(data.p95).toFixed(1), unit: "ms", trend: data.p95 },
    { name: "Read", value: int(last(data.read)), unit: "MB/s", trend: data.read },
    { name: "Write", value: int(last(data.write)), unit: "MB/s", trend: data.write },
    { name: "Cache hit", value: "99.2", unit: "%" },
    { name: "Data used", value: usedTb.toFixed(2), unit: "TB" },
    { name: `Fullest: ${fullest.name}`, value: fullest.pct.toFixed(1), unit: "%", tone: severity(fullest.pct) },
    { name: "Standby lag", value: tone === "ok" ? "0" : "42", unit: "s", tone: tone === "ok" ? undefined : "warning" },
    { name: "Last backup", value: "4.7", unit: "h ago" },
  ];

  return (
    <AppShell className="con">
      <AppHeader>
        <span className="con-brand">ALTERBYTE <span>Database Operations</span></span>
        <span className="con-push">Signed in as <b>dba.ops</b></span>
        <DensitySwitch />
        <Button variant="ghost" onClick={() => { location.hash = "components"; }}>Components</Button>
      </AppHeader>
      <section className="con-target" aria-label="Selected database">
        <h1>{target}</h1>
        <Badge tone={tone}>{tone === "ok" ? "UP" : tone === "warning" ? "UP, WARNINGS" : "UP, CRITICAL"}</Badge>
        <dl>
          {[["Role", target.includes("DR") ? "Standby" : "Primary"], ["Version", "19.24"], ["Nodes", "8 of 8 up"], ["Up since", "14 Nov, 02:10"], ["Alerts", `${count("critical")} critical, ${count("warning")} warning`]].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
        <div className="con-tools">
          <Select aria-label="Time range" value={range} onChange={(e) => setRange(e.target.value as keyof typeof RANGES)}>{Object.keys(RANGES).map((r) => <option key={r} value={r}>Last {r}</option>)}</Select>
          <Button aria-pressed={auto} onClick={() => setAuto(!auto)}>{auto ? "Pause" : "Resume"}</Button>
          <Button onClick={() => { setTick(tick + 1); setMessage("Refreshed"); }}>Refresh</Button>
        </div>
      </section>
      <section aria-label="Key figures"><dl className="con-kpis">
        {kpis.map((k) => <div key={k.name} data-tone={k.tone}><dt>{k.name}</dt><dd>{k.value}<small>{k.unit}</small></dd>{k.trend && <Spark values={k.trend.slice(-40)} width={36} height={16} />}</div>)}
      </dl></section>
      <AppBody>
        <Sidebar aria-label="Databases"><Tree target={target} onSelect={(t) => { setTarget(t); setMessage(`Opened ${t}`); }} /></Sidebar>
        <Main>
          <ChartPanel span={6} title="Active sessions" note="average, by wait class" stacked times={times} unit="" digits={1} limit={{ value: CORES, name: "CPU cores" }} series={data.activity.map((s, i) => ({ ...s, color: COLORS[i] }))} />
          <ChartPanel span={3} title="Throughput" note="MB/s" times={times} unit=" MB/s" series={[{ name: "Read", color: COLORS[0], values: data.read }, { name: "Write", color: COLORS[1], values: data.write }]} />
          <ChartPanel span={3} title="Response time" note="p95, ms" times={times} unit=" ms" digits={1} series={[{ name: "p95", color: COLORS[0], values: data.p95 }]} />

          <Panel span={5} title="Top SQL" note="share of database time">
            <Table label="Top SQL" rows={data.topSql} id={(q) => q.id} cols={[
              { head: "SQL ID", cell: (q) => q.id, cls: "mono" }, { head: "Load", cell: (q) => <span className="con-meter" ><span className="track" style={{ background: "none" }}><i style={{ width: `${(q.load / data.topSql[0].load) * 100}%` }} /></span><span>{q.load.toFixed(1)}%</span></span>, style: { minWidth: 96 } },
              { head: "Execs", cell: (q) => short(q.execs), cls: "num" }, { head: "Avg s", cell: (q) => q.avg.toFixed(3), cls: "num" }, { head: "Rows", cell: (q) => short(q.rows), cls: "num" }, { head: "Plan", cell: (q) => (q.change ? <State tone="warning">New</State> : "Same") }, { head: "Statement", cell: (q) => <span title={q.text}>{q.text}</span>, cls: "mono cut" }]} />
          </Panel>
          <Panel span={3} title="Wait events" note="in the time range">
            <Table label="Wait events" rows={data.waits} id={(w) => w.event} cols={[
              { head: "Event", cell: (w) => w.event, cls: "cut" }, { head: "Time s", cell: (w) => int(w.time), cls: "num" }, { head: "%", cell: (w) => w.pct.toFixed(1), cls: "num" }, { head: "Avg ms", cell: (w) => w.avg?.toFixed(1) ?? "", cls: "num" }]} />
          </Panel>
          <div className="con-stack">
          <Panel title="Hosts" note={`${data.hosts.length} nodes`}>
            <Table label="Hosts" rows={data.hosts} id={(h) => h.name} cols={[
              { head: "Host", cell: (h) => h.name }, { head: "CPU", cell: (h) => <Meter pct={h.cpu} />, style: { width: "28%" } }, { head: "Trend", cell: (h) => <Spark values={h.trend} width={44} height={13} />, cls: "wide" }, { head: "Memory", cell: (h) => <Meter pct={h.mem} />, style: { width: "28%" } }, { head: "Load", cell: (h) => h.load.toFixed(1), cls: "num" }, { head: "Disk ms", cell: (h) => h.disk.toFixed(1), cls: "num" }]} />
          </Panel>
          <Panel title="Disk groups" note="shared storage">
            <Table label="Disk groups" rows={data.groups} id={(g) => g.name} cols={[
              { head: "Group", cell: (g) => g.name }, { head: "Used", cell: (g) => <Meter pct={g.pct} />, style: { width: "40%" } }, { head: "Total TB", cell: (g) => g.total, cls: "num" }, { head: "Free TB", cell: (g) => (g.total * (1 - g.pct / 100)).toFixed(1), cls: "num" }, { head: "Disks", cell: (g) => g.disks, cls: "num" }]} />
          </Panel>
          </div>

          <Workbench key={target} data={data} onMessage={setMessage} />

          <div className="con-rail">
            <Panel title="Alerts" note={`${data.alerts.length} today`}>
              <Table label="Alerts" rows={data.alerts} id={(a) => a.at} cols={[{ head: "Level", cell: (a) => <Dot tone={a.tone} label={a.tone === "ok" ? "Info" : TONE_NAME[a.tone]} /> }, { head: "Time", cell: (a) => a.at }, { head: "Message", cell: (a) => <span title={a.text}>{a.text}</span>, cls: "cut", style: { width: "100%" } }]} />
            </Panel>
            <Panel title="Tablespaces" note="fullest first">
              <Table label="Tablespaces" rows={data.spaces} id={(s) => s.name} cols={[{ head: "Name", cell: (s) => s.name }, { head: "Used", cell: (s) => <Meter pct={s.pct} />, style: { width: "50%" } }, { head: "GB", cell: (s) => int(s.size), cls: "num" }, { head: "Full in", cell: (s) => (s.days === null ? "" : s.days > 365 ? "> 1 y" : `${s.days} d`), cls: "num" }]} />
            </Panel>
            <Panel title="Jobs" note="today">
              <Table label="Jobs" rows={data.jobs} id={(j) => j.name} cols={[{ head: "Job", cell: (j) => j.name }, { head: "State", cell: (j) => <State tone={j.state === "FAILED" ? "critical" : j.state === "WAITING" ? "idle" : "ok"}>{j.state}</State> }, { head: "Start", cell: (j) => j.start, cls: "num" }, { head: "Min", cell: (j) => (j.state === "WAITING" ? "" : j.mins), cls: "num" }]} />
            </Panel>
          </div>
        </Main>
      </AppBody>
      <StatusBar><span role="status">{message}</span><span>Simulated data</span><span className="con-push">{auto ? `Updates every ${SAMPLE_SECONDS} s` : "Paused"}</span><span>Last sample {clock(now)}</span></StatusBar>
    </AppShell>
  );
}
