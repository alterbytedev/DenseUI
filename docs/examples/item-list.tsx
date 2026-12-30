import { Avatar } from "../../registry/alterbyte/avatar";
import { Button } from "../../registry/alterbyte/button";
import { Item, ItemList, Marker } from "../../registry/alterbyte/item-list";

export default function Example() {
  return (
    <div className="flex flex-col gap-ab-gap">
      <ItemList aria-label="Team">
        <Item media={<Avatar name="Siti Rahma" />} title="Siti Rahma" description="Database administrator" actions={<Button>Remove</Button>} />
        <Item media={<Avatar name="Budi Santoso" />} title="Budi Santoso" description="Operator" actions={<Button>Remove</Button>} />
        <Item title="Access rules" href="#/item-list" description="Who may do what" />
      </ItemList>
      <Marker variant="separator">Yesterday</Marker>
      <Marker variant="border" icon="✓">Checks passed</Marker>
    </div>
  );
}
