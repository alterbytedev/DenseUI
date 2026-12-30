"use client";

import { CollapsibleSidebar } from "../../registry/alterbyte/sidebar";
import { Tree } from "../../registry/alterbyte/tree";

export default function Example() {
  return (
    <div className="flex h-60">
      <CollapsibleSidebar title="Sites" storageKey="docs-sidebar">
        <Tree label="Sites" nodes={[{ id: "jkt", label: "Jakarta" }, { id: "sby", label: "Surabaya" }]} />
      </CollapsibleSidebar>
    </div>
  );
}
