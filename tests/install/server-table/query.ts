// app/hosts/query.ts: the grid's query in the address bar, so a view can be shared and reloaded.
import type { GridQuery } from "@/components/alterbyte/data-grid";

export const PAGE_SIZES = [25, 50, 100];
// Only these may reach your database: the address bar is user input.
export const SORTABLE = ["name", "site", "cpu"];
export const FILTERS = ["site"];

export function readQuery(params: Record<string, string | string[] | undefined>): GridQuery {
  const one = (key: string) => (typeof params[key] === "string" ? params[key] : "");
  const page = Number(one("page"));
  const size = Number(one("size"));
  const [id, direction] = one("sort").split(".");
  return {
    page: Number.isInteger(page) && page > 0 ? page : 1,
    pageSize: PAGE_SIZES.includes(size) ? size : PAGE_SIZES[0],
    sort: SORTABLE.includes(id) ? { id, desc: direction === "desc" } : undefined,
    search: one("q").slice(0, 100),
    filters: Object.fromEntries(FILTERS.filter((f) => one(f)).map((f) => [f, one(f)])),
  };
}

export function writeQuery({ page, pageSize, sort, search, filters }: GridQuery): string {
  const params = new URLSearchParams(filters);
  if (page > 1) params.set("page", String(page));
  if (pageSize !== PAGE_SIZES[0]) params.set("size", String(pageSize));
  if (sort) params.set("sort", `${sort.id}.${sort.desc ? "desc" : "asc"}`);
  if (search) params.set("q", search);
  return params.toString();
}
