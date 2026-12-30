"use client";

import { useState } from "react";
import { ListSelect } from "../../registry/alterbyte/select";
import { StatusDot } from "../../registry/alterbyte/status";

const ROLES = [
  { value: "primary", label: "Primary", icon: <StatusDot tone="ok" /> },
  { value: "replica", label: "Replica", icon: <StatusDot tone="warning" /> },
  { value: "retired", label: "Retired", disabled: true },
];

export default function Example() {
  const [role, setRole] = useState<string | null>(null);
  return (
    <div className="flex flex-wrap items-center gap-ab-gap">
      <ListSelect label="Role" options={ROLES} value={role} onValueChange={setRole} placeholder="Pick a role" />
      <span role="status">{role ?? "Nothing picked"}</span>
    </div>
  );
}
