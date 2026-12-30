"use client";

import { useState } from "react";
import { StatusDot } from "../../registry/alterbyte/status";
import { Tree, type TreeNode } from "../../registry/alterbyte/tree";

const nodes: TreeNode[] = [
  { id: "jkt", label: "Jakarta", note: 2, children: [{ id: "a1", label: "alpha-01", icon: <StatusDot tone="ok" /> }, { id: "a2", label: "alpha-02", icon: <StatusDot tone="warning" /> }] },
  { id: "sby", label: "Surabaya", note: 1, children: [{ id: "c1", label: "charlie-01", icon: <StatusDot tone="ok" /> }] },
];

export default function Example() {
  const [selected, setSelected] = useState("a1");
  return (
    <div className="flex h-64 max-w-xs flex-col">
      <Tree label="Servers" nodes={nodes} selected={selected} onSelect={setSelected} searchable />
    </div>
  );
}
