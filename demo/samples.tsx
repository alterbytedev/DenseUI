// Sample screens at three densities. All data is made up and does not change.
import type { ReactNode } from "react";
import { AppBody, AppHeader, AppShell, Main, StatusBar } from "../registry/alterbyte/app-shell";
import { BarChartPanel } from "../registry/alterbyte/bar-chart";
import { DataTable, type Column } from "../registry/alterbyte/data-table";
import { DensityProvider, DensitySwitch } from "../registry/alterbyte/density";
import { BarValue, Meter } from "../registry/alterbyte/meter";
import { ObjectHeader } from "../registry/alterbyte/object-header";
import { Panel, PanelGrid } from "../registry/alterbyte/panel";
import { ShareBar } from "../registry/alterbyte/share-bar";
import { Stat, StatGroup, StatStrip } from "../registry/alterbyte/stat-strip";
import { StatusText, type Tone } from "../registry/alterbyte/status";
import { ThemeSwitch } from "../registry/alterbyte/theme";
import { TimeChartPanel } from "../registry/alterbyte/time-chart";
import { SiteMenu } from "./site-menu";

const times = Array.from({ length: 48 }, (_, i) => `${String(Math.floor(i / 4)).padStart(2, "0")}:${String((i % 4) * 15).padStart(2, "0")}`);
const wave = (base: number, swing: number, step: number) => times.map((_, i) => Math.round(base + swing * Math.sin(i / step) + (swing / 4) * Math.sin(i * 1.7)));

type Row = { id: string; name: string; tone: Tone; state: string; where: string; load: number; ms: number };
const PLACES = ["Jakarta", "Surabaya", "Bandung", "Medan"];
const rows = (prefix: string, count: number): Row[] => Array.from({ length: count }, (_, i) => {
  const tone: Tone = i === 2 ? "critical" : i % 7 === 4 ? "warning" : "ok";
  return { id: `${prefix}${i}`, name: `${prefix}-${String(i + 1).padStart(2, "0")}`, tone, state: tone === "ok" ? "Up" : tone === "warning" ? "Slow" : "Down", where: PLACES[i % 4], load: (i * 37 + 23) % 97, ms: ((i * 13) % 40) + 3 };
});
const NAME: Column<Row> = { id: "name", header: "Name", value: (r) => r.name };
const STATE: Column<Row> = { id: "state", header: "State", value: (r) => r.state, cell: (r) => <StatusText tone={r.tone}>{r.state}</StatusText> };
const WHERE: Column<Row> = { id: "where", header: "Site", value: (r) => r.where };
const LOAD: Column<Row> = { id: "load", header: "Load", value: (r) => r.load, cell: (r) => <Meter value={r.load} /> };
const MS: Column<Row> = { id: "ms", header: "ms", value: (r) => r.ms, align: "end" };
const Table = ({ label, data, columns }: { label: string; data: Row[]; columns: Column<Row>[] }) => <DataTable label={label} rows={data} columns={columns} rowId={(r) => r.id} />;

type Event = { at: string; text: string };
const EVENTS: Event[] = ["Backup finished", "Certificate renewed", "Deploy of web finished", "Queue drained", "Disk cleanup freed 40 GB", "Failover test passed", "Password rotated", "Index rebuilt", "Patch check passed", "Daily report sent", "Log rotated", "Health check passed"]
  .map((text, i) => ({ at: `${String(11 - Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "05" : "40"}`, text }));
const Events = () => <DataTable label="Events" rows={EVENTS} rowId={(e) => e.text} columns={[{ id: "at", header: "Time", value: (e) => e.at, width: 70 }, { id: "text", header: "Event", value: (e) => e.text }]} />;

function Screen({ title, sample, children }: { title: string; sample: string; children: ReactNode }) {
  return (
    // Each sample remembers your density apart from the others.
    <DensityProvider storageKey={`ab-sample-${sample}`}>
      <AppShell>
        <AppHeader><SiteMenu /><b>ALTERBYTE</b><span>{title}</span><span className="ab-header-end"><ThemeSwitch /><DensitySwitch /></span></AppHeader>
        {children}
        <StatusBar><span>Sample screen, made-up data</span><span>v{__VERSION__}</span></StatusBar>
      </AppShell>
    </DensityProvider>
  );
}

/** Low density, one column: a status page anyone can read. */
export function SampleLow() {
  return (
    <Screen title="Service status" sample="low">
      <AppBody>
        <Main>
          <div className="sample-column">
            <ObjectHeader title="Online shop" status={<StatusText tone="warning">Partly slow</StatusText>} facts={[{ label: "Checked", value: "1 minute ago" }]} />
            <StatStrip variant="problems">
              <StatGroup title="Today">
                <Stat label="Payment gateway is down" value="12" unit="min" tone="critical" action={<a href="#sample-low">Details</a>} />
                <Stat label="Search is slow" value="2.4" unit="s" tone="warning" action={<a href="#sample-low">Details</a>} />
                <Stat label="Uptime" value="99.95" unit="%" />
                <Stat label="Orders" value="1,204" />
              </StatGroup>
            </StatStrip>
            <Panel className="sample-tall" title="Services" note="8"><Table label="Services" data={rows("service", 8)} columns={[NAME, STATE, MS]} /></Panel>
            <Panel className="sample-tall" title="Recent events" note="today"><Events /></Panel>
          </div>
        </Main>
      </AppBody>
    </Screen>
  );
}

/** Medium density, two columns. */
export function SampleMedium() {
  const devices = rows("router", 24);
  return (
    <Screen title="Network" sample="medium">
      <ObjectHeader title="Core network" status={<StatusText tone="warning">2 links slow</StatusText>} facts={[{ label: "Sites", value: "4" }, { label: "Devices", value: "24" }]} />
      <AppBody>
        <Main>
          <StatStrip variant="grid">
            <StatGroup title="Traffic">
              <Stat label="In, Mbit/s" value="642" />
              <Stat label="Out, Mbit/s" value="218" />
              <Stat label="Latency ms" value="18" />
              <Stat label="Loss %" value="0.4" tone="warning" />
              <Stat label="Down" value="1" tone="critical" />
              <Stat label="Sessions" value="8,310" />
            </StatGroup>
          </StatStrip>
          <PanelGrid className="sample-medium">
            <TimeChartPanel span={6} title="Traffic" note="Mbit/s" times={times} series={[{ name: "In", values: wave(600, 180, 5) }, { name: "Out", values: wave(240, 80, 7) }]} />
            <TimeChartPanel span={6} title="Latency" note="ms" times={times} series={[{ name: "p95", values: wave(22, 8, 4) }]} />
            <Panel span={6} title="Devices" note="24"><Table label="Devices" data={devices} columns={[NAME, WHERE, STATE, LOAD]} /></Panel>
            <Panel span={6} title="Events" note="today"><Events /></Panel>
          </PanelGrid>
        </Main>
      </AppBody>
    </Screen>
  );
}

/** High density, four columns: an operations wall. */
export function SampleHigh() {
  const hosts = rows("host", 30), apps = rows("app", 30), dbs = rows("db", 30), links = rows("link", 30);
  const disks = ["data", "index", "redo", "temp", "arch", "backup", "logs", "home"].map((name, i) => ({ name, pct: 96 - i * 9 }));
  return (
    <Screen title="Server farm" sample="high">
      <ObjectHeader title="Production farm" status={<StatusText tone="critical">1 database down</StatusText>} facts={[{ label: "Sites", value: "4" }, { label: "Hosts", value: "30" }]} />
      <AppBody>
        <Main>
          <StatStrip variant="tables">
            <StatGroup title="Compute"><Stat label="Hosts" value="30" /><Stat label="CPU" value="71" unit="%" /><Stat label="Memory" value="83" unit="%" tone="warning" /></StatGroup>
            <StatGroup title="Applications"><Stat label="Instances" value="112" /><Stat label="Requests" value="4,820" unit="/s" /><Stat label="Errors" value="1.8" unit="%" tone="critical" /></StatGroup>
            <StatGroup title="Databases"><Stat label="Online" value="29 / 30" tone="critical" /><Stat label="Transactions" value="1,895" unit="/s" /><Stat label="Cache hit" value="99.2" unit="%" /></StatGroup>
            <StatGroup title="Network"><Stat label="In" value="642" unit="Mbit/s" /><Stat label="Out" value="218" unit="Mbit/s" /><Stat label="Latency" value="18" unit="ms" /></StatGroup>
          </StatStrip>
          <PanelGrid className="sample-high">
            <TimeChartPanel span={3} title="CPU" note="%" times={times} series={[{ name: "CPU", values: wave(68, 14, 4) }]} />
            <TimeChartPanel span={3} title="Requests" note="/s" times={times} series={[{ name: "Requests", values: wave(4500, 900, 6) }]} />
            <TimeChartPanel span={3} title="Transactions" note="/s" times={times} series={[{ name: "Commits", values: wave(1700, 300, 5) }]} />
            <TimeChartPanel span={3} title="Traffic" note="Mbit/s" times={times} series={[{ name: "In", values: wave(600, 180, 5) }, { name: "Out", values: wave(240, 80, 7) }]} />
            <Panel span={3} title="Hosts" note="30"><Table label="Hosts" data={hosts} columns={[NAME, STATE, LOAD]} /></Panel>
            <Panel span={3} title="Applications" note="30"><Table label="Applications" data={apps} columns={[NAME, STATE, MS]} /></Panel>
            <Panel span={3} title="Databases" note="30"><Table label="Databases" data={dbs} columns={[NAME, STATE, LOAD]} /></Panel>
            <Panel span={3} title="Links" note="30"><Table label="Links" data={links} columns={[NAME, WHERE, MS]} /></Panel>
            <BarChartPanel span={3} title="Requests by site" note="thousands" categories={PLACES} series={[{ name: "Read", values: [420, 310, 90, 140] }, { name: "Write", values: [160, 120, 40, 60] }]} />
            <Panel span={3} title="Disk space" note="used"><DataTable label="Disk space" rows={disks} rowId={(d) => d.name} columns={[{ id: "name", header: "Volume", value: (d) => d.name }, { id: "pct", header: "Used", value: (d) => d.pct, cell: (d) => <Meter value={d.pct} /> }]} /></Panel>
            <Panel span={3} title="Slowest" note="ms"><DataTable label="Slowest" rows={[...apps].sort((a, b) => b.ms - a.ms).slice(0, 12)} rowId={(r) => r.id} columns={[NAME, { id: "ms", header: "Response", value: (r) => r.ms, cell: (r) => <BarValue value={r.ms} max={45} text={`${r.ms} ms`} /> }]} /></Panel>
            <Panel span={3} title="Events" note="today"><Events /></Panel>
          </PanelGrid>
          <div className="sample-share"><ShareBar label="Disk used by type" unit=" TB" digits={1} items={[{ name: "Data", value: 25.1 }, { name: "Indexes", value: 9.4 }, { name: "Archive", value: 11.7 }, { name: "Free", value: 14.6, color: "var(--ab-line)" }]} /></div>
        </Main>
      </AppBody>
    </Screen>
  );
}
