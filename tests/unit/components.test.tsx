import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { AppHeader, AppShell, Main, Sidebar, StatusBar, Toolbar } from "../../registry/alterbyte/app-shell";
import { Badge } from "../../registry/alterbyte/badge";
import { Button } from "../../registry/alterbyte/button";
import { Checkbox, Field, Input, Select } from "../../registry/alterbyte/form";

describe("Button", () => {
  it("does not submit a form unless asked to", async () => {
    const submit = vi.fn((e: React.FormEvent) => e.preventDefault());
    render(<form onSubmit={submit}><Button>Plain</Button><Button type="submit">Send</Button></form>);
    await userEvent.click(screen.getByRole("button", { name: "Plain" }));
    expect(submit).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(submit).toHaveBeenCalledOnce();
  });

  it("keeps the caller's className, props and ref", () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Button ref={ref} className="mine" variant="danger" disabled>Delete</Button>);
    expect(ref.current).toHaveClass("ab-btn", "mine");
    expect(ref.current).toHaveAttribute("data-variant", "danger");
    expect(ref.current).toBeDisabled();
  });
});

describe("Checkbox", () => {
  it("toggles from its label and from the keyboard", async () => {
    render(<Checkbox label="Monitor" />);
    const box = screen.getByRole("checkbox", { name: "Monitor" });
    await userEvent.click(screen.getByText("Monitor"));
    expect(box).toBeChecked();
    box.focus();
    await userEvent.keyboard(" ");
    expect(box).not.toBeChecked();
  });
});

describe("Field", () => {
  it("connects the label and the hint", () => {
    render(<Field label="Hostname" hint="Example: host-01"><Input /></Field>);
    const input = screen.getByLabelText("Hostname");
    expect(input).toHaveAccessibleDescription("Example: host-01");
    expect(input).not.toHaveAttribute("aria-invalid");
  });

  it("shows the error in place of the hint and marks the control invalid", () => {
    render(<Field label="Hostname" hint="Example" error="Required"><Input /></Field>);
    const input = screen.getByLabelText("Hostname");
    expect(input).toHaveAccessibleDescription("Required");
    expect(input).toBeInvalid();
    expect(screen.queryByText("Example")).not.toBeInTheDocument();
  });

  it("falls back to the hint when the error is an empty string", () => {
    render(<Field label="Hostname" hint="Example" error=""><Input /></Field>);
    expect(screen.getByLabelText("Hostname")).toHaveAccessibleDescription("Example");
  });

  it("keeps the control's own id and description", () => {
    render(<><p id="extra">Shared note</p><Field label="Env" hint="Pick one"><Select id="env" aria-describedby="extra"><option>Prod</option></Select></Field></>);
    const select = screen.getByLabelText("Env");
    expect(select).toHaveAttribute("id", "env");
    expect(select).toHaveAccessibleDescription("Shared note Pick one");
  });
});

describe("Badge", () => {
  it("is neutral by default", () => {
    render(<><Badge>A</Badge><Badge tone="ok">B</Badge></>);
    expect(screen.getByText("A")).toHaveAttribute("data-tone", "neutral");
    expect(screen.getByText("B")).toHaveAttribute("data-tone", "ok");
  });
});

describe("App shell", () => {
  it("exposes page landmarks", () => {
    render(<AppShell><AppHeader /><Toolbar aria-label="Actions" /><Sidebar title="Tree" /><Main /><StatusBar /></AppShell>);
    for (const role of ["banner", "complementary", "main", "contentinfo"]) expect(screen.getByRole(role)).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Actions" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Tree" })).toBeInTheDocument();
  });
});
