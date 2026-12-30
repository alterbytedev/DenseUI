import { Resizable } from "../../registry/alterbyte/resizable";

export default function Example() {
  return (
    <div className="h-56">
      <Resizable label="Width of the list" defaultSize={30}>
        <div className="p-ab-pad">Tables</div>
        <Resizable label="Height of the editor" direction="vertical" defaultSize={60}>
          <div className="p-ab-pad">Query</div>
          <div className="p-ab-pad">Result</div>
        </Resizable>
      </Resizable>
    </div>
  );
}
