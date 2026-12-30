import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "../../registry/alterbyte/button";
import { CommandPalette, type CommandGroup } from "../../registry/alterbyte/command-palette";
import { ConfirmDialog, Dialog } from "../../registry/alterbyte/dialog";
import { Drawer } from "../../registry/alterbyte/drawer";
import { EmptyState } from "../../registry/alterbyte/empty-state";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "../../registry/alterbyte/menu";
import { Progress } from "../../registry/alterbyte/progress";
import { Toaster, toast } from "../../registry/alterbyte/toast";

describe("Dialog and Drawer", () => {
  it.each([["Dialog", Dialog], ["Drawer", Drawer]])("%s opens in the density of its place, and Escape returns the focus", async (_name, Overlay) => {
    render(<div data-density="ultra"><Overlay title="Edit host" description="Change the name" trigger={<Button>Edit</Button>}><input aria-label="Name" /></Overlay></div>);
    await userEvent.click(screen.getByRole("button", { name: "Edit" }));
    const dialog = await screen.findByRole("dialog", { name: "Edit host" });
    expect(dialog).toHaveAccessibleDescription("Change the name");
    expect(dialog).toHaveAttribute("data-density", "ultra");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(screen.getByRole("button", { name: "Edit" })).toHaveFocus();
  });
});

describe("ConfirmDialog", () => {
  const open = async (onConfirm: () => unknown) => {
    render(<ConfirmDialog title="End session?" confirmLabel="End" danger trigger={<Button>Ask</Button>} onConfirm={onConfirm} />);
    await userEvent.click(screen.getByRole("button", { name: "Ask" }));
    await screen.findByRole("alertdialog", { name: "End session?" });
  };

  it("does nothing on Cancel, which has the focus first", async () => {
    const run = vi.fn();
    await open(run);
    await waitFor(() => expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus());
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
    expect(run).not.toHaveBeenCalled();
  });

  it("stays open while working, cannot be confirmed twice, then closes", async () => {
    let finish!: () => void;
    const run = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
    await open(run);
    await userEvent.click(screen.getByRole("button", { name: "End" }));
    expect(screen.getByRole("button", { name: "Working..." })).toBeDisabled();
    await userEvent.keyboard("{Escape}");
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    await act(async () => finish());
    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
    expect(run).toHaveBeenCalledOnce();
  });

  it("stays open when the action fails", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    await open(() => Promise.reject(new Error("no")));
    await userEvent.click(screen.getByRole("button", { name: "End" }));
    expect(await screen.findByRole("button", { name: "End" })).toBeEnabled();
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    log.mockRestore();
  });
});

it("Menu runs an item from the keyboard", async () => {
  const run = vi.fn();
  render(<Menu><MenuTrigger>Actions</MenuTrigger><MenuContent><MenuItem onClick={run}>Restart</MenuItem><MenuItem danger>Delete</MenuItem></MenuContent></Menu>);
  await userEvent.tab();
  await userEvent.keyboard("{Enter}");
  await waitFor(() => expect(screen.getByRole("menuitem", { name: "Restart" })).toHaveFocus());
  await userEvent.keyboard("{Enter}");
  expect(run).toHaveBeenCalledOnce();
});

it("toast shows a title, a tone and an action, and can be closed", async () => {
  const undo = vi.fn();
  render(<Toaster />);
  act(() => void toast({ title: "Session ended", tone: "ok", action: { label: "Undo", onClick: undo } }));
  expect(await screen.findByText("Session ended")).toBeInTheDocument();
  expect(screen.getByRole("img", { name: "OK", hidden: true })).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Undo", hidden: true }));
  expect(undo).toHaveBeenCalledOnce();
  await waitFor(() => expect(screen.queryByText("Session ended")).not.toBeInTheDocument());
});

describe("CommandPalette", () => {
  const run = vi.fn();
  const groups: CommandGroup[] = [{ label: "Databases", items: [{ id: "erp", label: "Open ERP", run: () => run("erp") }, { id: "crm", label: "Open CRM", keywords: "customers", run: () => run("crm") }] }];

  it("opens with Ctrl+K, finds by keyword, runs with Enter and closes", async () => {
    render(<CommandPalette groups={groups} />);
    await userEvent.keyboard("{Control>}k{/Control}");
    const input = await screen.findByRole("combobox", { name: "Command palette" });
    await waitFor(() => expect(input).toHaveFocus());
    await userEvent.type(input, "custom");
    expect(screen.queryByRole("option", { name: "Open ERP" })).not.toBeInTheDocument();
    await userEvent.keyboard("{Enter}");
    expect(run).toHaveBeenCalledWith("crm");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("says when nothing matches", async () => {
    render(<CommandPalette groups={groups} trigger={<Button>Search</Button>} />);
    await userEvent.click(screen.getByRole("button", { name: "Search" }));
    await userEvent.type(await screen.findByRole("combobox"), "zzz");
    expect(screen.getByText("Nothing matches")).toBeInTheDocument();
  });
});

it("Progress has a name and a value, or none when unknown", () => {
  render(<><Progress label="Backup" value={3} max={12} /><Progress label="Waiting" value={null} /></>);
  expect(screen.getByRole("progressbar", { name: "Backup" })).toHaveAttribute("aria-valuenow", "3");
  expect(screen.getByText("25%")).toBeInTheDocument();
  expect(screen.getByRole("progressbar", { name: "Waiting" })).not.toHaveAttribute("aria-valuenow");
});

it("EmptyState shows what to do", () => {
  render(<EmptyState title="No hosts" action={<Button>Add host</Button>}>Add one to start.</EmptyState>);
  expect(screen.getByText("No hosts")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Add host" })).toBeInTheDocument();
});
