import { detect } from "./shape";
import Grid from "./renderers/Grid";
import Points from "./renderers/Points";
import Graph from "./renderers/Graph";
import Value from "./renderers/Value";
import Bars from "./renderers/Bars";
import Text from "./renderers/Text";
import Tally from "./renderers/Tally";
import Table from "./renderers/Table";
import Ring from "./renderers/Ring";
import Json from "./renderers/Json";

type Hint = {
  __viz: string;
  cells?: unknown;
  coords?: unknown;
  adj?: unknown;
  marks?: Record<string, unknown>;
  lines?: Record<string, unknown>;
  value?: unknown;
  line?: number;
  chart?: boolean;
  data?: unknown;
  mark?: (string | number)[];
  items?: unknown[];
  at?: number;
  colors?: string[] | Record<string, string | undefined>;
};

function unwrap(value: unknown): unknown {
  if (typeof value === "object" && value !== null && "__viz" in value) {
    const h = value as Hint;
    if (h.__viz === "grid") return h.cells;
    if (h.__viz === "points") return h.coords;
    if (h.__viz === "text") return h.value;
    if (h.__viz === "num") return h.value;
    if (h.__viz === "tally") return h.data;
    if (h.__viz === "ring") return h.items;
    return h.adj;
  }
  return value;
}

export default function Panel({ name, value, prev, history }: { name: string; value: unknown; prev: unknown; history: unknown[] }) {
  const shape = detect(value);
  const h = typeof value === "object" && value !== null && "__viz" in value ? (value as Hint) : undefined;
  const big = shape === "grid" || shape === "graph" || shape === "points";
  const tall = shape === "tally" || shape === "ring" || (shape === "text" && h !== undefined);

  let body: React.ReactNode;
  if (shape === "grid") body = <Grid cells={unwrap(value) as string[]} prev={unwrap(prev) as string[]} marks={h?.marks} lines={h?.lines} colors={h?.colors as Record<string, string | undefined> | undefined} />;
  else if (shape === "points") body = <Points coords={unwrap(value)} />;
  else if (shape === "graph") body = <Graph adj={unwrap(value)} />;
  else if (shape === "number") body = <Value value={unwrap(value) as number} history={history.map(unwrap)} chart={h?.chart ?? false} />;
  else if (shape === "bars") body = <Bars values={value as number[]} />;
  else if (shape === "tally") body = <Tally data={unwrap(value)} prev={unwrap(prev)} mark={h?.mark ?? []} />;
  else if (shape === "table") body = <Table rows={value as Record<string, unknown>[]} prev={prev} />;
  else if (shape === "text") body = <Text value={unwrap(value) as string} numbered={h !== undefined} line={h?.line} />;
  else if (shape === "ring") body = <Ring items={h?.items ?? []} at={h?.at} mark={(h?.mark ?? []) as number[]} colors={(h?.colors ?? []) as string[]} />;
  else body = <Json value={value} prev={prev} />;

  return (
    <section
      className={`glass flex min-h-0 flex-col p-3 ${big ? "md:col-span-2 md:row-span-4" : tall ? "md:row-span-2" : ""}`}
    >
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
