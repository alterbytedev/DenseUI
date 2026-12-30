"use client";

import { useEffect, useState } from "react";
import { DataGrid, type GridColumn, type GridQuery } from "../../registry/alterbyte/data-grid";

type Host = { id: string; site: string };
const SITES = ["Jakarta", "Surabaya"];
const columns: GridColumn<Host>[] = [
  { id: "id", header: "Host", value: (h) => h.id },
  { id: "site", header: "Site", value: (h) => h.site, filter: true },
];

// Stands in for your API: it answers one page, a little later.
const HOSTS: Host[] = Array.from({ length: 1000 }, (_, i) => ({ id: `host-${String(i + 1).padStart(4, "0")}`, site: SITES[i % 2] }));
function answer({ page, pageSize, sort, search, filters }: GridQuery) {
  const found = HOSTS.filter((h) => h.id.includes(search) && (!filters.site || h.site === filters.site));
  if (sort) found.sort((a, b) => a[sort.id as keyof Host].localeCompare(b[sort.id as keyof Host]) * (sort.desc ? -1 : 1));
  return { rows: found.slice((page - 1) * pageSize, page * pageSize), total: found.length };
}

export default function Example() {
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 25, search: "", filters: {} });
  const key = JSON.stringify(query);
  const [result, setResult] = useState({ key: "", rows: [] as Host[], total: 0 });
  useEffect(() => {
    // Clearing the timer drops the answer to a query that is no longer wanted.
    const timer = setTimeout(() => setResult({ key: JSON.stringify(query), ...answer(query) }), 400);
    return () => clearTimeout(timer);
  }, [query]);
  return (
    <div className="flex h-80 flex-col">
      <DataGrid label="Hosts" columns={columns} rows={result.rows} rowId={(h) => h.id}
        server={{ total: result.total, query, onQueryChange: setQuery, loading: result.key !== key, filterOptions: { site: SITES } }} />
    </div>
  );
}
