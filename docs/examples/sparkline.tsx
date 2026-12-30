import { Sparkline } from "../../registry/alterbyte/sparkline";

export default function Example() {
  return (
    <div className="flex items-center gap-ab-gap">
      <b>42 ms</b>
      <Sparkline values={[30, 34, 31, 45, 38, 52, 47, 42]} width={80} />
    </div>
  );
}
