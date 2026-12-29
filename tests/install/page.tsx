// Copied to app/page.tsx in the fresh Next.js app by scripts/test-install.mjs.
"use client";
import { useState } from "react";
import { AppBody, AppHeader, AppShell, Main, Sidebar, StatusBar } from "@/components/alterbyte/app-shell";
import { Badge } from "@/components/alterbyte/badge";
import { Breadcrumb, BreadcrumbItem } from "@/components/alterbyte/breadcrumb";
import { DataGrid, type GridColumn } from "@/components/alterbyte/data-grid";
import { DensityProvider, DensitySwitch } from "@/components/alterbyte/density";
import { Checkbox, Field, Input } from "@/components/alterbyte/form";
import { Meter } from "@/components/alterbyte/meter";
import { ObjectHeader } from "@/components/alterbyte/object-header";
import { Panel, PanelGrid } from "@/components/alterbyte/panel";
import { Stat, StatStrip } from "@/components/alterbyte/stat-strip";
import { StatusDot } from "@/components/alterbyte/status";
import { Tab, TabList, TabPanel, Tabs } from "@/components/alterbyte/tabs";
import { TimeChartPanel } from "@/components/alterbyte/time-chart";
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
    <DensityProvider>
      <AppShell>
        <AppHeader><b>ALTERBYTE UI</b><Badge tone="ok">INSTALLED</Badge><span className="ml-auto"><DensitySwitch /></span></AppHeader>
        <Toolbar landmark aria-label="Actions"><ToolbarButton variant="primary">Start</ToolbarButton><ToolbarButton className="px-6">Wide</ToolbarButton></Toolbar>
        <ObjectHeader title="Fresh Next.js install" facts={[{ label: "Site", value: site }]} />
        <StatStrip><Stat label="CPU" value={81} unit="%" trend={[1, 3, 2, 5]} /><Stat label="Blocked" value={4} tone="critical" /></StatStrip>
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
                <TabList aria-label="Details"><Tab value="hosts">Hosts</Tab><Tab value="notes">Notes</Tab></TabList>
                <TabPanel value="hosts"><DataGrid label="Hosts" columns={COLUMNS} rows={HOSTS} rowId={(h) => h.name} selectable pageSize={25} /></TabPanel>
                <TabPanel value="notes"><p className="p-ab-pad">Nothing here</p></TabPanel>
              </Tabs>
            </PanelGrid>
          </Main>
        </AppBody>
        <StatusBar><span role="status">Ready</span></StatusBar>
      </AppShell>
    </DensityProvider>
  );
}
