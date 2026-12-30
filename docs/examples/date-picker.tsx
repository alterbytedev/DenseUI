"use client";

import { useState } from "react";
import { DatePicker, DateRangePicker, DateTimePicker, TimeInput, type DateRange } from "../../registry/alterbyte/date-picker";
import { Field } from "../../registry/alterbyte/form";

export default function Example() {
  const [day, setDay] = useState<Date>();
  const [range, setRange] = useState<DateRange>();
  return (
    <div className="flex flex-col items-start gap-ab-gap">
      <DatePicker label="Start date" value={day} onValueChange={setDay} />
      <DateRangePicker label="Period" value={range} onValueChange={setRange} />
      <DateTimePicker label="Run at" defaultValue={new Date(2026, 11, 15, 22, 30)} />
      <Field label="Daily at"><TimeInput defaultValue="02:00" /></Field>
    </div>
  );
}
