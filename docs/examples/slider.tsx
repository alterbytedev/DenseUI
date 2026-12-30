import { Slider } from "../../registry/alterbyte/slider";

export default function Example() {
  return (
    <div className="flex max-w-sm flex-col gap-ab-gap">
      <Slider label="Warn above" defaultValue={80} unit="%" />
      <Slider label="Working hours" min={0} max={24} defaultValue={[8, 18]} unit=" h" />
    </div>
  );
}
