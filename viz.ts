export type Coord = string | [number, number] | { x: number; y: number };

export type Hint =
  | { __viz: "grid"; cells: unknown; marks: Record<string, unknown> }
  | { __viz: "points"; coords: unknown }
  | { __viz: "graph"; adj: unknown }
  | { __viz: "text"; value: string; line?: number }
  | { __viz: "tally"; data: unknown; mark: (string | number)[] }
  | { __viz: "ring"; items: unknown[]; at?: number; mark: number[]; colors: string[] }
  | { __viz: "num"; value: number | bigint; chart: boolean };

export type SinkEvent =
  | { type: "frame"; state: Record<string, unknown>; logs: string[] }
  | { type: "log"; line: string };

const pendingLogs: string[] = [];

function sink(): ((e: SinkEvent) => void) | undefined {
  return (globalThis as { __vizSink?: (e: SinkEvent) => void }).__vizSink;
}

export function snapshot(state: Record<string, unknown>): void {
  const s = sink();
  if (!s) {
    pendingLogs.length = 0;
    return;
  }
  s({ type: "frame", state: structuredClone(state), logs: pendingLogs.splice(0) });
}

export function log(...args: unknown[]): void {
  const line = args.map(fmt).join(" ");
  pendingLogs.push(line);
  const s = sink();
  if (s) s({ type: "log", line });
}

export function grid(cells: unknown, opts?: { marks?: Record<string, unknown> }): Hint {
  return { __viz: "grid", cells, marks: opts?.marks ?? {} };
}

export function points(coords: unknown): Hint {
  return { __viz: "points", coords };
}

export function graph(adj: unknown): Hint {
  return { __viz: "graph", adj };
}

export function text(value: string, opts?: { line?: number }): Hint {
  return { __viz: "text", value, line: opts?.line };
}

export function tally(data: unknown, opts?: { mark?: (string | number)[] }): Hint {
  return { __viz: "tally", data, mark: opts?.mark ?? [] };
}

export function ring(items: unknown[], opts?: { at?: number; mark?: number[]; colors?: string[] }): Hint {
  return { __viz: "ring", items, at: opts?.at, mark: opts?.mark ?? [], colors: opts?.colors ?? [] };
}

export function num(value: number | bigint, opts?: { chart?: boolean }): Hint {
  return { __viz: "num", value, chart: opts?.chart ?? true };
}

function fmt(v: unknown): string {
  if (typeof v === "string") return v;
  if (v instanceof Map) return `Map(${v.size}) ${JSON.stringify(Object.fromEntries(v))}`;
  if (v instanceof Set) return `Set(${v.size}) ${JSON.stringify([...v])}`;
  return JSON.stringify(v) ?? String(v);
}
