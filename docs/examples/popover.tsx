import { Button } from "../../registry/alterbyte/button";
import { Field, Input } from "../../registry/alterbyte/form";
import { HoverCard, Popover, PopoverClose, Tooltip } from "../../registry/alterbyte/popover";

export default function Example() {
  return (
    <div className="flex flex-wrap items-center gap-ab-gap">
      <Popover title="Limit" trigger={<Button>Set limit</Button>}>
        <Field label="Connections"><Input type="number" defaultValue={200} /></Field>
        <PopoverClose render={<Button variant="primary">Apply</Button>} />
      </Popover>
      <Tooltip text="Reload the figures"><Button aria-label="Reload">↻</Button></Tooltip>
      <HoverCard trigger={<a href="#/popover" className="inline-flex min-h-6 items-center underline">db-01</a>}>
        <b>db-01</b>
        <span>PostgreSQL 17, Jakarta. Up 41 days.</span>
      </HoverCard>
    </div>
  );
}
