"use client";

import { BarChartPanel } from "../../registry/alterbyte/bar-chart";
import { PanelGrid } from "../../registry/alterbyte/panel";

export default function Example() {
  return (
    <PanelGrid className="grid-rows-[240px] max-md:grid-rows-[240px_240px]">
      <BarChartPanel span={6} className="max-md:!col-span-12" title="Requests by site" note="thousands" categories={["Jakarta", "Surabaya", "Batam"]}
        series={[{ name: "Read", values: [420, 310, 90] }, { name: "Write", values: [160, 120, 40] }]} />
      <BarChartPanel span={6} className="max-md:!col-span-12" title="Largest tables" note="GB" horizontal categories={["journal_lines", "audit_trail", "inv_onhand"]}
        series={[{ name: "Size", values: [812, 640, 388] }]} />
    </PanelGrid>
  );
}
