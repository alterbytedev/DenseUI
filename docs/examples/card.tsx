import { Button } from "../../registry/alterbyte/button";
import { Card } from "../../registry/alterbyte/card";

export default function Example() {
  return (
    <div className="grid gap-ab-gap sm:grid-cols-2">
      <Card title="Backup" actions={<Button>Run</Button>} footer={<Button variant="primary">Restore</Button>}>
        Last run 02:00 today, 41 GB.
      </Card>
      <Card title="Replication" description="Streaming to two standbys." footer={<Button>Details</Button>}>
        Lag 0.4 s. The second standby is in Surabaya.
      </Card>
    </div>
  );
}
