import { useState } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { Calendar } from "../../registry/alterbyte/calendar";
import { Combobox, MultiCombobox } from "../../registry/alterbyte/combobox";
import { DateRangePicker } from "../../registry/alterbyte/date-picker";
import { EditCell } from "../../registry/alterbyte/grid-edit";
import { LocaleProvider } from "../../registry/alterbyte/locale";
import { Questionnaire } from "../../registry/alterbyte/questionnaire";
import { Resizable } from "../../registry/alterbyte/resizable";
import { SettingRow } from "../../registry/alterbyte/settings";
import { Trace } from "../../registry/alterbyte/trace";

const words = { Today: "Hari ini", "Pick an answer.": "Pilih jawaban.", Failed: "Gagal", "Go to the next month": "Bulan berikutnya" };

test("the calendar and its shortcuts follow the LocaleProvider", async () => {
  render(<LocaleProvider locale="id-ID" messages={words}><Calendar mode="single" defaultMonth={new Date(2026, 7, 1)} /><DateRangePicker label="Period" /></LocaleProvider>);
  expect(screen.getByText("Agustus 2026")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Bulan berikutnya" })).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: /Period/ }));
  expect(await screen.findByRole("button", { name: "Hari ini" })).toBeInTheDocument();
});

test("messages and state words are translated", async () => {
  render(<LocaleProvider messages={words}>
    <Questionnaire label="Q" questions={[{ name: "a", prompt: "Why?", choices: [{ value: "x", label: "X" }] }]} onSubmit={() => {}} />
    <Trace label="T" steps={[{ id: "1", title: "Step", status: "error" }]} />
  </LocaleProvider>);
  await userEvent.click(screen.getByRole("button", { name: "Send" }));
  expect(screen.getByRole("alert")).toHaveTextContent("Pilih jawaban.");
  expect(screen.getByRole("img", { name: "Gagal" })).toBeInTheDocument();
});

test("a combobox keeps its choice when the options are new objects on every render", async () => {
  function Form() {
    const [n, setN] = useState(0);
    const options = ["a", "b"].map((v) => ({ value: v, label: `Host ${v}` }));
    return <><button onClick={() => setN(n + 1)}>again</button><Combobox label="One" options={options} defaultValue="a" /></>;
  }
  render(<Form />);
  await userEvent.click(screen.getByRole("button", { name: "again" }));
  await userEvent.click(screen.getByRole("button", { name: "Show One" }));
  expect(await screen.findByRole("option", { name: /Host a/ })).toHaveAttribute("aria-selected", "true");
});

test("chips stay in the order they were picked", () => {
  const { container } = render(<MultiCombobox label="Many" options={["a", "b", "c"].map((v) => ({ value: v, label: v }))} value={["c", "a"]} onValueChange={() => {}} />);
  expect(Array.from(container.querySelectorAll(".ab-chip"), (c) => c.getAttribute("aria-label"))).toEqual(["c", "a"]);
});

test("a refused choice stays open when the reader moves on before the answer", async () => {
  let answer: (message: string) => void = () => {};
  render(<EditCell label="State" editor={["Up", "Down"]} value="Up" onSave={() => new Promise<string>((done) => { answer = done; })}>Up</EditCell>);
  await userEvent.click(screen.getByRole("button"));
  const field = screen.getByRole("combobox");
  fireEvent.change(field, { target: { value: "Down" } });
  fireEvent.blur(field);
  answer("Not allowed");
  expect(await screen.findByRole("alert")).toHaveTextContent("Not allowed");
});

test("text that is no number does not clear a number cell", async () => {
  const onSave = vi.fn();
  render(<EditCell label="CPU" editor="number" value="4" onSave={onSave}>4</EditCell>);
  await userEvent.click(screen.getByRole("button"));
  const field = screen.getByRole("spinbutton");
  fireEvent.change(field, { target: { value: "" } });
  Object.defineProperty(field, "validity", { value: { badInput: true } });
  fireEvent.keyDown(field, { key: "Enter" });
  await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Enter a number"));
  expect(onSave).not.toHaveBeenCalled();
});

test("right to left, the divider follows the arrow keys", () => {
  render(<div style={{ direction: "rtl" }}><Resizable label="Width" defaultSize={50}>{[<p key="a">a</p>, <p key="b">b</p>]}</Resizable></div>);
  const divider = screen.getByRole("separator");
  fireEvent.keyDown(divider, { key: "ArrowLeft" });
  expect(divider).toHaveAttribute("aria-valuenow", "55");
});

test("a setting keeps the description its control already has", () => {
  render(<SettingRow label="Name" hint="Shown in the header"><input aria-describedby="mine" /></SettingRow>);
  expect(screen.getByRole("textbox").getAttribute("aria-describedby")).toMatch(/^mine .+-note$/);
});
