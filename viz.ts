export type Coord = string | [number, number] | { x: number; y: number };

export type Hint =
  | {
      __viz: "grid";
      cells: unknown;
      marks: Record<string, unknown>;
      lines: Record<string, unknown>;
      colors: Record<string, string | undefined>;
    }
  | { __viz: "points"; coords: unknown }
  | { __viz: "graph"; adj: unknown }
  | { __viz: "text"; value: string; line?: number }
  | { __viz: "tally"; data: unknown; mark: (string | number)[] }
  | { __viz: "ring"; items: unknown[]; at?: number; mark: number[]; colors: string[] }
  | { __viz: "num"; value: number | bigint; chart: boolean };

export type SinkEvent =
  | { type: "frame"; state: unknown; logs: string[] }
  | { type: "log"; line: string };

export const SAME = "\u0000same";

let prevState: Record<string, unknown> | undefined;

const pendingLogs: string[] = [];

function sink(): ((e: SinkEvent) => void) | undefined {
  return (globalThis as { __vizSink?: (e: SinkEvent) => void }).__vizSink;
}

function share(next: unknown, prev: unknown): [unknown, unknown] {
  if (typeof next !== "object" || next === null) {
    if (next === prev || (Number.isNaN(next) && Number.isNaN(prev))) return [SAME, next];
    return [next, next];
  }
  if (Array.isArray(next)) {
    const p = Array.isArray(prev) ? prev : undefined;
    const enc: unknown[] = [];
    const clone: unknown[] = [];
    let same = p !== undefined && p.length === next.length;
    for (let i = 0; i < next.length; i++) {
      const present = i in next;
      if (present !== (p !== undefined && i in p)) same = false;
      if (!present) continue;
      const [e, c] = share(next[i], p?.[i]);
      if (e !== SAME) same = false;
      enc[i] = e;
      clone[i] = c;
    }
    if (same) return [SAME, prev];
    return [enc, clone];
  }
  const proto = Object.getPrototypeOf(next);
  if (proto !== Object.prototype && proto !== null) {
    const c = structuredClone(next);
    return [c, c];
  }
  const p =
    prev !== null &&
    typeof prev === "object" &&
    !Array.isArray(prev) &&
    (Object.getPrototypeOf(prev) === Object.prototype || Object.getPrototypeOf(prev) === null)
      ? (prev as Record<string, unknown>)
      : undefined;
  const keys = Object.keys(next as Record<string, unknown>);
  let same = p !== undefined && keys.length === Object.keys(p).length && keys.every((k) => k in p);
  const enc: Record<string, unknown> = {};
  const clone: Record<string, unknown> = {};
  for (const k of keys) {
    const [e, c] = share((next as Record<string, unknown>)[k], p?.[k]);
    if (e !== SAME) same = false;
    enc[k] = e;
    clone[k] = c;
  }
  if (same) return [SAME, prev];
  return [enc, clone];
}

export function snapshot(state: Record<string, unknown>): void {
  const s = sink();
  if (!s) {
    pendingLogs.length = 0;
    return;
  }
  const [enc, clone] = share(state, prevState);
  prevState = clone as Record<string, unknown>;
  s({ type: "frame", state: enc, logs: pendingLogs.splice(0) });
}

export function log(...args: unknown[]): void {
  const line = args.map(fmt).join(" ");
  pendingLogs.push(line);
  const s = sink();
  if (s) s({ type: "log", line });
}

export function grid(
  cells: unknown,
  opts?: { marks?: Record<string, unknown>; lines?: Record<string, unknown>; colors?: Record<string, string | undefined> },
): Hint {
  return { __viz: "grid", cells, marks: opts?.marks ?? {}, lines: opts?.lines ?? {}, colors: opts?.colors ?? {} };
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
  return { __viz: "num", value, chart: opts?.chart ?? false };
}

function fmt(v: unknown): string {
  if (typeof v === "string") return v;
  if (v instanceof Map) return `Map(${v.size}) ${JSON.stringify(Object.fromEntries(v))}`;
  if (v instanceof Set) return `Set(${v.size}) ${JSON.stringify([...v])}`;
  return JSON.stringify(v) ?? String(v);
}
