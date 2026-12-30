"use client";

import { useState } from "react";
import { RadioGroup } from "../../registry/alterbyte/form";

const MODES = [{ value: "normal", label: "Normal" }, { value: "read", label: "Read only" }, { value: "off", label: "Offline", disabled: true }];

export default function Example() {
  const [mode, setMode] = useState("normal");
  return (
    <div className="flex flex-col gap-ab-gap">
      <RadioGroup label="Mode" options={MODES} value={mode} onValueChange={setMode} inline />
      <span role="status">Mode: {mode}</span>
    </div>
  );
}
