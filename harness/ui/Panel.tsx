import { detect } from "./shape";
import Grid from "./renderers/Grid";
import Points from "./renderers/Points";
import Graph from "./renderers/Graph";
import Value from "./renderers/Value";
import Bars from "./renderers/Bars";
import Text from "./renderers/Text";
import Json from "./renderers/Json";

type Hint = { __viz: string; cells?: unknown; coords?: unknown; adj?: unknown; marks?: Record<string, unknown> };

function unwrap(value: unknown): unknown {
  if (typeof value === "object" && value !== null && "__viz" in value) {
    const h = value as Hint;
    if (h.__viz === "grid") return h.cells;
    if (h.__viz === "points") return h.coords;
    return h.adj;
  }
  return value;
}

export default function Panel({ name, value, prev, history }: { name: string; value: unknown; prev: unknown; history: unknown[] }) {
  const shape = detect(value);
  const big = shape === "grid" || shape === "graph" || shape === "points";
  const h = typeof value === "object" && value !== null && "__viz" in value ? (value as Hint) : undefined;

  let body: React.ReactNode;
  if (shape === "grid") body = <Grid cells={unwrap(value) as string[]} prev={unwrap(prev) as string[]} marks={h?.marks} />;
  else if (shape === "points") body = <Points coords={unwrap(value)} />;
  else if (shape === "graph") body = <Graph adj={unwrap(value)} />;
  else if (shape === "number") body = <Value value={value as number} history={history} />;
  else if (shape === "bars") body = <Bars values={value as number[]} />;
  else if (shape === "text") body = <Text value={value as string} />;
  else body = <Json value={value} prev={prev} />;

  return (
    <section className={`glass flex min-h-0 flex-col p-3 ${big ? "md:col-span-2 md:row-span-2" : ""}`}>
      <header className="mb-2 flex items-center gap-2">
        <h3 className="truncate font-mono text-xs font-medium text-frost-100">{name}</h3>
        <span className="rounded-full border border-ink-500/60 bg-ink-800/80 px-1.5 py-px font-mono text-[9px] uppercase tracking-wider text-frost-400">
          {shape}
        </span>
      </header>
      <div className="min-h-0 flex-1">{body}</div>
    </section>
  );
}
