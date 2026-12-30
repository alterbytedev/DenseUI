import { Button } from "../../registry/alterbyte/button";
import { Input } from "../../registry/alterbyte/form";

export default function Example() {
  return (
    <div className="grid gap-ab-gap">
      {(["ultra", "compact", "comfortable"] as const).map((density) => (
        <div key={density} data-density={density} className="flex items-center gap-ab-gap">
          <b className="w-24">{density}</b>
          <Button>Restart</Button>
          <Input aria-label={`Filter, ${density}`} placeholder="Filter..." className="max-w-40" />
        </div>
      ))}
    </div>
  );
}
