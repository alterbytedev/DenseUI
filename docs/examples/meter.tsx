import { BarValue, Meter } from "../../registry/alterbyte/meter";

export default function Example() {
  return (
    <div className="grid max-w-xs gap-ab-gap">
      <Meter value={42} />
      <Meter value={85} />
      <Meter value={97} />
      <BarValue value={14.1} max={14.1} text="14.1%" />
      <BarValue value={6.8} max={14.1} text="6.8%" />
    </div>
  );
}
