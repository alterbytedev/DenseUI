import { Badge } from "../../registry/alterbyte/badge";
import { Button } from "../../registry/alterbyte/button";
import { StatusText } from "../../registry/alterbyte/status";

export default function Example() {
  return (
    <div className="flex flex-wrap gap-ab-pad">
      {(["light", "dark"] as const).map((theme) => (
        <div key={theme} data-theme={theme} className="flex items-center gap-ab-gap border border-ab-line bg-ab-surface p-ab-pad">
          <b>{theme}</b>
          <Button variant="primary">Start</Button>
          <Badge tone="ok">UP</Badge>
          <StatusText tone="critical">2 alerts</StatusText>
        </div>
      ))}
    </div>
  );
}
