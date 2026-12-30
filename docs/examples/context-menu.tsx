"use client";

import { useState } from "react";
import { ContextMenu } from "../../registry/alterbyte/context-menu";
import { MenuItem, MenuSeparator } from "../../registry/alterbyte/menu";

export default function Example() {
  const [done, setDone] = useState("Right-click the box, or focus it and press the menu key.");
  return (
    <div className="flex flex-col gap-ab-gap">
      <ContextMenu trigger={<div tabIndex={0} role="group" aria-label="Host db-01" className="border border-ab-line bg-ab-surface p-4">db-01</div>}>
        <MenuItem onClick={() => setDone("Opened")}>Open</MenuItem>
        <MenuItem onClick={() => setDone("Restarted")}>Restart</MenuItem>
        <MenuSeparator />
        <MenuItem danger onClick={() => setDone("Deleted")}>Delete</MenuItem>
      </ContextMenu>
    <span role="status">{done}</span>
    </div>
  );
}
