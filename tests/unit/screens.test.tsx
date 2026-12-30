import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { BarChart } from "../../registry/alterbyte/bar-chart";
import { DesktopOnly } from "../../registry/alterbyte/desktop-only";
import { Input } from "../../registry/alterbyte/form";
import { LoginScreen } from "../../registry/alterbyte/login-screen";
import { SettingRow } from "../../registry/alterbyte/settings";
import { ShareBar } from "../../registry/alterbyte/share-bar";
import { Switch } from "../../registry/alterbyte/switch";
import { ThemeProvider, ThemeSwitch } from "../../registry/alterbyte/theme";

describe("LoginScreen", () => {
  it("does not call onSubmit while a field is empty", async () => {
    const onSubmit = vi.fn();
    render(<LoginScreen product="P" onSubmit={onSubmit} />);
    await userEvent.click(screen.getByRole("button", { name: "Sign in" }));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText("Enter your password")).toBeTruthy();
  });
  it("hands over what was typed and shows a failure", async () => {
    const onSubmit = vi.fn().mockRejectedValue(new Error("offline"));
    render(<LoginScreen product="P" onSubmit={onSubmit} />);
    await userEvent.type(screen.getByLabelText("User name"), " ana ");
    await userEvent.type(screen.getByLabelText("Password"), "pw");
    await userEvent.click(screen.getByRole("checkbox"));
    await userEvent.click(screen.getByRole("button", { name: "Sign in" }));
    expect(onSubmit).toHaveBeenCalledWith({ username: "ana", password: "pw", remember: true });
    expect(screen.getByRole("alert").textContent).toBe("Sign-in failed. Try again.");
  });
});

it("names a setting's control and reads its hint or error", () => {
  render(<>
    <SettingRow label="Name" hint="Shown in the header"><Input /></SettingRow>
    <SettingRow label="Alerts"><Switch /></SettingRow>
    <SettingRow label="Seconds" error="Too low"><Input /></SettingRow>
  </>);
  expect(screen.getByRole("textbox", { name: "Name", description: "Shown in the header" })).toBeTruthy();
  expect(screen.getByRole("switch", { name: "Alerts" })).toBeTruthy();
  expect(screen.getByRole("textbox", { name: "Seconds", description: "Too low" }).getAttribute("aria-invalid")).toBe("true");
});

it("writes every share and its percentage, also when the total is zero", () => {
  const { rerender } = render(<ShareBar label="Disk" items={[{ name: "Data", value: 3 }, { name: "Free", value: 1 }]} />);
  expect(screen.getByRole("group", { name: "Disk" }).textContent).toContain("75.0%");
  rerender(<ShareBar label="Disk" items={[{ name: "Data", value: 0 }]} />);
  expect(screen.getByRole("group", { name: "Disk" }).textContent).toContain("0.0%");
});

it("shows a bar chart's numbers as a table", () => {
  render(<BarChart table label="Size" categories={["a", "b"]} series={[{ name: "GB", values: [1200, 5] }]} />);
  expect(screen.getByRole("cell", { name: "1,200" })).toBeTruthy();
});

it("sets the theme on a wrapper and remembers it", async () => {
  localStorage.clear();
  const { container } = render(<ThemeProvider><ThemeSwitch /></ThemeProvider>);
  await userEvent.selectOptions(screen.getByLabelText("Theme"), "dark");
  expect(container.querySelector("[data-theme]")!.getAttribute("data-theme")).toBe("dark");
  expect(localStorage.getItem("ab-theme")).toBe("dark");
});

it("shows the screen on a wide window and a message on a narrow one", () => {
  for (const wide of [true, false]) {
    vi.stubGlobal("matchMedia", () => ({ matches: wide, addEventListener() {}, removeEventListener() {} }));
    const { unmount } = render(<DesktopOnly><p>Console</p></DesktopOnly>);
    expect(screen.queryByText("Console") !== null).toBe(wide);
    expect(screen.queryByRole("alert") !== null).toBe(!wide);
    unmount();
    vi.unstubAllGlobals();
  }
});
