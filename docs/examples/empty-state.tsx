import { Button } from "../../registry/alterbyte/button";
import { EmptyState } from "../../registry/alterbyte/empty-state";

export default function Example() {
  return (
    <EmptyState title="No alerts" action={<Button>Add a rule</Button>}>
      Add a rule to be told when something needs attention.
    </EmptyState>
  );
}
