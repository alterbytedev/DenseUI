"use client";

import { Switch } from "../../registry/alterbyte/switch";

export default function Example() {
  return (
    <div className="flex flex-wrap gap-4">
      <Switch label="Send alerts" defaultChecked />
      <Switch label="Quiet at night" />
      <Switch label="Disabled" disabled />
    </div>
  );
}
