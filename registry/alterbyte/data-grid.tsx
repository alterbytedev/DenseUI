"use client";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import {
  columnFilteringFeature, columnVisibilityFeature, createFilteredRowModel, createPaginatedRowModel, createSortedRowModel, globalFilteringFeature,
  rowPaginationFeature, rowSelectionFeature, rowSortingFeature, tableFeatures, useTable, type ColumnDef, type RowSelectionState, type SortingState, type Updater,
} from "@tanstack/react-table";
import { Button } from "./button";
import { downloadCsv, toCsv } from "./csv";
import { cx } from "./cx";
import { cellClass, cellTitle, type Column } from "./data-table";
import { Input, Select } from "./form";
import { EditCell, type CellEditor } from "./grid-edit";
import { Menu, MenuCheckboxItem, MenuContent, MenuGroup, MenuTrigger } from "./menu";
import { useText } from "./locale";

export type GridColumn<T> = Column<T> & {
  /** Adds a list above the grid to show only rows with one value. */
  filter?: boolean;
  /** Default: true. */
  sortable?: boolean;
  /** Starts hidden. Users can show it from the Columns menu. */
  hidden?: boolean;
  /** False keeps it out of the Columns menu, so it is always visible. */
  hideable?: boolean;
  /** Stays in place when the grid scrolls sideways: "start" moves it to the front, "end" to the back. */
  pin?: "start" | "end";
  /** How the cell is edited. Needs onEdit. */
  edit?: CellEditor;
  /** Saves a new value, then pass the changed rows back. Return (or resolve to) a message to refuse it. */
  onEdit?: (row: T, value: string) => string | void | Promise<string | void>;
};

/** What a server-side grid asks for. */
export type GridQuery = {
  /** Starts at 1. */
  page: number;
  pageSize: number;
  sort?: { id: string; desc: boolean };
  search: string;
  /** Column id to the chosen value. Columns with no choice are left out. */
  filters: Record<string, string>;
};

export type GridServer = {
  /** Rows that match the query, on all pages. */
  total: number;
  query: GridQuery;
  /** Fetch the rows for this query, then pass them back with it. */
  onQueryChange: (query: GridQuery) => void;
  /** Dims the rows while new ones are on the way. */
  loading?: boolean;
  /** Why the last fetch failed. The rows from before stay. */
  error?: ReactNode;
  /** Adds a Retry button beside the error. */
  onRetry?: () => void;
  /** Choices for columns with `filter`: the grid only has one page to read them from. */
  filterOptions?: Record<string, string[]>;
};

export type DataGridProps<T> = {
  label: string;
  /** Keep this array outside the component or in useMemo. */
  columns: GridColumn<T>[];
  rows: T[];
  /** A stable id from your data, not the row index: selection depends on it. */
  rowId: (row: T) => string;
  /** Row checkboxes. Shift-click selects a range. */
  selectable?: boolean;
  /** Buttons for the selected rows. Rows hidden by a filter, or on another server page, are never included. */
  actions?: (selected: T[], clear: () => void) => ReactNode;
  searchable?: boolean;
  searchPlaceholder?: string;
  columnMenu?: boolean;
  /** Rows per page. Leave out to show all rows. Set it for more than a few hundred rows. */
  pageSize?: number;
  pageSizes?: number[];
  defaultSort?: { id: string; desc?: boolean };
  /** Sorting, filtering and pages are done by you: `rows` is one page. `pageSize` and `defaultSort` then come from `server.query`. */
  server?: GridServer;
  empty?: ReactNode;
  className?: string;
  /** Column edges can be dragged, or moved with the arrow keys. Double-click resets. */
  resizable?: boolean;
  /** Lets people pin columns to the left from the Columns menu. */
  pinnable?: boolean;
  /** Draws only the rows in view, for thousands of rows without pages. The grid needs a fixed height. */
  virtual?: boolean;
  /** Adds an Export CSV button and names the file. It takes the ticked rows, or else every row that passes the filters. */
  exportName?: string;
};

const features = tableFeatures({
  rowSortingFeature, sortedRowModel: createSortedRowModel(),
  columnFilteringFeature, globalFilteringFeature, filteredRowModel: createFilteredRowModel(),
  rowPaginationFeature, paginatedRowModel: createPaginatedRowModel(),
  rowSelectionFeature, columnVisibilityFeature,
});
type Value = string | number | undefined;
const compare = (a: Value, b: Value) =>
  typeof a === "number" && typeof b === "number" ? a - b : String(a).localeCompare(String(b), undefined, { numeric: true });
const PAGE_SIZES = [25, 50, 100, 250];
const SEARCH_DELAY = 300;
const MIN_WIDTH = 40;
const DEFAULT_WIDTH = 120;
const OVERSCAN = 10;
const PICK = "__pick";
type Sizes = Record<string, number>;

const measure = (table: HTMLTableElement) => Object.fromEntries(Array.from(table.querySelectorAll<HTMLElement>("thead th[data-col]"), (th) => [th.dataset.col!, th.offsetWidth]));

/** The search box of a server grid: it shows each key at once and asks a little later. */
function useServerSearch(server: GridServer | undefined) {
  const given = server?.query.search ?? "";
  const [draft, setDraft] = useState(given);
  const [seen, setSeen] = useState(given);
  const [sent, setSent] = useState(given);
  // A search set from outside, for example by the Back button, replaces what is typed.
  if (given !== seen) {
    setSeen(given);
    if (given !== sent) { setDraft(given); setSent(given); }
  }
  const latest = useRef(server);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => { latest.current = server; });
  useEffect(() => () => clearTimeout(timer.current), [given]);

  const ask = (patch: Partial<GridQuery>, search = draft) => {
    clearTimeout(timer.current);
    const now = latest.current;
    if (!now) return;
    setSent(search);
    now.onQueryChange({ ...now.query, page: 1, ...patch, search });
  };
  const type = (text: string) => {
    setDraft(text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => ask({}, text), SEARCH_DELAY);
  };
  return { draft, type, ask };
}

/** Arrow up and down move between the row checkboxes. */
function moveFocus(e: KeyboardEvent<HTMLElement>) {
  const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
  const target = e.target as HTMLElement;
  if (!step || !target.matches("[data-pick]")) return;
  const all = Array.from(e.currentTarget.querySelectorAll<HTMLElement>("[data-pick]"));
  const next = all[all.indexOf(target) + step];
  if (next) { e.preventDefault(); next.focus(); }
}

export function DataGrid<T>({ label, columns, rows, rowId, selectable, actions, searchable = true, searchPlaceholder = "Filter rows...", columnMenu = true, pageSize, pageSizes = PAGE_SIZES, defaultSort, server, empty = "No rows match", className, resizable, pinnable, virtual, exportName }: DataGridProps<T>) {
  const { t, locale } = useText();
  const [widths, setWidths] = useState<Sizes>({});
  const [pins, setPins] = useState<Record<string, "start" | "end" | undefined>>(() => Object.fromEntries(columns.map((c) => [c.id, c.pin])));
  const [offsets, setOffsets] = useState<Sizes>({});
  const [view0, setView] = useState({ top: 0, height: 600, row: 24 });
  const scroller = useRef<HTMLDivElement>(null);
  const tableEl = useRef<HTMLTableElement>(null);
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: pageSize ?? Number.MAX_SAFE_INTEGER });
  const search = useServerSearch(server);
  const query = server?.query;
  // A selection belongs to one view: on a server grid it is dropped when the query changes.
  const view = query ? JSON.stringify(query) : "";
  const [picked, setPicked] = useState<{ view: string; rows: RowSelectionState }>({ view, rows: {} });
  if (picked.view !== view) setPicked({ view, rows: {} });
  const byId = useMemo(() => new Map(columns.map((c) => [c.id, c])), [columns]);
  const defs = useMemo<ColumnDef<typeof features, T & object>[]>(() => columns.map((c) => ({
    id: c.id,
    accessorFn: (row: T) => c.value(row) ?? undefined,
    enableSorting: c.sortable !== false,
    enableHiding: c.hideable !== false,
    sortDescFirst: c.align === "end",
    sortUndefined: "last" as const,
    sortFn: (a, b, id) => compare(a.getValue<Value>(id), b.getValue<Value>(id)),
    filterFn: (row, id, wanted) => String(row.getValue<Value>(id) ?? "") === wanted,
  })), [columns]);

  const table = useTable({
    features,
    columns: defs,
    data: rows as (T & object)[],
    getRowId: (row) => rowId(row),
    state: {
      pagination: query ? { pageIndex: query.page - 1, pageSize: query.pageSize } : pagination,
      rowSelection: picked.view === view ? picked.rows : {},
      ...(query ? { sorting: query.sort ? [query.sort] : [], globalFilter: query.search, columnFilters: Object.entries(query.filters).map(([id, value]) => ({ id, value })) } : {}),
    },
    onRowSelectionChange: (next: Updater<RowSelectionState>) => setPicked((old) => ({ view, rows: typeof next === "function" ? next(old.view === view ? old.rows : {}) : next })),
    // Left out, not set to undefined, so the table keeps its own handling in the browser.
    ...(query ? { onSortingChange: (next: Updater<SortingState>) => search.ask({ sort: (typeof next === "function" ? next(query.sort ? [query.sort] : []) : next)[0] }) } : { onPaginationChange: setPagination }),
    manualPagination: !!query,
    manualSorting: !!query,
    manualFiltering: !!query,
    rowCount: server?.total,
    autoResetPageIndex: false, // live data must not throw the reader back to page 1
    enableMultiSort: false,
    enableSortingRemoval: false,
    globalFilterFn: (row, id, text: string) => String(row.getValue<Value>(id) ?? "").toLowerCase().includes(text.toLowerCase()),
    getColumnCanGlobalFilter: () => true,
    initialState: {
      sorting: defaultSort ? [{ id: defaultSort.id, desc: !!defaultSort.desc }] : [],
      columnVisibility: Object.fromEntries(columns.filter((c) => c.hidden).map((c) => [c.id, false])),
    },
  });

  const paged = !!query || pageSize !== undefined;
  const { pageIndex, pageSize: size } = query ? { pageIndex: query.page - 1, pageSize: query.pageSize } : pagination;
  const pages = Math.max(1, query ? Math.ceil(server.total / size) : table.getPageCount());
  // Rows went away through a filter or new data: step back to the last page that exists.
  if (!query && paged && pageIndex >= pages) setPagination({ ...pagination, pageIndex: pages - 1 });
  // On a server grid that is for the caller to do, and only once the total is known.
  const past = !!server && !server.loading && !server.error && server.total > 0 && server.query.page > pages;
  useEffect(() => { if (past) search.ask({ page: pages }); });
  const goTo = (index: number) => (query ? search.ask({ page: index + 1 }) : setPagination((p) => ({ ...p, pageIndex: index })));
  const firstPage = () => goTo(0);

  const shown = table.getRowModel().rows;
  const total = server ? server.total : table.getFilteredRowModel().rows.length;
  const selected = server ? table.getSelectedRowModel().rows : table.getFilteredSelectedRowModel().rows;
  const rank = (id: string) => (pins[id] === "start" ? 0 : pins[id] === "end" ? 2 : 1);
  const visible = [...table.getVisibleLeafColumns()].sort((a, b) => rank(a.id) - rank(b.id));
  const from = total ? pageIndex * (paged ? size : 0) + 1 : 0;
  const filterable = columns.filter((c) => c.filter);
  const sort = table.state.sorting[0];
  const count = (n: number) => (server || locale ? n.toLocaleString(locale ?? "en-US") : String(n));
  const searchText = query ? search.draft : ((table.state.globalFilter as string | undefined) ?? "");
  const onSearch = (text: string) => { if (query) search.type(text); else { table.setGlobalFilter(text); firstPage(); } };
  const filterValue = (id: string) => (query ? query.filters[id] : (table.getColumn(id)?.getFilterValue() as string | undefined)) ?? "";
  const onFilter = (id: string, value: string) => {
    if (!query) { table.getColumn(id)?.setFilterValue(value || undefined); firstPage(); return; }
    const filters = { ...query.filters, [id]: value };
    if (!value) delete filters[id];
    search.ask({ filters });
  };
  const options = (c: GridColumn<T>) => {
    if (!server) return [...new Set(rows.map((r) => String(c.value(r) ?? "")))].filter(Boolean).sort(compare);
    const given = server.filterOptions?.[c.id] ?? [];
    const chosen = server.query.filters[c.id];
    return chosen && !given.includes(chosen) ? [chosen, ...given] : given;
  };

  const pinned = visible.some((c) => pins[c.id]);
  // Each pinned column starts where the ones before it (or after it, at the end) stop.
  useLayoutEffect(() => {
    const el = tableEl.current;
    if (!el || !pinned) return;
    const sizes = measure(el);
    const next: Sizes = {};
    let at = 0;
    for (const id of [...(selectable ? [PICK] : []), ...visible.filter((c) => pins[c.id] === "start").map((c) => c.id)]) { next[id] = at; at += sizes[id] ?? 0; }
    at = 0;
    for (const id of visible.filter((c) => pins[c.id] === "end").map((c) => c.id).reverse()) { next[id] = at; at += sizes[id] ?? 0; }
    if (JSON.stringify(next) !== JSON.stringify(offsets)) setOffsets(next);
  });
  const fit = () => {
    const row = tableEl.current?.querySelector<HTMLElement>("tbody tr[data-row]")?.offsetHeight;
    const height = scroller.current?.clientHeight;
    setView((v) => ((row && row !== v.row) || (height && height !== v.height) ? { ...v, row: row || v.row, height: height || v.height } : v));
  };
  // Rows come and go while scrolling: hold the widths, so the columns do not move under the reader.
  const locked = Object.keys(widths).length > 0;
  useLayoutEffect(() => {
    const el = tableEl.current;
    if (!virtual || !el || !shown.length) return;
    if (!locked && el.offsetWidth) setWidths(measure(el));
    fit();
  });
  // A taller window or another density changes how many rows fit, without a render of this grid.
  useEffect(() => {
    if (!virtual || typeof ResizeObserver === "undefined") return;
    const watch = new ResizeObserver(() => fit());
    for (const el of [scroller.current, tableEl.current]) if (el) watch.observe(el);
    return () => watch.disconnect();
  }, [virtual]);
  const first = virtual ? Math.max(0, Math.min(Math.floor(view0.top / view0.row), shown.length) - OVERSCAN) : 0;
  const last = virtual ? Math.min(shown.length, first + Math.ceil(view0.height / view0.row) + OVERSCAN * 2) : shown.length;
  const span = visible.length + (selectable ? 1 : 0);
  const gap = (rows: number) => (rows > 0 ? <tr aria-hidden="true"><td colSpan={span} className="ab-gap-row" style={{ height: rows * view0.row }} /></tr> : null);

  const ids = [...(selectable ? [PICK] : []), ...visible.map((c) => c.id)];
  const widthOf = (id: string) => widths[id] ?? (id === PICK ? 26 : DEFAULT_WIDTH);
  const resize = (id: string, by: number, from?: Sizes) => {
    const base = from ?? (locked ? widths : measure(tableEl.current!));
    setWidths({ ...base, [id]: Math.max(MIN_WIDTH, (base[id] ?? DEFAULT_WIDTH) + by) });
  };
  const drag = (id: string) => (e: PointerEvent<HTMLElement>) => {
    e.preventDefault();
    const handle = e.currentTarget;
    const start = e.clientX;
    const base = measure(tableEl.current!);
    const way = getComputedStyle(handle).direction === "rtl" ? -1 : 1;
    handle.setPointerCapture(e.pointerId);
    const move = (m: globalThis.PointerEvent) => resize(id, (m.clientX - start) * way, base);
    const stop = () => { handle.removeEventListener("pointermove", move); handle.removeEventListener("lostpointercapture", stop); };
    handle.addEventListener("pointermove", move);
    handle.addEventListener("lostpointercapture", stop);
  };
  const place = (id: string): { "data-pin"?: string; style?: CSSProperties } => {
    const side = id === PICK ? (visible.some((c) => pins[c.id] === "start") ? "start" : undefined) : pins[id];
    return side ? { "data-pin": side, style: side === "start" ? { insetInlineStart: offsets[id] ?? 0 } : { insetInlineEnd: offsets[id] ?? 0 } } : {};
  };
  const exportRows = () => {
    const rows = selected.length ? selected : server ? shown : table.getPrePaginatedRowModel().rows;
    const cols = visible.map((col) => byId.get(col.id)!);
    downloadCsv(exportName!, toCsv([cols.map((c) => c.header), ...rows.map((r) => cols.map((c) => c.value(r.original)))]));
  };

  return (
    <div className={cx("ab-grid", className)}>
      <div className="ab-grid-bar">
        {searchable ? <Input type="search" aria-label={t("Filter {label}", { label })} placeholder={t(searchPlaceholder)} value={searchText} onChange={(e) => onSearch(e.target.value)} /> : null}
        {filterable.map((c) => (
          <Select key={c.id} aria-label={c.header} value={filterValue(c.id)} onChange={(e) => onFilter(c.id, e.target.value)}>
            <option value="">{t("{name}: all", { name: c.header })}</option>
            {options(c).map((v) => <option key={v} value={v}>{v}</option>)}
          </Select>
        ))}
        {actions?.(selected.map((r) => r.original), () => table.setRowSelection({}))}
        <span className="ab-grid-end">
          <span role="status">{selectable ? `${t("{n} selected", { n: selected.length })}, ` : ""}{server?.loading ? t("Loading...") : server || total === rows.length ? t("{n} rows", { n: count(total) }) : t("{n} of {total} rows", { n: count(total), total: count(rows.length) })}</span>
          {exportName ? <Button onClick={exportRows} disabled={!shown.length}>{t(server && !selected.length ? "Export page" : "Export CSV")}</Button> : null}
          {columnMenu ? (
            <Menu>
              <MenuTrigger>{t("Columns")}</MenuTrigger>
              <MenuContent align="end">
                {table.getAllLeafColumns().filter((c) => c.getCanHide()).map((c) => (
                  <MenuCheckboxItem key={c.id} checked={c.getIsVisible()} disabled={c.getIsVisible() && visible.length === 1} onCheckedChange={(on) => c.toggleVisibility(on)}>{byId.get(c.id)?.header}</MenuCheckboxItem>
                ))}
                {pinnable ? (
                  <MenuGroup label={t("Pinned to the left")}>
                    {table.getAllLeafColumns().map((c) => <MenuCheckboxItem key={c.id} checked={pins[c.id] === "start"} onCheckedChange={(on) => setPins((p) => ({ ...p, [c.id]: on ? "start" : undefined }))}>{byId.get(c.id)?.header}</MenuCheckboxItem>)}
                  </MenuGroup>
                ) : null}
              </MenuContent>
            </Menu>
          ) : null}
        </span>
      </div>
      {server?.error ? <div role="alert" className="ab-grid-error"><span>{server.error}</span>{server.onRetry ? <Button onClick={server.onRetry}>{t("Retry")}</Button> : null}</div> : null}
      <div ref={scroller} role="group" aria-label={t("{label}, table", { label })} tabIndex={0} className="ab-scroll" aria-busy={server?.loading || undefined}
        onScroll={virtual ? (e) => { const { scrollTop: top, clientHeight: height } = e.currentTarget; setView((v) => ({ ...v, top, height })); } : undefined}>
        <table ref={tableEl} className="ab-table ab-table-grid" onKeyDown={moveFocus} data-fixed={locked || undefined} data-virtual={virtual || undefined} aria-rowcount={virtual ? shown.length + 1 : undefined}
          style={locked ? { width: ids.reduce((sum, id) => sum + widthOf(id), 0) } : undefined}>
          {locked ? <colgroup>{ids.map((id) => <col key={id} style={{ width: widthOf(id) }} />)}</colgroup> : null}
          <thead><tr>
            {selectable ? (
              <th scope="col" className="ab-pick" data-col={PICK} {...place(PICK)}><label>
                <input type="checkbox" data-pick aria-label={t(paged ? "Select all rows on this page" : "Select all rows")} checked={total > 0 && table.getIsAllPageRowsSelected()} ref={(el) => { if (el) el.indeterminate = table.getIsSomePageRowsSelected() && !table.getIsAllPageRowsSelected(); }} onChange={table.getToggleAllPageRowsSelectedHandler()} />
              </label></th>
            ) : null}
            {visible.map((col) => {
              const c = byId.get(col.id)!;
              const on = sort?.id === col.id;
              return (
                <th key={col.id} scope="col" data-col={col.id} data-pin={place(col.id)["data-pin"]} className={cx(c.align === "end" && "ab-end", c.className)} style={{ width: c.width, ...place(col.id).style }} aria-sort={on ? (sort.desc ? "descending" : "ascending") : undefined}>
                  {col.getCanSort() ? <button type="button" onClick={col.getToggleSortingHandler()}>{c.header}{on ? <span aria-hidden="true">{sort.desc ? " ▾" : " ▴"}</span> : null}</button> : <span className="ab-th-text">{c.header}</span>}
                  {resizable ? (
                    <span role="separator" aria-orientation="vertical" aria-label={t("Resize {name}", { name: c.header })} aria-valuenow={widths[col.id] ?? DEFAULT_WIDTH} tabIndex={0} className="ab-resize"
                      onPointerDown={drag(col.id)} onDoubleClick={() => setWidths({})}
                      onKeyDown={(e) => {
                        const step = { ArrowLeft: -10, ArrowRight: 10 }[e.key];
                        if (step) { e.preventDefault(); resize(col.id, step * (getComputedStyle(e.currentTarget).direction === "rtl" ? -1 : 1)); }
                      }} />
                  ) : null}
                </th>
              );
            })}
          </tr></thead>
          <tbody>
            {shown.length === 0 ? <tr><td colSpan={span} className="ab-empty">{server?.loading ? t("Loading...") : typeof empty === "string" ? t(empty) : empty}</td></tr> : null}
            {gap(first)}
            {shown.slice(first, last).map((row, i) => (
              <tr key={row.id} data-row data-odd={virtual && (first + i) % 2 ? true : undefined} data-selected={row.getIsSelected() || undefined} aria-rowindex={virtual ? first + i + 2 : undefined}>
                {selectable ? <td className="ab-pick" {...place(PICK)}><label><input type="checkbox" data-pick aria-label={t("Select {name}", { name: row.id })} checked={row.getIsSelected()} onChange={row.getToggleSelectedHandler()} /></label></td> : null}
                {visible.map((col) => {
                  const c = byId.get(col.id)!;
                  const content = c.cell ? c.cell(row.original) : c.value(row.original);
                  return (
                    <td key={col.id} title={cellTitle(c, row.original)} className={cellClass(c)} {...place(col.id)}>
                      {c.edit && c.onEdit ? <EditCell label={`${c.header} ${row.id}`} editor={c.edit} value={String(c.value(row.original) ?? "")} onSave={(value) => c.onEdit!(row.original, value)}>{content}</EditCell> : content}
                    </td>
                  );
                })}
              </tr>
            ))}
            {gap(shown.length - last)}
          </tbody>
        </table>
      </div>
      {paged ? (
        <nav aria-label={t("{label} pages", { label })} className="ab-grid-pages">
          <Select aria-label={t("Rows per page")} value={size} onChange={(e) => (query ? search.ask({ pageSize: Number(e.target.value) }) : setPagination({ pageIndex: 0, pageSize: Number(e.target.value) }))}>
            {[...new Set([...pageSizes, query ? size : pageSize!])].sort((a, b) => a - b).map((n) => <option key={n} value={n}>{t("{n} per page", { n })}</option>)}
          </Select>
          <span>{t("{from}–{to} of {total}", { from: count(from), to: count(Math.min(from + shown.length - 1, total)), total: count(total) })}</span>
          <Button aria-label={t("First page")} disabled={pageIndex === 0} onClick={firstPage}>«</Button>
          <Button aria-label={t("Previous page")} disabled={pageIndex === 0} onClick={() => goTo(pageIndex - 1)}>‹</Button>
          <span>{t("Page {n} of {total}", { n: count(pageIndex + 1), total: count(pages) })}</span>
          <Button aria-label={t("Next page")} disabled={pageIndex >= pages - 1} onClick={() => goTo(pageIndex + 1)}>›</Button>
          <Button aria-label={t("Last page")} disabled={pageIndex >= pages - 1} onClick={() => goTo(pages - 1)}>»</Button>
        </nav>
      ) : null}
    </div>
  );
}
