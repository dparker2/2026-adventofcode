import { useEffect, useRef } from "react";

export default function Text({ value, numbered, line }: { value: string; numbered: boolean; line?: number }) {
  const curRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    curRef.current?.scrollIntoView({ block: "nearest" });
  }, [line, value]);

  if (!numbered) {
    return <pre className="h-full overflow-auto whitespace-pre-wrap font-mono text-xs leading-relaxed text-frost-200">{value}</pre>;
  }

  const lines = value.split("\n");
  return (
    <div className="h-full overflow-auto font-mono text-xs leading-6">
      {lines.map((l, i) => (
        <div key={i} ref={i === line ? curRef : undefined} className={`txt-line${i === line ? " txt-cur" : ""}`}>
          <span className="txt-num">{i + 1}</span>
          <span className={i === line ? "text-gold-300" : "text-frost-300/70"}>{l || " "}</span>
        </div>
      ))}
    </div>
  );
}
