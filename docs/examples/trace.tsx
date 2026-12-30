import { Trace } from "../../registry/alterbyte/trace";

export default function Example() {
  return (
    <Trace label="Restore job" steps={[
      { id: "1", title: "Stop writes", meta: "2 s" },
      { id: "2", title: "Copy files", description: "41 GB from the backup store", meta: "6 min", detail: "1,204 files copied, none skipped.", defaultOpen: true },
      { id: "3", title: "Replay log", status: "running", description: "segment 311 of 540" },
      { id: "4", title: "Verify", status: "pending" },
      { id: "5", title: "Notify", status: "error", description: "No mail server set", detail: "Add one under Settings, Alerts." },
    ]} />
  );
}
