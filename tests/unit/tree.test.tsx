import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Tree, type TreeNode } from "../../registry/alterbyte/tree";

const nodes: TreeNode[] = [
  { id: "prod", label: "Production", selectable: false, children: [{ id: "erp", label: "ERP" }, { id: "crm", label: "CRM" }, { id: "crm2", label: "CRM-2" }] },
  { id: "dev", label: "Development", children: [{ id: "box", label: "Sandbox" }] },
];
const labels = () => screen.queryAllByRole("treeitem").map((i) => i.querySelector(".ab-tree-label")!.textContent);
const focused = () => document.activeElement?.getAttribute("data-id");

describe("Tree", () => {
  it("describes levels, positions and state", () => {
    render(<Tree label="Resources" nodes={nodes} selected="crm" />);
    const crm = screen.getByRole("treeitem", { name: "CRM" });
    expect(crm).toHaveAttribute("aria-level", "2");
    expect(crm).toHaveAttribute("aria-posinset", "2");
    expect(crm).toHaveAttribute("aria-setsize", "3");
    expect(crm).toHaveAttribute("aria-selected", "true");
    expect(crm).toHaveAttribute("tabindex", "0");
    expect(screen.getAllByRole("treeitem").filter((i) => i.tabIndex === 0)).toHaveLength(1);
    expect(screen.getByRole("treeitem", { name: "Production" })).toHaveAttribute("aria-expanded", "true");
  });

  it("moves, folds, selects and jumps with the keyboard", async () => {
    const select = vi.fn();
    render(<Tree label="Resources" nodes={nodes} onSelect={select} />);
    await userEvent.tab();
    expect(focused()).toBe("prod");
    await userEvent.keyboard("{ArrowRight}");
    expect(focused()).toBe("erp");
    await userEvent.keyboard("{ArrowDown}{Enter}");
    expect(select).toHaveBeenLastCalledWith("crm");
    await userEvent.keyboard("{ArrowLeft}");
    expect(focused()).toBe("prod");
    await userEvent.keyboard("{ArrowLeft}");
    expect(labels()).toEqual(["Production", "Development", "Sandbox"]);
    await userEvent.keyboard("{Enter}");
    expect(labels()).toHaveLength(6);
    expect(select).toHaveBeenCalledTimes(1);
    await userEvent.keyboard("{End}");
    expect(focused()).toBe("box");
    await userEvent.keyboard("de");
    expect(focused()).toBe("dev");
  });

  it("draws connectors that stop at the last child, and folders", () => {
    const deep: TreeNode[] = [{ id: "r", label: "root", children: [{ id: "a", label: "a", children: [{ id: "a1", label: "a1" }] }, { id: "b", label: "b", children: [] }] }];
    render(<Tree label="Files" nodes={deep} guides="connectors" folders />);
    const row = (name: string) => screen.getByRole("treeitem", { name });
    const lines = (name: string) => Array.from(row(name).querySelectorAll(".ab-tree-guides > span")).map((s) => s.getAttribute("data-line"));
    expect(lines("root")).toEqual([]);
    expect(lines("a")).toEqual(["branch"]);
    expect(lines("a1")).toEqual(["through", "end"]);
    expect(lines("b")).toEqual(["end"]);
    const icon = (name: string) => row(name).querySelector(".ab-tree-icon")!.getAttribute("data-kind");
    expect([icon("root"), icon("a1"), icon("b")]).toEqual(["open", "file", "closed"]);
  });

  it("filters, keeps the parents, and recovers", async () => {
    render(<Tree label="Resources" nodes={nodes} searchable defaultExpanded={[]} />);
    expect(labels()).toEqual(["Production", "Development"]);
    await userEvent.type(screen.getByLabelText("Filter Resources"), "crm");
    expect(labels()).toEqual(["Production", "CRM", "CRM-2"]);
    await userEvent.type(screen.getByLabelText("Filter Resources"), "x");
    expect(screen.getByRole("status")).toHaveTextContent("Nothing matches");
    await userEvent.clear(screen.getByLabelText("Filter Resources"));
    expect(labels()).toEqual(["Production", "Development"]);
  });
});
