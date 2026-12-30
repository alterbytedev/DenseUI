import { Alert } from "../../registry/alterbyte/alert";
import { Button } from "../../registry/alterbyte/button";

export default function Example() {
  return (
    <div className="flex flex-col gap-ab-gap">
      <Alert title="Maintenance on Sunday at 02:00">Writes stop for about 10 minutes.</Alert>
      <Alert tone="ok" title="Backup finished" />
      <Alert tone="warning" title="Disk is 85% full" actions={<Button>Add space</Button>} />
      <Alert tone="critical" title="Replica db-02 is not reachable" actions={<Button>Details</Button>}>Last seen 4 minutes ago.</Alert>
    </div>
  );
}
