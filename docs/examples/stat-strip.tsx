import { Stat, StatStrip } from "../../registry/alterbyte/stat-strip";

export default function Example() {
  return (
    <StatStrip>
      <Stat label="CPU" value={81} unit="%" trend={[62, 70, 66, 74, 81]} />
      <Stat label="Blocked" value={4} tone="critical" />
      <Stat label="Standby lag" value={42} unit="s" tone="warning" />
      <Stat label="Uptime" value="99.98" unit="%" />
    </StatStrip>
  );
}
