// Dashboard-2, an operations desk: a sidebar menu with the incident, the logs and the files. All data is made up.
import { useState, type ReactNode } from "react";
import { AppBody, Main } from "../registry/alterbyte/app-shell";
import { CollapsibleSidebar } from "../registry/alterbyte/sidebar";
import { Avatar } from "../registry/alterbyte/avatar";
import { Badge } from "../registry/alterbyte/badge";
import { BarChartPanel } from "../registry/alterbyte/bar-chart";
import { Breadcrumb, BreadcrumbItem } from "../registry/alterbyte/breadcrumb";
import { Button } from "../registry/alterbyte/button";
import { Attachment, Message, MessageScroller } from "../registry/alterbyte/chat";
import { CodeBlock } from "../registry/alterbyte/code-block";
import { ContextMenu } from "../registry/alterbyte/context-menu";
import { DataTable, type Column } from "../registry/alterbyte/data-table";
import { ConfirmDialog } from "../registry/alterbyte/dialog";
import { Drawer } from "../registry/alterbyte/drawer";
import { EmptyState } from "../registry/alterbyte/empty-state";
import { Input, InputGroup } from "../registry/alterbyte/form";
import { Item, ItemList, Marker } from "../registry/alterbyte/item-list";
import { MenuItem } from "../registry/alterbyte/menu";
import { ObjectHeader } from "../registry/alterbyte/object-header";
import { Panel, PanelGrid } from "../registry/alterbyte/panel";
import { Questionnaire, type Question } from "../registry/alterbyte/questionnaire";
import { Resizable } from "../registry/alterbyte/resizable";
import { ListSelect } from "../registry/alterbyte/select";
import { StatusDot, StatusText } from "../registry/alterbyte/status";
import { TimeChartPanel } from "../registry/alterbyte/time-chart";
import { toast } from "../registry/alterbyte/toast";
import { Toggle, ToggleGroup } from "../registry/alterbyte/toggle";
import { Trace, type TraceStep } from "../registry/alterbyte/trace";
import { Tree, type TreeNode } from "../registry/alterbyte/tree";
import { Screen } from "./screen";

const Facts = ({ items }: { items: [string, ReactNode][] }) => (
  <dl className="sample-facts">{items.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
);

/* ---- Incident ---- */

const STEPS: TraceStep[] = [
  { id: "1", title: "Alert raised", description: "db-02 stopped answering", meta: "09:10" },
  { id: "2", title: "On-call paged", meta: "09:11", defaultOpen: true, detail: "Budi Santoso answered after 40 seconds. Siti Rahma joined at 09:14." },
  { id: "3", title: "Log collected", meta: "09:13", defaultOpen: true, detail: <CodeBlock title="db-02.log" lineNumbers highlight={[2]} code={"09:09:58 LOG  checkpoint starting\n09:10:02 FATAL  could not write: No space left on device\n09:10:02 LOG  shutting down"} /> },
  { id: "4", title: "Free disk space", status: "running", description: "removing old archives", meta: "6 min" },
  { id: "5", title: "Start the database", status: "pending" },
  { id: "6", title: "Check replication", status: "pending" },
  { id: "7", title: "Move read traffic back", status: "pending" },
  { id: "8", title: "Write the report", status: "pending" },
];
const TALK = [
  { author: "Budi Santoso", time: "09:12", text: "The disk of db-02 is full. Archive logs were not removed since Sunday." },
  { author: "Siti Rahma", time: "09:15", text: "Primary is fine. I moved the read traffic off db-02." },
  { author: "Budi Santoso", time: "09:17", text: "Removing archives older than 7 days. They are on the backup server already." },
  { author: "Agus Wijaya", time: "09:19", text: "No network trouble seen. The links between the sites are clean." },
  { author: "Siti Rahma", time: "09:22", text: "Reports run slower while only the primary answers. I told the finance team." },
  { author: "Budi Santoso", time: "09:26", text: "40 GB free so far. Starting the database when it passes 80 GB." },
];
const DISK = [93, 95, 97, 98, 99, 100, 100, 99, 97, 95, 92, 89, 86, 83];
const RELATED = [
  { at: "09:02", text: "db-02 disk 95% full", tone: "warning" },
  { at: "09:10", text: "db-02 not reachable", tone: "critical" },
  { at: "09:11", text: "Replication stopped", tone: "critical" },
  { at: "09:14", text: "Primary CPU 82%", tone: "warning" },
  { at: "09:18", text: "Report queue is long", tone: "warning" },
] as const;
const ON_CALL = [["Budi Santoso", "Database, first line"], ["Siti Rahma", "Database, second line"], ["Agus Wijaya", "Network"], ["Dewi Lestari", "Tells the users"]] as const;
const QUESTIONS: Question[] = [
  { name: "cause", prompt: "What was the cause?", choices: [{ value: "disk", label: "Disk full" }, { value: "change", label: "A change" }, { value: "other", label: "Something else" }] },
  { name: "hit", prompt: "Who noticed it?", multiple: true, choices: [{ value: "staff", label: "Staff" }, { value: "customers", label: "Customers" }] },
  { name: "note", prompt: "What would have prevented it?", optional: true },
];

function Incident() {
  const [sent, setSent] = useState<string[]>([]);
  const [closed, setClosed] = useState(false);
  const [report, setReport] = useState(0);
  return (
    <>
      <ObjectHeader title="INC-0042: db-02 is down" status={<Badge tone={closed ? "ok" : "critical"}>{closed ? "RESOLVED" : "OPEN"}</Badge>} facts={[{ label: "Since", value: "09:10" }, { label: "Severity", value: "2" }]}>
        <ConfirmDialog title="Resolve this incident?" description="The on-call people are told it is over." confirmLabel="Resolve" trigger={<Button variant="primary" disabled={closed}>Resolve</Button>}
          onConfirm={() => { setClosed(true); toast({ title: "Incident resolved (demo only)", tone: "ok" }); }} />
      </ObjectHeader>
          <PanelGrid className="sample-incident">
            <div className="sample-stack sample-steps">
              <Panel title="Steps" note="4 to go"><div className="ab-scroll" tabIndex={0} role="region" aria-label="Steps, list"><Trace label="Steps" steps={STEPS} /></div></Panel>
              <TimeChartPanel title="Disk used, db-02" note="percent" times={DISK.map((_, i) => `09:${String(i * 2).padStart(2, "0")}`)} series={[{ name: "Used", values: DISK }]} limit={{ name: "Alert", value: 90 }} />
            </div>
            <Panel span={5} title="Discussion">
              <MessageScroller label="Discussion">
                <Marker variant="separator">Today</Marker>
                {TALK.map((m) => <Message key={m.time} author={m.author} time={m.time} avatar={<Avatar name={m.author} />}>{m.text}</Message>)}
                <Attachment name="db-02.log" size="24 KB" />
                {sent.map((text, i) => <Message key={i} author="You" own>{text}</Message>)}
              </MessageScroller>
              <form className="sample-send" onSubmit={(e) => {
                e.preventDefault();
                const field = e.currentTarget.elements.namedItem("text") as HTMLInputElement;
                if (field.value.trim()) setSent([...sent, field.value.trim()]);
                field.value = "";
              }}>
                <InputGroup name="text" aria-label="Message" placeholder="Write a message" autoComplete="off" end={<Button type="submit" variant="primary">Send</Button>} />
              </form>
            </Panel>
            <div className="sample-stack sample-side">
              <Questionnaire key={report} label="Closing report" questions={QUESTIONS} onSubmit={() => { toast({ title: "Report saved (demo only)", tone: "ok" }); setReport(report + 1); }} />
              <Panel title="On call" note="4">
                <ItemList aria-label="On call" className="ab-scroll">{ON_CALL.map(([name, role]) => <Item key={name} media={<Avatar name={name} />} title={name} description={role} />)}</ItemList>
              </Panel>
              <Panel className="sample-rest" title="Related alerts" note="today">
                <DataTable label="Related alerts" rows={[...RELATED]} rowId={(a) => a.text} columns={[{ id: "at", header: "Time", value: (a) => a.at, width: 60 }, { id: "text", header: "Alert", value: (a) => a.text, cell: (a) => <StatusText tone={a.tone}>{a.text}</StatusText> }]} />
              </Panel>
            </div>
          </PanelGrid>
    </>
  );
}

/* ---- Logs ---- */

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

function Logs() {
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
    <>
      <ObjectHeader title="Application logs" facts={[{ label: "Shown", value: `${shown.length} of ${LOGS.length}` }]}>
        <Input type="search" aria-label="Find in messages" placeholder="Find in messages..." value={find} onChange={(e) => setFind(e.target.value)} />
        <ToggleGroup aria-label="Level" value={[level]} onValueChange={(next) => setLevel((old) => next[0] ?? old)}>{["All", "ERROR", "WARN", "INFO"].map((o) => <Toggle key={o} value={o}>{o}</Toggle>)}</ToggleGroup>
        <ListSelect label="Source" options={["All", ...new Set(MESSAGES.map((m) => m[1]))].map((o) => ({ value: o, label: `Source: ${o}` }))} value={source} onValueChange={(next) => setSource(next ?? "All")} />
      </ObjectHeader>
      <PanelGrid className="sample-logs">
            <BarChartPanel span={12} title="Problems per hour" stacked categories={HOURS.map((h) => `${h}:00`)}
              series={(["ERROR", "WARN"] as const).map((l) => ({ name: l, color: l === "ERROR" ? "var(--ab-bar-crit)" : "var(--ab-bar-warn)", values: HOURS.map((h) => shown.filter((x) => x.hour === h && x.level === l).length) }))} />
            <Panel span={12} title="Lines" note="newest first"><DataTable label="Lines" rows={shown.slice(0, 200)} rowId={(l) => String(l.id)} columns={columns} empty="No line matches" /></Panel>
      </PanelGrid>
      <Drawer title={open ? `${open.level} at ${open.at}` : ""} open={!!open} onOpenChange={(o) => { if (!o) setOpen(undefined); }}>
        {open ? <Facts items={[["Source", open.source], ["Message", open.text], ["Line", open.id + 1]]} /> : null}
        {open ? <CodeBlock title="Raw line" wrap code={`${open.at} ${open.level.padEnd(5)} ${open.source}: ${open.text}`} /> : null}
      </Drawer>
    </>
  );
}

/* ---- Files: folders, contents and properties, with panes you can resize ---- */

type Item = { id: string; name: string; kind: "Folder" | "File"; size: string; changed: string; children: Item[] };
const item = (path: string, children?: Item[], size = ""): Item => ({ id: path, name: path.split("/").pop()!, kind: children ? "Folder" : "File", size, changed: `${String((path.length % 27) + 1).padStart(2, "0")} Dec`, children: children ?? [] });
const files = (dir: string, names: string[]) => names.map((n, i) => item(`${dir}/${n}`, undefined, `${((i + 2) * 37) % 900 + 4} KB`));
const ROOT = item("shared", [
  item("shared/finance", [item("shared/finance/2026", files("shared/finance/2026", ["budget.xlsx", "forecast.xlsx", "audit.pdf", "tax.pdf", "payroll.csv"])), item("shared/finance/2025", files("shared/finance/2025", ["closing.pdf", "ledger.csv"]))]),
  item("shared/infra", [item("shared/infra/network", files("shared/infra/network", ["topology.drawio", "vlan.csv", "firewall.conf"])), item("shared/infra/database", files("shared/infra/database", ["init.ora", "tnsnames.ora", "backup.sh"])), ...files("shared/infra", ["runbook.md"])]),
  item("shared/projects", [item("shared/projects/portal", files("shared/projects/portal", ["spec.docx", "plan.md"])), item("shared/projects/empty", [])]),
  ...files("shared", ["README.txt", "policy.pdf"]),
]);
const PREVIEW: Record<string, string> = {
  "init.ora": "db_name=ERPPROD\nmemory_target=8G\nprocesses=600\nopen_cursors=300", "backup.sh": "#!/bin/sh\nrman target / <<EOF\n  backup database plus archivelog;\nEOF",
  "vlan.csv": "id,name\n10,servers\n20,users\n30,voice", "firewall.conf": "allow tcp 10.20.0.0/16 -> 10.30.0.5:1521\ndeny  ip  any -> any", "README.txt": "Shared drive of the infrastructure team.",
};
const walk = (i: Item): Item[] => [i, ...i.children.flatMap(walk)];
const ALL = walk(ROOT);
const folders = (i: Item): TreeNode => ({ id: i.id, label: i.name, children: i.children.filter((c) => c.kind === "Folder").map(folders) });

function Files() {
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
    <>
      <ObjectHeader title="Shared drive" facts={[{ label: "Folders", value: ALL.filter((i) => i.kind === "Folder").length }, { label: "Files", value: ALL.filter((i) => i.kind === "File").length }]} />
      <Breadcrumb>{parts.map((p, i) => <BreadcrumbItem key={p} onClick={i < parts.length - 1 ? () => go(parts.slice(0, i + 1).join("/")) : undefined}>{p}</BreadcrumbItem>)}</Breadcrumb>
      <div className="desk-files">
        <Resizable label="Width of the folders" defaultSize={20}>
          <Tree label="Folders" nodes={[folders(ROOT)]} selected={dir} onSelect={go} guides="connectors" folders searchable />
          <Resizable label="Width of the contents" defaultSize={66} min={30}>
            <Panel title={here.name} note={`${here.children.length} items`}>
              {here.children.length ? (
                <ContextMenu trigger={<div className="sample-context"><DataTable label="Contents" rows={here.children} rowId={(i) => i.id} columns={columns} /></div>}>
                  <MenuItem onClick={() => toast({ title: `${here.name} refreshed (demo only)` })}>Refresh</MenuItem>
                  <MenuItem disabled={dir === "shared"} onClick={() => go(parts.slice(0, -1).join("/"))}>Up one folder</MenuItem>
                </ContextMenu>
              ) : <EmptyState title="This folder is empty">Nothing has been put here yet.</EmptyState>}
            </Panel>
            <Panel title="Properties">
              <div className="sample-summary"><Facts items={[["Name", chosen.name], ["Type", chosen.kind], ["Path", `/${chosen.id}`], [chosen.kind === "Folder" ? "Items" : "Size", chosen.kind === "Folder" ? chosen.children.length : chosen.size], ["Changed", chosen.changed]]} />{PREVIEW[chosen.name] ? <CodeBlock title={chosen.name} code={PREVIEW[chosen.name]!} /> : null}</div>
            </Panel>
          </Resizable>
        </Resizable>
      </div>
    </>
  );
}

const VIEWS: Record<string, () => ReactNode> = { incident: Incident, logs: Logs, files: Files };
const MENU: TreeNode[] = [
  { id: "ops", label: "Operations", selectable: false, children: [{ id: "incident", label: "Incident" }, { id: "logs", label: "Logs" }] },
  { id: "storage", label: "Storage", selectable: false, children: [{ id: "files", label: "Files" }] },
];

export function Dashboard2() {
  const asked = location.hash.split("/")[1] ?? "";
  const view = asked in VIEWS ? asked : "incident";
  const View = VIEWS[view]!;
  return (
    <Screen title="Operations desk" sample="desk">
      <AppBody>
        <CollapsibleSidebar aria-label="Menu" storageKey="ab-sample-desk-menu"><Tree label="Menu" nodes={MENU} selected={view} onSelect={(id) => { location.hash = `dashboard-2/${id}`; }} /></CollapsibleSidebar>
        <Main><View key={view} /></Main>
      </AppBody>
    </Screen>
  );
}
