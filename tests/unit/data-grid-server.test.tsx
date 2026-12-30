import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { DataGrid, type GridColumn, type GridQuery, type GridServer } from "../../registry/alterbyte/data-grid";

type Host = { id: string; site: string };
const columns: GridColumn<Host>[] = [{ id: "id", header: "Host", value: (h) => h.id }, { id: "site", header: "Site", value: (h) => h.site, filter: true }];
const START: GridQuery = { page: 1, pageSize: 25, search: "", filters: {} };
const rowsFor = (q: GridQuery) => [{ id: `p${q.page}-a`, site: "A" }, { id: `p${q.page}-b`, site: "B" }];

function Grid({ asked = () => {}, start = START, ...server }: Partial<GridServer> & { asked?: (q: GridQuery) => void; start?: GridQuery }) {
  const [query, setQuery] = useState(start);
  return <DataGrid label="Hosts" columns={columns} rows={rowsFor(query)} rowId={(h) => h.id} selectable actions={(rows) => <span data-testid="picked">{rows.map((r) => r.id).join()}</span>}
    server={{ total: 1000, filterOptions: { site: ["A", "B", "C"] }, ...server, query, onQueryChange: (q) => { asked(q); setQuery(q); } }} />;
}

describe("DataGrid on a server", () => {
  it("shows the rows it was given, and asks for pages, sort and filters", async () => {
    const asked = vi.fn();
    render(<Grid asked={asked} />);
    expect(screen.getByRole("status")).toHaveTextContent("1,000 rows");
    expect(screen.getByText("Page 1 of 40")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Last page" }));
    expect(asked).toHaveBeenLastCalledWith({ ...START, page: 40 });
    await userEvent.click(screen.getByRole("button", { name: "Host" }));
    expect(asked).toHaveBeenLastCalledWith({ ...START, sort: { id: "id", desc: false } });
    await userEvent.selectOptions(screen.getByLabelText("Site"), "C");
    expect(asked).toHaveBeenLastCalledWith({ ...START, sort: { id: "id", desc: false }, filters: { site: "C" } });
    expect(screen.getByText("p1-a")).toBeInTheDocument(); // not filtered in the browser
    await userEvent.selectOptions(screen.getByLabelText("Site"), "");
    expect(asked.mock.lastCall![0].filters).toEqual({});
  });

  it("asks once after the typing stops, and keeps what is typed", () => {
    vi.useFakeTimers();
    const asked = vi.fn();
    render(<Grid asked={asked} start={{ ...START, page: 3 }} />);
    const box = screen.getByLabelText("Filter Hosts");
    fireEvent.change(box, { target: { value: "w" } });
    act(() => vi.advanceTimersByTime(200));
    fireEvent.change(box, { target: { value: "we" } });
    expect(box).toHaveValue("we");
    expect(asked).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(300));
    expect(asked.mock.calls).toEqual([[{ ...START, search: "we" }]]);
    vi.useRealTimers();
  });

  it("carries text that is still waiting when the page changes", async () => {
    const asked = vi.fn();
    render(<Grid asked={asked} />);
    await userEvent.type(screen.getByLabelText("Filter Hosts"), "db");
    await userEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(asked.mock.calls).toEqual([[{ ...START, page: 2, search: "db" }]]);
  });

  it("drops the selection when the query changes", async () => {
    render(<Grid />);
    await userEvent.click(screen.getByLabelText("Select p1-a"));
    expect(screen.getByTestId("picked")).toHaveTextContent("p1-a");
    await userEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(screen.getByRole("status")).toHaveTextContent("0 selected");
    await userEvent.click(screen.getByRole("button", { name: "Previous page" }));
    expect(screen.getByLabelText("Select p1-a")).not.toBeChecked();
  });

  it("says when it is loading or failed, and can retry", async () => {
    const retry = vi.fn();
    const { rerender } = render(<Grid loading />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading...");
    expect(screen.getByRole("group", { name: "Hosts, table" })).toHaveAttribute("aria-busy", "true");
    rerender(<Grid error="No answer" onRetry={retry} />);
    expect(screen.getByRole("alert")).toHaveTextContent("No answer");
    await userEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(retry).toHaveBeenCalled();
  });

  it("steps back from a page that no longer exists", () => {
    const asked = vi.fn();
    render(<Grid asked={asked} total={30} start={{ ...START, page: 9 }} />);
    expect(asked).toHaveBeenLastCalledWith({ ...START, page: 2 });
  });
});
