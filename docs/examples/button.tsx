import { Button } from "../../registry/alterbyte/button";

export default function Example() {
  return (
    <div className="flex flex-wrap gap-ab-gap">
      <Button>Default</Button>
      <Button variant="primary">Primary</Button>
      <Button variant="danger">Delete</Button>
      <Button variant="ghost">Ghost</Button>
      <Button disabled>Disabled</Button>
    </div>
  );
}
