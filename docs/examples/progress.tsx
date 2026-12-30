"use client";

import { Progress } from "../../registry/alterbyte/progress";

export default function Example() {
  return (
    <div className="grid max-w-sm gap-ab-pad">
      <Progress label="Backup" value={64} />
      <Progress label="Restore" value={3} max={8} text="3 of 8 files" />
      <Progress label="Checking" value={null} />
    </div>
  );
}
