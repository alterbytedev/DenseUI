import { Combobox, MultiCombobox } from "../../registry/alterbyte/combobox";

const HOSTS = ["db-01", "db-02", "web-01", "web-02", "cache-01", "queue-01"].map((h) => ({ value: h, label: h }));

export default function Example() {
  return (
    <div className="flex max-w-sm flex-col items-stretch gap-ab-gap">
      <Combobox label="Host" options={HOSTS} />
      <MultiCombobox label="Alert these hosts" options={HOSTS} defaultValue={["db-01", "web-01"]} />
    </div>
  );
}
