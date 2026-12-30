"use client";

import { useState } from "react";
import { Button } from "../../registry/alterbyte/button";
import { DataGrid, type GridColumn } from "../../registry/alterbyte/data-grid";
import { StatusText } from "../../registry/alterbyte/status";

type Host = { id: string; site: string; cpu: number };
const START: Host[] = Array.from({ length: 1000 }, (_, i) => ({ id: `host-${i + 1}`, site: ["Jakarta", "Surabaya"][i % 2], cpu: (i * 37) % 100 }));

export default function Example() {
  const [hosts, setHosts] = useState(START);
  // Kept with useState, so the grid does not redo its work on every render.
  const [columns] = useState<GridColumn<Host>[]>(() => [
  { id: "id", header: "Host", value: (h) => h.id, hideable: false, pin: "start" },
  { id: "site", header: "Site", value: (h) => h.site, filter: true, edit: ["Jakarta", "Surabaya"], onEdit: (row, site) => setHosts((all) => all.map((h) => (h.id === row.id ? { ...h, site } : h))) },
  { id: "cpu", header: "CPU %", value: (h) => h.cpu, align: "end" },
  { id: "state", header: "State", value: (h) => (h.cpu > 80 ? "Busy" : "Normal"), cell: (h) => <StatusText tone={h.cpu > 80 ? "warning" : "ok"}>{h.cpu > 80 ? "Busy" : "Normal"}</StatusText> },
  { id: "note", header: "Note", value: (h) => `Server in ${h.site}`, hidden: true },
  ]);

  return (
    <div className="flex h-80 flex-col">
      <DataGrid label="Hosts" columns={columns} rows={hosts} rowId={(h) => h.id} selectable virtual resizable pinnable exportName="hosts"
        actions={(rows, clear) => <Button disabled={!rows.length} onClick={clear}>Restart</Button>} />
    </div>
  );
}
