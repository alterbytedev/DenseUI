import { PieChart } from "../../registry/alterbyte/pie-chart";

const disk = [{ name: "Data", value: 25.1 }, { name: "Indexes", value: 9.4 }, { name: "Archive", value: 11.7 }, { name: "Free", value: 14.6 }];

export default function Example() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <PieChart label="Disk used by type" unit=" TB" digits={1} items={disk} />
      <PieChart label="Disk used by type, as a ring" unit=" TB" digits={1} items={disk} donut />
    </div>
  );
}
