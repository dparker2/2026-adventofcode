export default function Bars({ values }: { values: number[] }) {
  const max = Math.max(1, ...values.map((v) => Math.abs(v)));
  return (
    <div className="flex h-full items-end gap-px overflow-hidden">
      {values.map((v, i) => (
        <div
          key={i}
          title={`${i}: ${v}`}
          className="min-w-px flex-1 rounded-t-sm bg-gradient-to-t from-pine-600 to-gold-400"
          style={{ height: `${Math.max(2, (Math.abs(v) / max) * 100)}%` }}
        />
      ))}
    </div>
  );
}
