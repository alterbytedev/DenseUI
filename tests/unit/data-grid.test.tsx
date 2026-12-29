import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DataGrid, type DataGridProps, type GridColumn } from "../../registry/alterbyte/data-grid";

type Host = { id: string; site: string; cpu: number | null };
const make = (n: number): Host[] => Array.from({ length: n }, (_, i) => ({ id: `h${i + 1}`, site: i % 2 ? "B" : "A", cpu: i === 0 ? null : (i * 7) % 10 }));
const columns: GridColumn<Host>[] = [
  { id: "id", header: "Host", value: (h) => h.id, hideable: false },
  { id: "site", header: "Site", value: (h) => h.site, filter: true },
  { id: "cpu", header: "CPU", value: (h) => h.cpu, align: "end" },
];
const grid = (rows: Host[], props: Partial<DataGridProps<Host>> = {}) => <DataGrid label="Hosts" columns={columns} rows={rows} rowId={(h) => h.id} {...props} />;
const ids = () => screen.getAllByRole("row").slice(1).map((r) => within(r).getAllByRole("cell").find((c) => /^h\d+$/.test(c.textContent ?? ""))?.textContent);

describe("DataGrid", () => {
  it("sorts numbers as numbers, keeps empty values last both ways, and sorts names naturally", async () => {
    render(grid(make(12)));
    const cpu = screen.getByRole("button", { name: "CPU" });
    await userEvent.click(cpu);
    expect(screen.getByRole("columnheader", { name: "CPU" })).toHaveAttribute("aria-sort", "descending");
    expect(ids().at(-1)).toBe("h1");
    await userEvent.click(cpu);
    expect(screen.getByRole("columnheader", { name: "CPU" })).toHaveAttribute("aria-sort", "ascending");
    expect(ids().at(-1)).toBe("h1");
    await userEvent.click(screen.getByRole("button", { name: "Host" }));
    expect(ids().slice(0, 3)).toEqual(["h1", "h2", "h3"]);
    expect(ids().at(-1)).toBe("h12");
  });

  it("filters by text and by column value, and says when nothing matches", async () => {
    render(grid(make(12)));
    await userEvent.selectOptions(screen.getByLabelText("Site"), "B");
    expect(ids()).toHaveLength(6);
    await userEvent.type(screen.getByLabelText("Filter Hosts"), "H1");
    expect(ids()).toEqual(["h10", "h12"]);
    expect(screen.getByRole("status")).toHaveTextContent("2 of 12 rows");
    await userEvent.type(screen.getByLabelText("Filter Hosts"), "zzz");
    expect(screen.getByText("No rows match")).toBeInTheDocument();
  });

  it("never hands filtered-out rows to an action", async () => {
    const run = vi.fn();
    render(grid(make(4), { selectable: true, actions: (rows, clear) => <button onClick={() => { run(rows.map((r) => r.id)); clear(); }}>Run</button> }));
    await userEvent.click(screen.getByLabelText("Select all rows"));
    await userEvent.selectOptions(screen.getByLabelText("Site"), "A");
    await userEvent.click(screen.getByRole("button", { name: "Run" }));
    expect(run).toHaveBeenCalledWith(["h1", "h3"]);
    expect(screen.getByRole("status")).toHaveTextContent("0 selected");
  });

  it("selects only the current page from the header", async () => {
    render(grid(make(12), { selectable: true, pageSize: 5 }));
    await userEvent.click(screen.getByLabelText("Select all rows on this page"));
    expect(screen.getByRole("status")).toHaveTextContent("5 selected");
  });

  it("selects a range with Shift", async () => {
    render(grid(make(6), { selectable: true }));
    const user = userEvent.setup();
    await user.click(screen.getByLabelText("Select h2"));
    await user.keyboard("{Shift>}");
    await user.click(screen.getByLabelText("Select h5"));
    await user.keyboard("{/Shift}");
    expect(screen.getByRole("status")).toHaveTextContent("4 selected");
  });

  it("pages, stays on the page when data refreshes, and steps back when it is gone", async () => {
    const { rerender } = render(grid(make(12), { pageSize: 5 }));
    await userEvent.click(screen.getByRole("button", { name: "Last page" }));
    expect(ids()).toEqual(["h11", "h12"]);
    rerender(grid(make(12), { pageSize: 5 }));
    expect(screen.getByText("Page 3 of 3")).toBeInTheDocument();
    rerender(grid(make(7), { pageSize: 5 }));
    expect(screen.getByText("Page 2 of 2")).toBeInTheDocument();
    expect(ids()).toEqual(["h6", "h7"]);
    await userEvent.type(screen.getByLabelText("Filter Hosts"), "h1");
    expect(screen.getByText("Page 1 of 1")).toBeInTheDocument();
  });

  it("hides and shows columns from the menu", async () => {
    render(grid(make(3)));
    await userEvent.click(screen.getByRole("button", { name: /Columns/ }));
    expect(screen.queryByRole("menuitemcheckbox", { name: "Host" })).not.toBeInTheDocument();
    await userEvent.click(await screen.findByRole("menuitemcheckbox", { name: "CPU" }));
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("columnheader", { name: "CPU" })).not.toBeInTheDocument();
  });
});
