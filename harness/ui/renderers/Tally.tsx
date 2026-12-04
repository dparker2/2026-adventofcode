import { useEffect, useRef } from "react";

type Row = { label: string; value: number };

function toRows(data: unknown): Row[] {
  if (data instanceof Map) return [...data.entries()].map(([k, v]) => ({ label: String(k), value: Number(v) }));
  if (Array.isArray(data)) {
    return data.map((p) => {
      const pair = p as unknown[];
      return { label: String(pair[0]), value: Number(pair[1]) };
    });
  }
  if (typeof data === "object" && data !== null) {
    return Object.entries(data).map(([k, v]) => ({ label: k, value: Number(v) }));
  }
  return [];
}

const ROW_H = 26;

export default function Tally({ data, prev, mark }: { data: unknown; prev: unknown; mark: (string | number)[] }) {
  const marked = new Set(mark.map(String));
  const prevVals = new Map<string, number>();
  for (const r of toRows(prev)) prevVals.set(r.label, r.value);
  const sorted = [...toRows(data)].sort((a, b) => b.value - a.value);
  const max = Math.max(1, ...sorted.map((r) => Math.abs(r.value)));
  const markedRanks = sorted.flatMap((r, i) => (marked.has(r.label) ? [i] : []));
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el || markedRanks.length === 0) return;
    const top = markedRanks[0] * ROW_H;
    const bottom = (markedRanks[markedRanks.length - 1] + 1) * ROW_H;
    if (top < el.scrollTop) el.scrollTo({ top, behavior: "smooth" });
    if (bottom > el.scrollTop + el.clientHeight) el.scrollTo({ top: Math.min(top, bottom - el.clientHeight), behavior: "smooth" });
  }, [markedRanks.join(",")]);

  return (
    <div ref={scrollRef} className="h-full overflow-y-auto pr-1">
      <div className="relative" style={{ height: sorted.length * ROW_H }}>
        {sorted.map((r, i) => {
          const changed = prevVals.get(r.label) !== r.value;
          const isMarked = marked.has(r.label);
          return (
            <div key={r.label} className={`tally-row${changed ? " tally-changed" : ""}`} style={{ transform: `translateY(${i * ROW_H}px)` }}>
              <span className={`tally-label${isMarked ? " text-gold-300" : ""}`}>{r.label}</span>
              <div className="tally-track">
                <div className={`tally-bar${isMarked ? " tally-mark" : ""}`} style={{ width: `${(Math.abs(r.value) / max) * 100}%` }} />
              </div>
              <span className={`tally-val${changed ? " text-gold-300" : ""}`}>{r.value}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
