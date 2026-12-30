import { Badge } from "../../registry/alterbyte/badge";

export default function Example() {
  return (
    <div className="flex flex-wrap gap-ab-gap">
      <Badge tone="ok">RUNNING</Badge>
      <Badge tone="warning">DEGRADED</Badge>
      <Badge tone="critical">CRITICAL</Badge>
      <Badge tone="info">STANDBY</Badge>
      <Badge>UNKNOWN</Badge>
    </div>
  );
}
