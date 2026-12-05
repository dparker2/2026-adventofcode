import { useEffect, useRef, useState } from "react";

const SIZE = 200;
const C = SIZE / 2;
const R = 70;

export default function Ring({ items, at, mark, colors }: { items: unknown[]; at?: number; mark: number[]; colors: string[] }) {
  const n = items.length;
  const seg = 360 / n;
  const nodeR = Math.min(16, 0.8 * R * Math.sin(Math.PI / n));
  const prevAt = useRef<number | undefined>(undefined);
  const [angle, setAngle] = useState(at !== undefined ? at * seg : 0);

  useEffect(() => {
    if (at === undefined) {
      prevAt.current = undefined;
      return;
    }
    if (prevAt.current === undefined) {
      setAngle(at * seg);
    } else {
      let delta = (at - prevAt.current) % n;
      if (delta < 0) delta += n;
      if (delta > n / 2) delta -= n;
      setAngle((a) => a + delta * seg);
    }
    prevAt.current = at;
  }, [at, n, seg]);

  const pos = (i: number) => {
    const a = ((i * seg - 90) * Math.PI) / 180;
    return [C + R * Math.cos(a), C + R * Math.sin(a)] as const;
  };

  return (
    <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="h-full w-full">
      <circle cx={C} cy={C} r={R} fill="none" stroke="#1e3050" strokeWidth={1} />
      {at !== undefined && (
        <g className="ring-needle" style={{ transform: `rotate(${angle}deg)` }}>
          <line x1={C} y1={C} x2={C} y2={C - R + nodeR * 0.6} stroke="#f2c14e" strokeWidth={2} strokeLinecap="round" />
          <circle cx={C} cy={C} r={3} fill="#f2c14e" />
        </g>
      )}
      {items.map((item, i) => {
        const [x, y] = pos(i);
        const colored = colors[i] !== undefined;
        const marked = mark.includes(i);
        const current = i === at;
        return (
          <g key={i}>
            {marked && <circle className="ring-mark" cx={x} cy={y} r={nodeR + 4.5} />}
            <circle
              cx={x}
              cy={y}
              r={current ? nodeR * 1.2 : nodeR}
              fill={colored ? colors[i] : "#0f1930"}
              stroke={current ? "#f2c14e" : colored ? "none" : "#2a3d63"}
              strokeWidth={current ? 1.6 : 1}
              className={current ? "ring-at" : undefined}
            />
            {n <= 40 && (
              <text
                x={x}
                y={y}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={Math.min(12, nodeR * 0.95)}
                fill={colored ? "#0a1120" : "#b7d0ee"}
                fontFamily="JetBrains Mono, monospace"
                fontWeight={current ? 700 : 400}
              >
                {String(item)}
              </text>
            )}
          </g>
        );
      })}
      {at !== undefined && (
        <text
          x={C}
          y={C + R * 0.45}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={20}
          fill="#f5d78a"
          fontFamily="JetBrains Mono, monospace"
          fontWeight={700}
        >
          {String(items[at])}
        </text>
      )}
    </svg>
  );
}
