function leaf(v: unknown): string {
  if (typeof v === "string") return JSON.stringify(v);
  if (typeof v === "bigint") return `${v}n`;
  if (v === undefined) return "undefined";
  if (typeof v === "function") return "ƒ";
  return String(v);
}

function entries(v: unknown): [string, unknown][] {
  if (Array.isArray(v)) return v.map((x, i) => [String(i), x]);
  if (v instanceof Map) return [...v.entries()].map(([k, x]) => [leaf(k), x]);
  if (v instanceof Set) return [...v.values()].map((x, i) => [String(i), x]);
  return Object.entries(v as object);
}

function label(v: unknown): string {
  if (Array.isArray(v)) return `[${v.length}]`;
  if (v instanceof Map) return `Map(${v.size})`;
  if (v instanceof Set) return `Set(${v.size})`;
  return `{${Object.keys(v as object).length}}`;
}

function isLeaf(v: unknown): boolean {
  return typeof v !== "object" || v === null;
}

function sameKind(a: unknown, b: unknown): boolean {
  if (Array.isArray(a) && Array.isArray(b)) return true;
  if (a instanceof Map && b instanceof Map) return true;
  if (a instanceof Set && b instanceof Set) return true;
  return !isLeaf(a) && !isLeaf(b) && !Array.isArray(a) && !Array.isArray(b) && !(a instanceof Map) && !(a instanceof Set) && !(b instanceof Map) && !(b instanceof Set);
}

function prevAt(prev: unknown, key: string, container: unknown): unknown {
  if (!sameKind(prev, container)) return undefined;
  if (Array.isArray(container)) return (prev as unknown[])[Number(key)];
  if (container instanceof Map) {
    for (const [k, v] of prev as Map<unknown, unknown>) if (leaf(k) === key) return v;
    return undefined;
  }
  if (container instanceof Set) return (prev as Set<unknown>).size ? [...(prev as Set<unknown>)][Number(key)] : undefined;
  return (prev as Record<string, unknown>)[key];
}

function Node({ name, v, prev, depth }: { name: string; v: unknown; prev: unknown; depth: number }) {
  if (isLeaf(v)) {
    const changed = prev !== v;
    return (
      <div className="flex gap-2 leading-5">
        <span className="shrink-0 text-frost-400/60">{name}</span>
        <span className={changed ? "text-gold-300" : "text-frost-200"}>{leaf(v)}</span>
      </div>
    );
  }
  const kids = entries(v);
  return (
    <details open={depth < 2}>
      <summary className="cursor-pointer select-none leading-5 text-frost-300 marker:text-frost-400/50">
        <span className="text-frost-400/60">{name}</span> <span className="text-pine-300">{label(v)}</span>
      </summary>
      <div className="ml-3 border-l border-ink-600/60 pl-2">
        {kids.map(([k, x]) => (
          <Node key={k} name={k} v={x} prev={prevAt(prev, k, v)} depth={depth + 1} />
        ))}
      </div>
    </details>
  );
}

export default function Json({ value, prev }: { value: unknown; prev: unknown }) {
  return (
    <div className="h-full overflow-auto font-mono text-[11px]">
      <Node name="" v={value} prev={prev} depth={0} />
    </div>
  );
}
