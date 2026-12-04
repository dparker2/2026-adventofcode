function cell(v: unknown): string {
  if (v === null || v === undefined) return "";
  if (typeof v === "object") return JSON.stringify(v);
  return String(v);
}

export default function Table({ rows, prev }: { rows: Record<string, unknown>[]; prev: unknown }) {
  const cols = Object.keys(rows[0] ?? {});
  const prevRows = Array.isArray(prev) ? (prev as Record<string, unknown>[]) : [];
  return (
    <div className="h-full overflow-auto">
      <table className="w-full border-collapse font-mono text-[11px]">
        <thead className="sticky top-0">
          <tr>
            {cols.map((c) => (
              <th key={c} className="bg-ink-800/95 px-2 py-1 text-left font-medium text-frost-400 backdrop-blur">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-t border-ink-600/40">
              {cols.map((c) => {
                const changed = prevRows[i]?.[c] !== r[c];
                return (
                  <td key={c} className={`px-2 py-0.5 ${changed ? "text-gold-300" : "text-frost-200"}`}>
                    {cell(r[c])}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
