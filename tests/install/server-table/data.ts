// app/hosts/data.ts: stands in for your database. Replace it with a query that uses LIMIT and OFFSET.
import type { GridQuery } from "@/components/alterbyte/data-grid";

export type Host = { name: string; site: string; cpu: number };
export const SITES = ["Bandung", "Jakarta", "Medan", "Surabaya"];
const HOSTS: Host[] = Array.from({ length: 5000 }, (_, i) => ({ name: `host-${String(i + 1).padStart(4, "0")}`, site: SITES[i % 4], cpu: (i * 37) % 100 }));

export async function findHosts({ page, pageSize, sort, search, filters }: GridQuery) {
  const found = HOSTS.filter((h) => h.name.includes(search.toLowerCase()) && (!filters.site || h.site === filters.site));
  if (sort) {
    const key = sort.id as keyof Host;
    found.sort((a, b) => (a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0) * (sort.desc ? -1 : 1));
  }
  return { rows: found.slice((page - 1) * pageSize, page * pageSize), total: found.length };
}
