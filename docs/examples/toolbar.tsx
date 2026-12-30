"use client";

import { Toolbar, ToolbarButton, ToolbarGroup, ToolbarSeparator } from "../../registry/alterbyte/toolbar";

export default function Example() {
  return (
    <Toolbar aria-label="Cluster commands">
      <ToolbarGroup>
        <ToolbarButton variant="primary">Start</ToolbarButton>
        <ToolbarButton>Stop</ToolbarButton>
        <ToolbarButton disabled>Restart</ToolbarButton>
      </ToolbarGroup>
      <ToolbarSeparator />
      <ToolbarButton variant="ghost">Export</ToolbarButton>
    </Toolbar>
  );
}
