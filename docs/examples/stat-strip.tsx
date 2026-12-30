import { Stat, StatGroup, StatStrip } from "../../registry/alterbyte/stat-strip";

const VARIANTS = [
  ["tables", "A. Tables"],
  ["grid", "B. Grid"],
  ["lines", "C. Lines"],
  ["problems", "D. Problems first"],
] as const;

export default function Example() {
  return (
    <div className="flex flex-col gap-3">
      {VARIANTS.map(([variant, name]) => (
        <figure key={variant} className="m-0 min-w-0">
          <figcaption className="pb-1 font-semibold">{name} <code>variant="{variant}"</code></figcaption>
          <div className="border border-[var(--ab-frame)]">
            <StatStrip variant={variant} aria-label={name}>
              <StatGroup title="Load">
                <Stat label="CPU" value={81} unit="%" />
                <Stat label="Active sessions" value={20} unit="/ 32 cores" />
                <Stat label="Response p95" value="7.6" unit="ms" />
              </StatGroup>
              <StatGroup title="Sessions">
                <Stat label="Connected" value={118} unit="/ 1,200" />
                <Stat label="Blocked" value={3} tone="critical" action={<a href="#/stat-strip">Lock waits</a>} />
                <Stat label="Cache hit" value="99.2" unit="%" />
              </StatGroup>
              <StatGroup title="Space and standby">
                <Stat label="GL_INDEX full" value="97.4" unit="%" tone="critical" action={<a href="#/stat-strip">Tablespaces</a>} />
                <Stat label="Standby lag" value={42} unit="s" tone="warning" action={<a href="#/stat-strip">Data Guard</a>} />
                <Stat label="Last backup" value="4.7" unit="h ago" />
              </StatGroup>
            </StatStrip>
          </div>
        </figure>
      ))}
    </div>
  );
}
