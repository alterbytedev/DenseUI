import { Accordion, AccordionItem, Collapsible } from "../../registry/alterbyte/accordion";

export default function Example() {
  return (
    <div className="flex flex-col gap-ab-gap">
      <Accordion defaultValue={["memory"]}>
        <AccordionItem value="memory" title="Memory">Buffer cache 24 GB, shared pool 4 GB.</AccordionItem>
        <AccordionItem value="storage" title="Storage">Data 1.2 TB of 2 TB.</AccordionItem>
        <AccordionItem value="network" title="Network">Two listeners.</AccordionItem>
      </Accordion>
      <Collapsible title="Advanced">Change these only when support asks.</Collapsible>
    </div>
  );
}
