import { Calendar } from "@/components/alterbyte/calendar";
import { Combobox } from "@/components/alterbyte/combobox";
import { DatePicker, DateRangePicker } from "@/components/alterbyte/date-picker";
import { Slider } from "@/components/alterbyte/slider";

export default function More() {
  return (
    <main className="ab-root flex min-h-dvh flex-col items-start gap-ab-gap p-ab-pad">
      <h1>Dates and lists</h1>
      <DatePicker label="Start" />
      <DateRangePicker label="Period" />
      <Combobox label="Host" options={[{ value: "db-01", label: "db-01" }]} />
      <Calendar />
      <div className="w-64"><Slider label="Warn above" defaultValue={80} /></div>
    </main>
  );
}
