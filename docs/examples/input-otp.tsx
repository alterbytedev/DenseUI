"use client";

import { useState } from "react";
import { InputOTP } from "../../registry/alterbyte/input-otp";

export default function Example() {
  const [done, setDone] = useState("");
  return (
    <div className="flex flex-wrap items-center gap-ab-gap">
      <InputOTP label="Sign-in code" length={6} onValueComplete={setDone} />
      <span role="status">{done ? `Checking ${done}` : "Type the 6 digits"}</span>
    </div>
  );
}
