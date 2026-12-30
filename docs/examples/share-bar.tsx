import { ShareBar } from "../../registry/alterbyte/share-bar";

export default function Example() {
  return (
    <div className="max-w-sm">
      <ShareBar label="Disk used by type" unit=" TB" digits={1}
        items={[{ name: "Data", value: 25.1 }, { name: "Indexes", value: 9.4 }, { name: "Archive", value: 11.7 }, { name: "Free", value: 14.6, color: "var(--ab-line)" }]} />
    </div>
  );
}
