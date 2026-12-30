"use client";

import { useState } from "react";
import { Calendar, type DateRange } from "../../registry/alterbyte/calendar";

export default function Example() {
  const [day, setDay] = useState<Date | undefined>(new Date(2026, 11, 15));
  const [range, setRange] = useState<DateRange | undefined>({ from: new Date(2026, 11, 7), to: new Date(2026, 11, 18) });
  return (
    <div className="flex flex-wrap gap-4">
      <Calendar mode="single" captionLayout="dropdown" defaultMonth={day} selected={day} onSelect={setDay} />
      <Calendar mode="range" showWeekNumber defaultMonth={range?.from} selected={range} onSelect={setRange} />
    </div>
  );
}
