"use client";

import { Button } from "../../registry/alterbyte/button";
import { Toaster, toast } from "../../registry/alterbyte/toast";

export default function Example() {
  return (
    <div className="flex flex-wrap gap-ab-gap">
      <Button onClick={() => toast({ title: "Backup finished", tone: "ok" })}>Success</Button>
      <Button onClick={() => toast({ title: "Session ended", action: { label: "Undo", onClick: () => {} } })}>With a button</Button>
      <Button onClick={() => toast({ title: "Disk is full", description: "Stays until closed", tone: "critical" })}>Critical</Button>
      {/* Put one Toaster in your app, once. */}
      <Toaster />
    </div>
  );
}
