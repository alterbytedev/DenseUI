"use client";

import { Button } from "../../registry/alterbyte/button";
import { CommandPalette } from "../../registry/alterbyte/command-palette";
import { useState } from "react";

export default function Example() {
  const [last, setLast] = useState("nothing yet");
  return (
    <div className="flex flex-wrap items-center gap-ab-pad">
      {/* hotkey is off here only because this site already uses Ctrl+K. */}
      <CommandPalette hotkey={false} trigger={<Button>Open the palette</Button>}
        groups={[{ label: "Actions", items: [{ id: "refresh", label: "Refresh now", run: () => setLast("Refresh") }, { id: "backup", label: "Start backup", keywords: "rman", run: () => setLast("Backup") }] }]} />
      <span>Ran: {last}</span>
    </div>
  );
}
