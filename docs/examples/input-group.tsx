import { Button } from "../../registry/alterbyte/button";
import { FileInput, InputGroup, Label } from "../../registry/alterbyte/form";

export default function Example() {
  return (
    <div className="flex max-w-md flex-col gap-ab-gap">
      <InputGroup aria-label="Address" start="https://" placeholder="host.example.com" />
      <InputGroup aria-label="Timeout" type="number" defaultValue={30} end="seconds" />
      <InputGroup aria-label="Search" placeholder="Host or address" end={<Button variant="primary">Search</Button>} />
      <Label htmlFor="cert">Certificate file</Label>
      <FileInput id="cert" />
    </div>
  );
}
