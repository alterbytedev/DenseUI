// app/hosts/host-table.tsx: the grid runs in the browser, the rows come from the server.
"use client";

import { usePathname, useRouter } from "next/navigation";
import { useOptimistic, useTransition } from "react";
import { DataGrid, type GridColumn, type GridQuery } from "@/components/alterbyte/data-grid";
import { SITES, type Host } from "./data";
import { PAGE_SIZES, writeQuery } from "./query";

const columns: GridColumn<Host>[] = [
  { id: "name", header: "Host", value: (h) => h.name, hideable: false },
  { id: "site", header: "Site", value: (h) => h.site, filter: true },
  { id: "cpu", header: "CPU %", value: (h) => h.cpu, align: "end" },
];

export default function HostTable({ rows, total, query }: { rows: Host[]; total: number; query: GridQuery }) {
  const router = useRouter();
  const path = usePathname();
  const [loading, startTransition] = useTransition();
  // The controls show the new query at once, while the server is still working.
  const [shown, setShown] = useOptimistic(query);
  const change = (next: GridQuery) => startTransition(() => {
    setShown(next);
    router.replace(`${path}?${writeQuery(next)}`, { scroll: false });
  });
  return (
    <DataGrid label="Hosts" columns={columns} rows={rows} rowId={(h) => h.name} selectable pageSizes={PAGE_SIZES}
      server={{ total, query: shown, onQueryChange: change, loading, filterOptions: { site: SITES } }} />
  );
}
