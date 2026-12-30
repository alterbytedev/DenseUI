import { AspectRatio, Kbd, ScrollArea, Separator, Skeleton, Spinner, Typography } from "../../registry/alterbyte/basics";

export default function Example() {
  return (
    <div className="flex max-w-md flex-col gap-ab-pad">
      <span>Press <Kbd>Ctrl</Kbd> <Kbd>K</Kbd> to search.</span>
      <Separator />
      <div aria-busy="true" className="flex flex-col gap-ab-gap"><Skeleton /><Skeleton className="w-2/3" /></div>
      <span><Spinner label="Loading hosts" /> Loading hosts</span>
      <AspectRatio ratio={4} className="border border-ab-line bg-ab-subtle"><div className="grid place-items-center">4 : 1</div></AspectRatio>
      <ScrollArea aria-label="Release notes" className="h-24 border border-ab-line p-ab-pad">
        <Typography>
          <h3>Release notes</h3>
          <p>Faster startup, and <code>ANALYZE</code> runs after each load.</p>
          <ul><li>Fixed a lock on the job table.</li><li>New wait events.</li></ul>
        </Typography>
      </ScrollArea>
    </div>
  );
}
