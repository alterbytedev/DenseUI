import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Breadcrumb, BreadcrumbItem } from "../../registry/alterbyte/breadcrumb";
import { DataTable } from "../../registry/alterbyte/data-table";
import { Meter } from "../../registry/alterbyte/meter";
import { ObjectHeader } from "../../registry/alterbyte/object-header";
import { Panel } from "../../registry/alterbyte/panel";
import { Sparkline } from "../../registry/alterbyte/sparkline";
import { Stat, StatGroup, StatStrip } from "../../registry/alterbyte/stat-strip";
import { StatusDot, StatusText } from "../../registry/alterbyte/status";
import { Tab, TabList, TabPanel, Tabs } from "../../registry/alterbyte/tabs";
import { TimeChart, TimeChartPanel } from "../../registry/alterbyte/time-chart";
import { Toolbar, ToolbarButton } from "../../registry/alterbyte/toolbar";

describe("Meter", () => {
  it.each([[79.9, null], [80, "warning"], [92, "critical"]])("%s percent has tone %s", (value, tone) => {
    const { container } = render(<Meter value={value} />);
    expect(container.firstElementChild!.getAttribute("data-tone")).toBe(tone);
  });
  it("stays between 0 and 100 percent and survives max 0", () => {
    render(<><Meter value={150} /><Meter value={-5} /><Meter value={3} max={0} /></>);
    expect(screen.getByText("100.0%")).toBeInTheDocument();
    expect(screen.getAllByText("0.0%")).toHaveLength(2);
  });
});

it("Sparkline draws flat data and skips a single point", () => {
  const { container } = render(<><Sparkline values={[5, 5, 5]} /><Sparkline values={[5]} /></>);
  expect(container.querySelectorAll("svg")).toHaveLength(1);
  expect(container.innerHTML).not.toContain("NaN");
});

it("StatusDot and StatusText carry words, not only color", () => {
  render(<><StatusDot tone="critical" /><StatusText tone="ok">RUNNING</StatusText></>);
  expect(screen.getByRole("img", { name: "Critical" })).toBeInTheDocument();
  expect(screen.getByText("RUNNING")).toBeInTheDocument();
});

it("Panel, ObjectHeader and StatStrip are named regions", () => {
  render(<><ObjectHeader title="DB-1" facts={[{ label: "Role", value: "Primary" }]} /><StatStrip><StatGroup title="Load"><Stat label="CPU" value={81} unit="%" /></StatGroup></StatStrip><Panel title="Hosts" note="8 nodes" span={4} /></>);
  expect(screen.getByRole("region", { name: "DB-1" })).toHaveTextContent("RolePrimary");
  expect(screen.getByRole("region", { name: "Key figures" })).toHaveTextContent("CPU81%");
  expect(screen.getByRole("region", { name: "Hosts" })).toHaveStyle({ gridColumn: "span 4" });
});

it("DataTable shows an empty message", () => {
  render(<DataTable label="Jobs" columns={[{ id: "n", header: "Name", value: (r: string) => r }]} rows={[]} rowId={(r) => r} empty="No jobs today" />);
  expect(screen.getByText("No jobs today")).toBeInTheDocument();
});

it("Breadcrumb marks the current page", async () => {
  const go = vi.fn();
  render(<Breadcrumb><BreadcrumbItem href="/a">Sites</BreadcrumbItem><BreadcrumbItem onClick={go}>Jakarta</BreadcrumbItem><BreadcrumbItem>Cluster A</BreadcrumbItem></Breadcrumb>);
  expect(screen.getByRole("link", { name: "Sites" })).toHaveAttribute("href", "/a");
  await userEvent.click(screen.getByRole("button", { name: "Jakarta" }));
  expect(go).toHaveBeenCalledOnce();
  expect(screen.getByText("Cluster A")).toHaveAttribute("aria-current", "page");
});

it("Tabs switch with the arrow keys", async () => {
  render(<Tabs defaultValue="a"><TabList aria-label="Parts"><Tab value="a">A</Tab><Tab value="b">B</Tab></TabList><TabPanel value="a">First</TabPanel><TabPanel value="b">Second</TabPanel></Tabs>);
  await userEvent.tab();
  await userEvent.keyboard("{ArrowRight}");
  expect(screen.getByRole("tab", { name: "B" })).toHaveAttribute("aria-selected", "true");
  expect(await screen.findByText("Second")).toBeVisible();
});

it("Toolbar has one Tab stop", async () => {
  render(<><Toolbar landmark aria-label="Actions"><ToolbarButton>Start</ToolbarButton><ToolbarButton>Stop</ToolbarButton></Toolbar><button>After</button></>);
  expect(screen.getByRole("region", { name: "Actions" })).toContainElement(screen.getByRole("toolbar"));
  await userEvent.tab();
  await userEvent.keyboard("{ArrowRight}");
  expect(screen.getByRole("button", { name: "Stop" })).toHaveFocus();
  await userEvent.tab();
  expect(screen.getByRole("button", { name: "After" })).toHaveFocus();
});

describe("TimeChart", () => {
  const times = Array.from({ length: 100 }, (_, i) => `t${i}`);
  it("shows the last values in the legend, and the numbers as a table", async () => {
    render(<TimeChartPanel title="Traffic" digits={1} times={times} series={[{ name: "In", values: times.map((_, i) => i) }]} />);
    expect(screen.getByText("99.0")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Traffic: show as table" }));
    const rows = screen.getAllByRole("row");
    expect(rows.length).toBeLessThanOrEqual(31);
    expect(rows[1]).toHaveTextContent("t9999.0");
  });
  it("survives no data", () => {
    render(<TimeChart label="Empty" times={[]} series={[{ name: "In", values: [] }]} />);
    expect(screen.getByText("In")).toBeInTheDocument();
  });
});
