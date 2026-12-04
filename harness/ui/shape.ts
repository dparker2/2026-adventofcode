export type Shape = "grid" | "points" | "graph" | "number" | "bars" | "text" | "json";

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

function isGridRows(v: unknown[]): boolean {
  if (!v.every((s) => typeof s === "string")) return false;
  const n = (v[0] as string).length;
  if (n < 2) return false;
  return v.every((s) => (s as string).length === n && !coordRe.test(s as string));
}

export function detect(value: unknown): Shape {
  if (typeof value === "object" && value !== null && "__viz" in value) {
    const hint = (value as { __viz: string }).__viz;
    if (hint === "grid") return "grid";
    if (hint === "points") return "points";
    return "graph";
  }
  if (typeof value === "number" || typeof value === "bigint") return "number";
  if (typeof value === "string") return "text";
  if (Array.isArray(value)) {
    if (value.length === 0) return "json";
    if (value.every(isCoord)) return "points";
    if (isGridRows(value)) return "grid";
    if (value.every(Array.isArray)) {
      const n = (value[0] as unknown[]).length;
      if (value.every((r) => (r as unknown[]).length === n)) return "grid";
    }
    if (value.every((v) => typeof v === "number")) return "bars";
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
    return "json";
  }
  if (typeof value === "object" && value !== null) {
    const vals = Object.values(value);
    if (vals.length > 0 && vals.every(Array.isArray)) return "graph";
    return "json";
  }
  return "json";
}
