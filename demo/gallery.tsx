import { useState } from "react";
import { Badge } from "../registry/alterbyte/badge";
import { Breadcrumb, BreadcrumbItem } from "../registry/alterbyte/breadcrumb";
import { Button } from "../registry/alterbyte/button";
import { DataGrid, type GridColumn } from "../registry/alterbyte/data-grid";
import { DataTable } from "../registry/alterbyte/data-table";
import { Meter } from "../registry/alterbyte/meter";
import { ObjectHeader } from "../registry/alterbyte/object-header";
import { Panel, PanelGrid } from "../registry/alterbyte/panel";
import { Stat, StatStrip } from "../registry/alterbyte/stat-strip";
import { StatusDot, StatusText, type Tone } from "../registry/alterbyte/status";
import { Tab, TabList, TabPanel, Tabs } from "../registry/alterbyte/tabs";
import { TimeChartPanel } from "../registry/alterbyte/time-chart";
import { Toolbar, ToolbarButton, ToolbarGroup, ToolbarSeparator } from "../registry/alterbyte/toolbar";
import { Tree, type TreeNode } from "../registry/alterbyte/tree";

type Host = { id: string; site: string; state: Tone; cpu: number | null; owner: string };
const HOSTS: Host[] = Array.from({ length: 120 }, (_, i) => ({
  id: `host-${String(i + 1).padStart(3, "0")}`, site: ["Jakarta", "Surabaya", "Singapore"][i % 3], state: i % 17 === 5 ? "critical" : i % 11 === 3 ? "warning" : "ok",
  cpu: i % 23 === 7 ? null : (i * 37) % 100, owner: ["team-net", "team-db", "team-app", "team-sec"][i % 4],
}));
const COLUMNS: GridColumn<Host>[] = [
  { id: "id", header: "Host", value: (h) => h.id, hideable: false },
  { id: "site", header: "Site", value: (h) => h.site, filter: true },
  { id: "state", header: "State", value: (h) => h.state, cell: (h) => <StatusText tone={h.state}>{h.state}</StatusText> },
  { id: "cpu", header: "CPU %", value: (h) => h.cpu, align: "end" },
  { id: "owner", header: "Owner", value: (h) => h.owner },
  { id: "note", header: "Note", value: (h) => `Maintained by ${h.owner}`, hidden: true },
];
const NODES: TreeNode[] = [
  { id: "jkt", label: "Jakarta", icon: <StatusDot tone="ok" />, note: 2, children: [
    { id: "jkt-a", label: "Cluster A", children: [{ id: "a1", label: "alpha-01" }, { id: "a2", label: "alpha-02" }] },
    { id: "jkt-b", label: "Cluster B", children: [{ id: "b1", label: "bravo-01" }] },
  ] },
  { id: "sby", label: "Surabaya", icon: <StatusDot tone="warning" />, note: 1, children: [{ id: "c1", label: "charlie-01" }] },
  { id: "sg", label: "Singapore", icon: <StatusDot tone="ok" /> },
];
const TIMES = Array.from({ length: 48 }, (_, i) => `${String(Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`);
const wave = (base: number, k: number) => TIMES.map((_, i) => Math.round(base + base * 0.5 * Math.sin(i / k)));
const SERIES = [{ name: "In", values: wave(400, 5) }, { name: "Out", values: wave(180, 7) }];

export function GridPage() {
  const [message, setMessage] = useState("Nothing done yet");
  return (
    <Panel title="Hosts" note={message} className="gallery-tall">
      <DataGrid label="Hosts" columns={COLUMNS} rows={HOSTS} rowId={(h) => h.id} selectable pageSize={25} defaultSort={{ id: "id" }}
        actions={(rows, clear) => <Button disabled={!rows.length} onClick={() => { setMessage(`Restarted ${rows.map((r) => r.id).join(", ")}`); clear(); }}>Restart</Button>} />
    </Panel>
  );
}

export function TreePage() {
  const [selected, setSelected] = useState("a1");
  return (
    <div style={{ display: "grid", gridTemplateColumns: "240px 1fr", gap: 4, flex: 1, minHeight: 0 }}>
      <Panel title="Resources"><Tree label="Resources" nodes={NODES} selected={selected} onSelect={setSelected} searchable /></Panel>
      <Panel title="Selected"><p className="ab-empty" data-testid="selected">{selected}</p></Panel>
    </div>
  );
}

export function NavigationPage() {
  const [message, setMessage] = useState("Click a command");
  return (
    <>
      <Breadcrumb><BreadcrumbItem href="#components">Sites</BreadcrumbItem><BreadcrumbItem onClick={() => setMessage("Jakarta")}>Jakarta</BreadcrumbItem><BreadcrumbItem>Cluster A</BreadcrumbItem></Breadcrumb>
      <Toolbar aria-label="Cluster commands">
        <ToolbarGroup><ToolbarButton variant="primary" onClick={() => setMessage("Start")}>Start</ToolbarButton><ToolbarButton onClick={() => setMessage("Stop")}>Stop</ToolbarButton><ToolbarButton disabled>Restart</ToolbarButton></ToolbarGroup>
        <ToolbarSeparator /><ToolbarButton variant="ghost" onClick={() => setMessage("Export")}>Export</ToolbarButton>
      </Toolbar>
      <ObjectHeader title="Cluster A" status={<Badge tone="ok">UP</Badge>} facts={[{ label: "Site", value: "Jakarta" }, { label: "Nodes", value: 2 }]}><Button onClick={() => setMessage("Refresh")}>Refresh</Button></ObjectHeader>
      <StatStrip><Stat label="CPU" value={81} unit="%" trend={[3, 5, 4, 8, 7, 9]} /><Stat label="Blocked" value={4} tone="critical" /><Stat label="Lag" value={42} unit="s" tone="warning" /><Stat label="Uptime" value="99.98" unit="%" /></StatStrip>
      <Tabs framed defaultValue="one">
        <TabList aria-label="Cluster details"><Tab value="one">Summary</Tab><Tab value="two">Storage</Tab><Tab value="three" disabled>Audit</Tab></TabList>
        <TabPanel value="one"><p className="ab-empty" data-testid="message">{message}</p></TabPanel>
        <TabPanel value="two"><DataTable label="Storage" rows={[["DATA", 52], ["ARCH", 84], ["TEMP", 97]] as [string, number][]} rowId={(r) => r[0]} columns={[{ id: "n", header: "Volume", value: (r) => r[0] }, { id: "u", header: "Used", value: (r) => r[1], cell: (r) => <Meter value={r[1]} />, width: "60%" }]} /></TabPanel>
      </Tabs>
    </>
  );
}

export function ChartPage() {
  return (
    <PanelGrid style={{ gridTemplateRows: "240px" }}>
      <TimeChartPanel span={6} title="Traffic" note="Mbit/s" unit=" Mbit/s" times={TIMES} series={SERIES} limit={{ value: 700, name: "Line rate" }} />
      <TimeChartPanel span={6} title="Traffic, total" note="Mbit/s" unit=" Mbit/s" times={TIMES} series={SERIES} stacked />
    </PanelGrid>
  );
}
