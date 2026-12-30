import { Badge } from "../../registry/alterbyte/badge";
import { Button } from "../../registry/alterbyte/button";
import { ObjectHeader } from "../../registry/alterbyte/object-header";

export default function Example() {
  return (
    <ObjectHeader title="ERP-PROD-01" status={<Badge tone="ok">UP</Badge>} facts={[{ label: "Role", value: "Primary" }, { label: "Nodes", value: "8 of 8 up" }]}>
      <Button>Refresh</Button>
    </ObjectHeader>
  );
}
