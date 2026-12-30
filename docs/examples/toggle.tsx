import { Button, ButtonGroup } from "../../registry/alterbyte/button";
import { Toggle, ToggleGroup } from "../../registry/alterbyte/toggle";

export default function Example() {
  return (
    <div className="flex flex-wrap gap-ab-gap">
      <Toggle>Auto refresh</Toggle>
      <ToggleGroup aria-label="Period" defaultValue={["1h"]}>
        <Toggle value="1h">1 h</Toggle>
        <Toggle value="24h">24 h</Toggle>
        <Toggle value="7d">7 d</Toggle>
      </ToggleGroup>
      <ButtonGroup aria-label="Host actions">
        <Button>Start</Button>
        <Button>Stop</Button>
        <Button>Restart</Button>
      </ButtonGroup>
    </div>
  );
}
