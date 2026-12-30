// Copied to app/page.tsx in the fresh Next.js app by scripts/test-install.mjs.
"use client";
import { useState } from "react";
import { AppBody, AppHeader, AppShell, Main, Sidebar, StatusBar } from "@/components/alterbyte/app-shell";
import { Badge } from "@/components/alterbyte/badge";
import { BarChartPanel } from "@/components/alterbyte/bar-chart";
import { Breadcrumb, BreadcrumbItem } from "@/components/alterbyte/breadcrumb";
import { CommandPalette } from "@/components/alterbyte/command-palette";
import { DataGrid, type GridColumn } from "@/components/alterbyte/data-grid";
import { DensityProvider, DensitySwitch } from "@/components/alterbyte/density";
import { ConfirmDialog, Dialog } from "@/components/alterbyte/dialog";
import { Drawer } from "@/components/alterbyte/drawer";
import { EmptyState } from "@/components/alterbyte/empty-state";
import { Checkbox, Field, Input } from "@/components/alterbyte/form";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/alterbyte/menu";
import { Meter } from "@/components/alterbyte/meter";
import { ObjectHeader } from "@/components/alterbyte/object-header";
import { Panel, PanelGrid } from "@/components/alterbyte/panel";
import { Progress } from "@/components/alterbyte/progress";
import { Stat, StatGroup, StatStrip } from "@/components/alterbyte/stat-strip";
import { SettingRow, SettingsGroup, SettingsLayout } from "@/components/alterbyte/settings";
import { ShareBar } from "@/components/alterbyte/share-bar";
import { StatusDot } from "@/components/alterbyte/status";
import { Switch } from "@/components/alterbyte/switch";
import { Tab, TabList, TabPanel, Tabs } from "@/components/alterbyte/tabs";
import { TimeChartPanel } from "@/components/alterbyte/time-chart";
import { ThemeProvider, ThemeSwitch } from "@/components/alterbyte/theme";
import { toast, Toaster } from "@/components/alterbyte/toast";
import { Toolbar, ToolbarButton } from "@/components/alterbyte/toolbar";
import { Tree } from "@/components/alterbyte/tree";

type Host = { name: string; site: string; cpu: number };
const HOSTS: Host[] = Array.from({ length: 60 }, (_, i) => ({ name: `host-${i + 1}`, site: i % 2 ? "Jakarta" : "Surabaya", cpu: (i * 37) % 100 }));
const COLUMNS: GridColumn<Host>[] = [
  { id: "name", header: "Host", value: (h) => h.name },
  { id: "site", header: "Site", value: (h) => h.site, filter: true },
  { id: "cpu", header: "CPU", value: (h) => h.cpu, cell: (h) => <Meter value={h.cpu} />, width: "40%" },
];
const TIMES = Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2, "0")}:00`);
const SERIES = [{ name: "Read", values: TIMES.map((_, i) => 100 + i * 5) }, { name: "Write", values: TIMES.map((_, i) => 60 + i * 2) }];

export default function Page() {
  const [site, setSite] = useState("jkt");
  return (
    <ThemeProvider>
    <DensityProvider>
      <AppShell>
        <AppHeader><b>ALTERBYTE UI</b><Badge tone="ok">INSTALLED</Badge><span className="ml-auto flex gap-2"><ThemeSwitch /><DensitySwitch /></span></AppHeader>
        <Toolbar landmark aria-label="Actions"><ToolbarButton variant="primary">Start</ToolbarButton><ToolbarButton className="px-6">Wide</ToolbarButton>
          <Dialog title="About" trigger={<ToolbarButton>Dialog</ToolbarButton>}>A dialog</Dialog>
          <ConfirmDialog title="Stop host?" confirmLabel="Stop" trigger={<ToolbarButton>Confirm</ToolbarButton>} onConfirm={() => { toast({ title: "Host stopped", tone: "ok" }); }} />
          <Drawer title="Details" trigger={<ToolbarButton>Drawer</ToolbarButton>}>A drawer</Drawer>
          <Menu><MenuTrigger render={<ToolbarButton />}>Menu</MenuTrigger><MenuContent><MenuItem>Restart</MenuItem></MenuContent></Menu>
          <CommandPalette trigger={<ToolbarButton>Search</ToolbarButton>} groups={[{ label: "Go to", items: [{ id: "sby", label: "Surabaya", run: () => setSite("sby") }] }]} />
        </Toolbar>
        <ObjectHeader title="Fresh Next.js install" facts={[{ label: "Site", value: site }]} />
        <StatStrip><StatGroup title="Load"><Stat label="CPU" value={81} unit="%" trend={[1, 3, 2, 5]} /><Stat label="Blocked" value={4} tone="critical" /></StatGroup></StatStrip>
        <AppBody>
          <Sidebar aria-label="Sites"><Tree label="Sites" selected={site} onSelect={setSite} nodes={[{ id: "all", label: "All", selectable: false, children: [{ id: "jkt", label: "Jakarta", icon: <StatusDot tone="ok" /> }, { id: "sby", label: "Surabaya", icon: <StatusDot tone="warning" /> }] }]} /></Sidebar>
          <Main>
            <Breadcrumb><BreadcrumbItem href="#sites">Sites</BreadcrumbItem><BreadcrumbItem>Jakarta</BreadcrumbItem></Breadcrumb>
            <PanelGrid className="flex-1 grid-rows-[200px_minmax(0,1fr)]">
              <TimeChartPanel span={6} title="Throughput" note="MB/s" times={TIMES} series={SERIES} stacked />
              <Panel span={6} title="Edit host">
                <div className="grid max-w-md gap-ab-gap p-ab-pad">
                  <Field label="Hostname" hint="Example: host-01.corp"><Input /></Field>
                  <Checkbox label="Monitor this host" />
                  <div data-testid="utility" className="flex h-ab-row items-center bg-ab-subtle px-ab-pad text-ab">h-ab-row</div>
                </div>
              </Panel>
              <Tabs framed defaultValue="hosts" className="col-span-12">
                <TabList aria-label="Details"><Tab value="hosts">Hosts</Tab><Tab value="notes">Notes</Tab><Tab value="more">More</Tab></TabList>
                <TabPanel value="hosts"><DataGrid label="Hosts" columns={COLUMNS} rows={HOSTS} rowId={(h) => h.name} selectable pageSize={25} /></TabPanel>
                <TabPanel value="notes"><Progress label="Backup" value={40} /><EmptyState title="Nothing here">No notes yet.</EmptyState></TabPanel>
                <TabPanel value="more" className="overflow-auto">
                  <BarChartPanel title="By site" categories={["Jakarta", "Surabaya"]} series={[{ name: "Hosts", values: [30, 30] }]} horizontal className="h-40 flex-none" />
                  <ShareBar label="Disk" items={[{ name: "Used", value: 3 }, { name: "Free", value: 1 }]} />
                  <div className="flex h-64 flex-none flex-col">
                  <SettingsLayout sections={[{ id: "a", label: "General" }]} current="a" onSelect={() => {}}>
                    <SettingsGroup title="Updates"><SettingRow label="Automatic"><Switch /></SettingRow></SettingsGroup>
                  </SettingsLayout>
                  </div>
                </TabPanel>
              </Tabs>
            </PanelGrid>
          </Main>
        </AppBody>
        <Toaster />
        <StatusBar><span role="status">Ready</span></StatusBar>
      </AppShell>
    </DensityProvider>
    </ThemeProvider>
  );
}
