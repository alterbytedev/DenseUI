import { DataTable, type Column } from "../../registry/alterbyte/data-table";
import { Meter } from "../../registry/alterbyte/meter";

type Host = { id: string; site: string; cpu: number };
const hosts: Host[] = Array.from({ length: 40 }, (_, i) => ({ id: `host-${i + 1}`, site: ["Jakarta", "Surabaya"][i % 2], cpu: (i * 37) % 100 }));

const columns: Column<Host>[] = [
  { id: "id", header: "Host", value: (h) => h.id },
  { id: "site", header: "Site", value: (h) => h.site },
  { id: "cpu", header: "CPU", value: (h) => h.cpu, cell: (h) => <Meter value={h.cpu} /> },
];

export default function Example() {
  return <DataTable label="Hosts" columns={columns} rows={hosts.slice(0, 6)} rowId={(h) => h.id} />;
}
