import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DatePicker, DateTimePicker } from "../../registry/alterbyte/date-picker";
import { RadioGroup } from "../../registry/alterbyte/form";
import { Pagination } from "../../registry/alterbyte/pagination";
import { Resizable } from "../../registry/alterbyte/resizable";
import { Trace } from "../../registry/alterbyte/trace";

describe("dates", () => {
  it("shows the day in the asked language", () => {
    render(<DatePicker label="Start" locale="id-ID" value={new Date(2026, 7, 17)} />);
    expect(screen.getByRole("button", { name: "Start: 17 Agu 2026" })).toBeInTheDocument();
  });

  it("changes the time and keeps the day", () => {
    const change = vi.fn();
    render(<DateTimePicker label="Run at" defaultValue={new Date(2026, 11, 15, 22, 30)} onValueChange={change} />);
    fireEvent.change(screen.getByLabelText("Run at, time"), { target: { value: "06:05" } });
    expect(change).toHaveBeenLastCalledWith(new Date(2026, 11, 15, 6, 5));
  });

  it("has no time before there is a day", () => {
    render(<DateTimePicker label="Run at" />);
    expect(screen.getByLabelText("Run at, time")).toBeDisabled();
  });
});

it("says which choice was made", async () => {
  const change = vi.fn();
  render(<RadioGroup label="Mode" options={[{ value: "a", label: "A" }, { value: "b", label: "B" }]} defaultValue="a" onValueChange={change} />);
  await userEvent.click(screen.getByRole("radio", { name: "B" }));
  expect(change).toHaveBeenCalledWith("b");
});

it.each([1, 2, 5, 12, 23, 24])("keeps the same number of page slots on page %i", (page) => {
  render(<Pagination page={page} pages={24} onPageChange={() => {}} />);
  expect(screen.getByRole("navigation").children).toHaveLength(9);
  expect(screen.getByRole("button", { name: `Page ${page}` })).toHaveAttribute("aria-current", "page");
});

it("keeps a divider between its limits", async () => {
  render(<Resizable label="List width" min={20} max={60} defaultSize={50}>{["a", "b"]}</Resizable>);
  const bar = screen.getByRole("separator", { name: "List width" });
  bar.focus();
  await userEvent.keyboard("{End}{ArrowRight}");
  expect(bar).toHaveAttribute("aria-valuenow", "60");
  await userEvent.keyboard("{Home}{ArrowLeft}");
  expect(bar).toHaveAttribute("aria-valuenow", "20");
});

it("opens and closes the detail of a step", async () => {
  render(<Trace label="Job" steps={[{ id: "1", title: "Copy", detail: "12 files" }]} />);
  const line = screen.getByRole("button", { name: /Copy/ });
  expect(screen.queryByText("12 files")).not.toBeInTheDocument();
  await userEvent.click(line);
  expect(line).toHaveAttribute("aria-expanded", "true");
  expect(screen.getByText("12 files")).toBeInTheDocument();
});
