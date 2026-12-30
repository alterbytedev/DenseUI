import { StatusDot, StatusText } from "../../registry/alterbyte/status";

export default function Example() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <StatusDot tone="ok" /><StatusDot tone="warning" /><StatusDot tone="critical" />
      <StatusText tone="ok">Running</StatusText>
      <StatusText tone="warning">Lagging</StatusText>
      <StatusText tone="critical">Down</StatusText>
      <StatusText tone="neutral">Idle</StatusText>
    </div>
  );
}
