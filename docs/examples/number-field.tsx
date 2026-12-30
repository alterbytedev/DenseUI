import { NumberField } from "../../registry/alterbyte/number-field";

export default function Example() {
  return (
    <div className="flex flex-wrap gap-ab-gap">
      <NumberField label="Workers" defaultValue={4} min={1} max={64} />
      <NumberField label="Budget" defaultValue={1500000} step={100000} min={0} format={{ style: "currency", currency: "IDR", maximumFractionDigits: 0 }} locale="id-ID" />
    </div>
  );
}
