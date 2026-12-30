import { useState } from "react";
import { Badge } from "../registry/alterbyte/badge";
import { BarChartPanel } from "../registry/alterbyte/bar-chart";
import { ShareBar } from "../registry/alterbyte/share-bar";
import { Breadcrumb, BreadcrumbItem } from "../registry/alterbyte/breadcrumb";
import { Button } from "../registry/alterbyte/button";
import { DataGrid, type GridColumn } from "../registry/alterbyte/data-grid";
import { CommandPalette } from "../registry/alterbyte/command-palette";
import { ConfirmDialog, Dialog, DialogClose } from "../registry/alterbyte/dialog";
import { Drawer } from "../registry/alterbyte/drawer";
import { EmptyState } from "../registry/alterbyte/empty-state";
import { Field, Input } from "../registry/alterbyte/form";
import { Menu, MenuCheckboxItem, MenuContent, MenuGroup, MenuItem, MenuRadioGroup, MenuRadioItem, MenuSeparator, MenuTrigger, SubMenu } from "../registry/alterbyte/menu";
import { Progress } from "../registry/alterbyte/progress";
import { Toaster, toast } from "../registry/alterbyte/toast";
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

const SITES = ["Jakarta", "Surabaya", "Singapore", "Batam"];

export function ChartPage() {
  return (
    <PanelGrid style={{ gridTemplateRows: "240px 240px" }}>
      <TimeChartPanel span={6} title="Traffic" note="Mbit/s" unit=" Mbit/s" times={TIMES} series={SERIES} limit={{ value: 700, name: "Line rate" }} />
      <TimeChartPanel span={6} title="Traffic, total" note="Mbit/s" unit=" Mbit/s" times={TIMES} series={SERIES} stacked />
      <BarChartPanel span={4} title="Requests by site" note="thousands" categories={SITES} series={[{ name: "Read", values: [420, 310, 180, 90] }, { name: "Write", values: [160, 120, 75, 40] }]} />
      <BarChartPanel span={4} title="Largest tables" note="GB" horizontal categories={["gl_journal_lines", "audit_trail", "inv_onhand", "wf_item_log", "ap_invoices"]} series={[{ name: "Size", values: [812, 640, 388, 251, 140] }]} />
      <Panel span={4} title="Disk used" note="TB"><ShareBar label="Disk used by type" unit=" TB" digits={1} items={[{ name: "Data", value: 25.1 }, { name: "Indexes", value: 9.4 }, { name: "Redo", value: 2.2 }, { name: "Archive", value: 11.7 }, { name: "Free", value: 14.6, color: "var(--ab-line)" }]} /></Panel>
    </PanelGrid>
  );
}

export function OverlayPage() {
  const [message, setMessage] = useState("Nothing done yet");
  const [wrap, setWrap] = useState(true);
  const [sort, setSort] = useState("name");
  return (
    <>
      <div className="ab-panel flex flex-wrap items-center gap-ab-gap">
        <Dialog title="Rename host" description="The new name is used everywhere." trigger={<Button>Dialog</Button>}
          footer={<><DialogClose render={<Button>Cancel</Button>} /><DialogClose render={<Button variant="primary" onClick={() => setMessage("Renamed")}>Save</Button>} /></>}>
          <Field label="New name"><Input /></Field>
        </Dialog>
        <ConfirmDialog danger title="Delete host?" description="This cannot be undone." confirmLabel="Delete" trigger={<Button>Confirm</Button>} onConfirm={() => setMessage("Deleted")} />
        <Drawer title="Host details" description="alpha-01" trigger={<Button>Drawer</Button>}><p>Details of the host go here.</p></Drawer>
        <Menu>
          <MenuTrigger>Menu</MenuTrigger>
          <MenuContent>
            <MenuItem shortcut="R" onClick={() => setMessage("Restarted")}>Restart</MenuItem>
            <SubMenu label="Move to"><MenuItem onClick={() => setMessage("Moved to Jakarta")}>Jakarta</MenuItem></SubMenu>
            <MenuSeparator />
            <MenuGroup label="View"><MenuCheckboxItem checked={wrap} onCheckedChange={setWrap}>Wrap lines</MenuCheckboxItem></MenuGroup>
            <MenuRadioGroup value={sort} onValueChange={setSort}><MenuRadioItem value="name">By name</MenuRadioItem><MenuRadioItem value="size">By size</MenuRadioItem></MenuRadioGroup>
            <MenuSeparator />
            <MenuItem danger onClick={() => setMessage("Removed")}>Remove</MenuItem>
          </MenuContent>
        </Menu>
        <Button onClick={() => toast({ title: "Backup finished", description: "3 hosts, 12 GB", tone: "ok" })}>Toast</Button>
        <Button onClick={() => toast({ title: "Disk almost full", tone: "critical", action: { label: "Open", onClick: () => setMessage("Opened disk") } })}>Critical toast</Button>
        <CommandPalette groups={[{ label: "Commands", items: [{ id: "a", label: "Restart host", run: () => setMessage("Restarted") }, { id: "b", label: "Open logs", keywords: "journal", run: () => setMessage("Opened logs") }] }]} trigger={<Button>Command palette</Button>} />
      </div>
      <p className="ab-panel" data-testid="result">{message}</p>
      <div className="ab-panel grid gap-ab-pad"><Progress label="Backup" value={64} /><Progress label="Checking" value={null} /></div>
      <Panel title="Alerts"><EmptyState title="No alerts" action={<Button onClick={() => setMessage("Added a rule")}>Add a rule</Button>}>Everything is quiet. Add a rule to be told when it is not.</EmptyState></Panel>
      <Toaster />
    </>
  );
}
