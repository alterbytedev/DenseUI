import { useEffect, useRef, useState } from "react";
import { Button } from "../registry/alterbyte/button";
import { DataGrid, type GridColumn, type GridQuery } from "../registry/alterbyte/data-grid";
import { DateRangePicker, type DateRange } from "../registry/alterbyte/date-picker";
import { Checkbox } from "../registry/alterbyte/form";
import { ObjectHeader } from "../registry/alterbyte/object-header";
import { StatusText } from "../registry/alterbyte/status";
import { toast } from "../registry/alterbyte/toast";

const SITES = ["Jakarta", "Surabaya", "Bandung", "Medan"];

/* ---- Orders: sorted, filtered and paged by a pretend server ---- */

type Order = { id: string; customer: string; site: string; state: "Paid" | "Waiting" | "Failed"; total: number; day: string };
const ORDER_STATES = ["Paid", "Waiting", "Failed"] as const;
const CUSTOMERS = ["Sinar Jaya", "Mitra Abadi", "Karya Utama", "Nusantara Tekno", "Bumi Lestari", "Cahaya Timur", "Delta Logistik"];
let orders: Order[] | undefined;
const allOrders = () => (orders ??= Array.from({ length: 100_000 }, (_, i) => ({
  id: `ORD-${String(100_000 - i).padStart(6, "0")}`, customer: CUSTOMERS[(i * 11) % CUSTOMERS.length], site: SITES[(i * 7) % 4],
  state: ORDER_STATES[i % 17 === 5 ? 2 : i % 6 === 2 ? 1 : 0], total: ((i * 7919) % 90_000) + 1000, day: `2026-${String(12 - Math.floor(i / 9000)).padStart(2, "0")}-${String(28 - (Math.floor(i / 330) % 28)).padStart(2, "0")}`,
})));
const isoDay = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
/** Stands in for the API and its database. */
function findOrders({ page, pageSize, sort, search, filters }: GridQuery, period?: DateRange) {
  const text = search.trim().toLowerCase();
  let found = allOrders().filter((o) => (!text || o.id.toLowerCase().includes(text) || o.customer.toLowerCase().includes(text)) && (!filters.site || o.site === filters.site) && (!filters.state || o.state === filters.state) && (!period?.from || o.day >= isoDay(period.from)) && (!period?.to || o.day <= isoDay(period.to)));
  if (sort) {
    const key = sort.id as keyof Order;
    found = [...found].sort((a, b) => (a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0) * (sort.desc ? -1 : 1));
  }
  return { rows: found.slice((page - 1) * pageSize, page * pageSize), total: found.length };
}
const ORDER_COLUMNS: GridColumn<Order>[] = [
  { id: "id", header: "Order", value: (o) => o.id, mono: true, hideable: false },
  { id: "customer", header: "Customer", value: (o) => o.customer },
  { id: "site", header: "Site", value: (o) => o.site, filter: true },
  { id: "state", header: "State", value: (o) => o.state, filter: true, cell: (o) => <StatusText tone={o.state === "Paid" ? "ok" : o.state === "Waiting" ? "warning" : "critical"}>{o.state}</StatusText> },
  { id: "total", header: "Total, thousand", value: (o) => o.total, align: "end", cell: (o) => o.total.toLocaleString("en-US") },
  { id: "day", header: "Day", value: (o) => o.day },
];

export function Orders() {
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 50, search: "", filters: {} });
  const [attempt, setAttempt] = useState(0);
  const failNext = useRef(false);
  const [fail, setFail] = useState(false);
  const [period, setPeriod] = useState<DateRange>();
  const key = `${attempt} ${JSON.stringify([query, period])}`;
  const [result, setResult] = useState({ key: "", rows: [] as Order[], total: 0, failed: false });
  useEffect(() => {
    // Clearing the timer drops the answer to a query that is no longer wanted.
    const timer = setTimeout(() => {
      const failed = failNext.current;
      failNext.current = false;
      setFail(false);
      setResult((old) => (failed ? { ...old, key, failed } : { key, failed, ...findOrders(query, period) }));
    }, 400);
    return () => clearTimeout(timer);
  }, [key, query, period]);
  return (
    <>
      <ObjectHeader title="Orders" facts={[{ label: "Stored", value: "100,000" }, { label: "Sent to the browser", value: result.rows.length }]}>
        <DateRangePicker label="Period" placeholder="All days" value={period} onValueChange={(next) => { setPeriod(next); setQuery((q) => ({ ...q, page: 1 })); }} />
        <Checkbox label="Fail the next request" checked={fail} onChange={(e) => { failNext.current = e.target.checked; setFail(e.target.checked); }} />
      </ObjectHeader>
          <DataGrid resizable pinnable exportName="orders" label="Orders" columns={ORDER_COLUMNS} rows={result.rows} rowId={(o) => o.id} selectable
            actions={(rows) => <Button disabled={!rows.length} onClick={() => toast({ title: `${rows.length} invoice${rows.length === 1 ? "" : "s"} queued (demo only)` })}>Send invoice</Button>}
            server={{ total: result.total, query, onQueryChange: setQuery, loading: result.key !== key, error: result.failed && result.key === key ? "The server did not answer." : undefined,
              onRetry: () => setAttempt(attempt + 1), filterOptions: { site: [...SITES].sort(), state: [...ORDER_STATES] } }} />
    </>
  );
}
