"use client";

import { Button } from "../../registry/alterbyte/button";
import { DataGrid, type GridColumn } from "../../registry/alterbyte/data-grid";

type Host = { id: string; site: string; cpu: number };
const hosts: Host[] = Array.from({ length: 40 }, (_, i) => ({ id: `host-${i + 1}`, site: ["Jakarta", "Surabaya"][i % 2], cpu: (i * 37) % 100 }));

// Outside the component, so the grid does not redo its work on every render.
const columns: GridColumn<Host>[] = [
  { id: "id", header: "Host", value: (h) => h.id, hideable: false },
  { id: "site", header: "Site", value: (h) => h.site, filter: true },
  { id: "cpu", header: "CPU %", value: (h) => h.cpu, align: "end" },
];

export default function Example() {
  return (
    <div className="flex h-80 flex-col">
      <DataGrid label="Hosts" columns={columns} rows={hosts} rowId={(h) => h.id} selectable pageSize={25}
        actions={(rows, clear) => <Button disabled={!rows.length} onClick={clear}>Restart</Button>} />
    </div>
  );
}
