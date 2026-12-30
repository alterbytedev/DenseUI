import { Panel, PanelGrid } from "../../registry/alterbyte/panel";

export default function Example() {
  return (
    <PanelGrid className="h-32">
      <Panel span={8} title="Top SQL" note="last hour"><p className="p-ab-pad">A table, chart or list fills the panel.</p></Panel>
      <Panel span={4} title="Hosts" note="8 nodes"><p className="p-ab-pad">Long content scrolls inside.</p></Panel>
    </PanelGrid>
  );
}
