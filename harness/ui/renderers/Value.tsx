export default function Value({ value, history, chart }: { value: number | bigint; history: unknown[]; chart: boolean }) {
  const series = history.filter((v): v is number | bigint => typeof v === "number" || typeof v === "bigint").map(Number);
  const w = 260;
  const h = 44;
  let path = "";
  if (series.length > 1) {
    const lo = Math.min(...series);
    const hi = Math.max(...series);
    const span = hi - lo || 1;
    path = series
      .map((v, i) => `${i === 0 ? "M" : "L"}${(i / (series.length - 1)) * w},${h - 4 - ((v - lo) / span) * (h - 8)}`)
      .join(" ");
  }
  return (
    <div className="flex h-full flex-col justify-between">
      <div className="truncate font-mono text-3xl font-semibold text-gold-400">{String(value)}</div>
      {chart && path && (
        <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className="h-11 w-full">
          <path d={path} fill="none" stroke="#4fae85" strokeWidth={1.6} />
        </svg>
      )}
    </div>
  );
}
