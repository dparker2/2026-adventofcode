export type Shape = "grid" | "points" | "graph" | "number" | "bars" | "text" | "tally" | "table" | "ring" | "json";

const coordRe = /^-?\d+(\.\d+)?,-?\d+(\.\d+)?$/;

export function isCoord(v: unknown): boolean {
  if (typeof v === "string") return coordRe.test(v);
  if (Array.isArray(v)) return v.length === 2 && typeof v[0] === "number" && typeof v[1] === "number";
  if (typeof v === "object" && v !== null && !Array.isArray(v) && !(v instanceof Map) && !(v instanceof Set)) {
    const o = v as { x?: unknown; y?: unknown };
    return typeof o.x === "number" && typeof o.y === "number";
  }
  return false;
}

export function toXY(v: unknown): [number, number] {
  if (typeof v === "string") {
    const p = v.split(",");
    return [Number(p[0]), Number(p[1])];
  }
  if (Array.isArray(v)) return [v[0], v[1]];
  const o = v as { x: number; y: number };
  return [o.x, o.y];
}

export function coordList(v: unknown): [number, number][] {
  if (isCoord(v)) return [toXY(v)];
  if (v instanceof Set) return [...v].map(toXY);
  if (Array.isArray(v)) return v.map(toXY);
  return [];
}

export function segmentList(v: unknown): [[number, number], [number, number]][] {
  if (Array.isArray(v) && v.length === 2 && isCoord(v[0]) && isCoord(v[1])) {
    return [[toXY(v[0]), toXY(v[1])]];
  }
  if (Array.isArray(v)) {
    return v.map((s) => [toXY((s as unknown[])[0]), toXY((s as unknown[])[1])]);
  }
  return [];
}

function isGridRows(v: unknown[]): boolean {
  if (v.length < 2) return false;
  if (!v.every((s) => typeof s === "string")) return false;
  const n = (v[0] as string).length;
  if (n < 2) return false;
  return v.every((s) => (s as string).length === n && !coordRe.test(s as string));
}

function isCellGrid(v: unknown[]): boolean {
  if (v.length < 2) return false;
  if (!v.every(Array.isArray)) return false;
  const n = (v[0] as unknown[]).length;
  if (n < 2) return false;
  if (!v.every((r) => (r as unknown[]).length === n)) return false;
  const flat = (v as unknown[][]).flat();
  if (flat.every((c) => typeof c === "number")) return true;
  if (flat.every((c) => typeof c === "boolean")) return true;
  return flat.every((c) => typeof c === "string" && (c as string).length === 1);
}

function isPair(v: unknown): boolean {
  if (!Array.isArray(v) || v.length !== 2) return false;
  const k = v[0];
  return (typeof k === "string" || typeof k === "number") && typeof v[1] === "number";
}

function isTable(v: unknown[]): boolean {
  const rows = v.every(
    (r) => typeof r === "object" && r !== null && !Array.isArray(r) && !(r instanceof Map) && !(r instanceof Set),
  );
  if (!rows) return false;
  const keys = Object.keys(v[0] as object).sort().join("\0");
  if (keys === "") return false;
  return v.every((r) => Object.keys(r as object).sort().join("\0") === keys);
}

export function detect(value: unknown): Shape {
  if (typeof value === "object" && value !== null && "__viz" in value) {
    const hint = (value as { __viz: string }).__viz;
    if (hint === "grid") return "grid";
    if (hint === "points") return "points";
    if (hint === "text") return "text";
    if (hint === "tally") return "tally";
    if (hint === "ring") return "ring";
    if (hint === "num") return "number";
    return "graph";
  }
  if (typeof value === "number" || typeof value === "bigint") return "number";
  if (typeof value === "string") return "text";
  if (Array.isArray(value)) {
    if (value.length === 0) return "json";
    if (isGridRows(value)) return "grid";
    if (value.every(isCoord)) return "points";
    if (isCellGrid(value)) return "grid";
    if (value.every(isPair)) return "tally";
    if (value.every((v) => typeof v === "number")) return "bars";
    if (isTable(value)) return "table";
    return "json";
  }
  if (value instanceof Set) {
    if (value.size > 0 && [...value].every(isCoord)) return "points";
    return "json";
  }
  if (value instanceof Map) {
    if (value.size === 0) return "json";
    if ([...value.values()].every(Array.isArray)) return "graph";
    if ([...value.keys()].every(isCoord)) return "points";
    if ([...value.values()].every((v) => typeof v === "number" || typeof v === "bigint")) return "tally";
    return "json";
  }
  if (typeof value === "object" && value !== null) {
    const vals = Object.values(value);
    if (vals.length === 0) return "json";
    if (vals.every(Array.isArray)) return "graph";
    if (vals.every((v) => typeof v === "number" || typeof v === "bigint")) return "tally";
    return "json";
  }
  return "json";
}
