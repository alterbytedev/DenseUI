"use client";

import { useState } from "react";
import { Checkbox, Field, Input, Select } from "../../registry/alterbyte/form";

export default function Example() {
  const [host, setHost] = useState("host 01");
  return (
    <div className="grid max-w-sm gap-ab-pad">
      <Field label="Hostname" hint="Example: host-01.corp" error={host.includes(" ") ? "A hostname has no spaces" : undefined}>
        <Input value={host} onChange={(e) => setHost(e.target.value)} />
      </Field>
      <Field label="Environment">
        <Select><option>Production</option><option>Staging</option></Select>
      </Field>
      <Checkbox label="Monitor this host" defaultChecked />
    </div>
  );
}
