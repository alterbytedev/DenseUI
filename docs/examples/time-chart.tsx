"use client";

import { PanelGrid } from "../../registry/alterbyte/panel";
import { TimeChartPanel } from "../../registry/alterbyte/time-chart";

const times = Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2, "0")}:00`);
const series = [
  { name: "In", values: times.map((_, i) => Math.round(400 + 200 * Math.sin(i / 3))) },
  { name: "Out", values: times.map((_, i) => Math.round(180 + 90 * Math.sin(i / 4))) },
];

export default function Example() {
  return (
    <PanelGrid className="grid-rows-[240px_240px]">
      <TimeChartPanel span={12} title="Traffic" note="Mbit/s" unit=" Mbit/s" times={times} series={series} limit={{ value: 700, name: "Line rate" }} />
      <TimeChartPanel span={12} title="Traffic, total" note="Mbit/s" unit=" Mbit/s" times={times} series={series} stacked />
    </PanelGrid>
  );
}
