import { useEffect, useRef, useState } from "react";
import { coordList, segmentList } from "../shape";

type Cells = string[] | unknown[][];

const MARK_COLORS = ["#f2c14e", "#5fd3f3", "#f27ea9", "#7ee0a3", "#f2994a", "#b79df2", "#e8f2f7", "#f2e14e"];

function heat(t: number): string {
  const r = Math.round(18 + t * (238 - 18));
  const g = Math.round(42 + t * (180 - 42));
  const b = Math.round(80 - t * 40);
  return `rgb(${r},${g},${b})`;
}

function hashHue(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360;
  return h;
}

function cellColor(v: unknown, min: number, max: number): string {
  if (typeof v === "number") return heat(max === min ? 0.5 : (v - min) / (max - min));
  if (typeof v === "boolean") return v ? "#3fae85" : "#0c1424";
  const ch = String(v);
  if (ch === "#") return "#24344f";
  if (ch === "." || ch === "·") return "#0c1626";
  if (ch === " ") return "#080f1c";
  if (ch === "S") return "#3fae85";
  if (ch === "E") return "#f2c14e";
  if (ch === "@" || ch === "^" || ch === "v" || ch === "<" || ch === ">") return "#7dd3fc";
  if (ch === "O" || ch === "*") return "#f2c14e";
  if (/^[0-9A-Za-z]$/.test(ch)) return `hsl(${hashHue(ch)},65%,58%)`;
  return "#16233d";
}

export default function Grid({
  cells,
  prev,
  marks,
  lines,
  colors,
}: {
  cells: Cells;
  prev?: Cells;
  marks?: Record<string, unknown>;
  lines?: Record<string, unknown>;
  colors?: Record<string, string | undefined>;
}) {
  const markColor = (name: string, i: number) => colors?.[name] ?? MARK_COLORS[i % MARK_COLORS.length];
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const view = useRef({ s: 1, ox: 0, oy: 0, fitted: false });
  const glow = useRef(new Map<string, number>());
  const raf = useRef(0);
  const [size, setSize] = useState({ w: 0, h: 0 });

  const rows = cells.length;
  const cols = rows > 0 ? Math.max(...cells.map((r) => r.length)) : 0;
  const at = (x: number, y: number): unknown => {
    const r = cells[y];
    if (r === undefined) return undefined;
    return (r as unknown[])[x];
  };

  let lo = Infinity;
  let hi = -Infinity;
  for (const row of cells) {
    for (const v of row as unknown[]) {
      if (typeof v === "number") {
        if (v < lo) lo = v;
        if (v > hi) hi = v;
      }
    }
  }

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas || cols === 0) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const { w, h } = size;
    const { s, ox, oy } = view.current;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const now = performance.now();
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < (cells[y] as unknown[]).length; x++) {
        ctx.fillStyle = cellColor(at(x, y), lo, hi);
        ctx.fillRect(ox + x * s, oy + y * s, Math.ceil(s), Math.ceil(s));
      }
    }
    for (const [k, t0] of glow.current) {
      const a = 1 - (now - t0) / 700;
      if (a <= 0) {
        glow.current.delete(k);
        continue;
      }
      const [x, y] = k.split(",").map(Number);
      ctx.fillStyle = `rgba(242,193,78,${0.55 * a})`;
      ctx.fillRect(ox + x * s, oy + y * s, Math.ceil(s), Math.ceil(s));
    }
    const markEntries = Object.entries(marks ?? {});
    const lineEntries = Object.entries(lines ?? {});
    lineEntries.forEach(([name, val], j) => {
      ctx.strokeStyle = markColor(name, markEntries.length + j);
      ctx.lineWidth = Math.max(1.5, s * 0.15);
      ctx.lineCap = "round";
      for (const [[ax, ay], [bx, by]] of segmentList(val)) {
        ctx.beginPath();
        ctx.moveTo(ox + (ax + 0.5) * s, oy + (ay + 0.5) * s);
        ctx.lineTo(ox + (bx + 0.5) * s, oy + (by + 0.5) * s);
        ctx.stroke();
      }
    });
    markEntries.forEach(([name, val], i) => {
      const color = markColor(name, i);
      const pts = coordList(val);
      ctx.fillStyle = color;
      ctx.strokeStyle = color;
      const r = Math.max(2, s * 0.32);
      for (const [x, y] of pts) {
        ctx.beginPath();
        ctx.arc(ox + (x + 0.5) * s, oy + (y + 0.5) * s, Math.min(r, s * 0.48), 0, Math.PI * 2);
        ctx.fill();
      }
    });
    if (s >= 12) {
      ctx.font = `${Math.floor(s * 0.55)}px "JetBrains Mono", monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineWidth = Math.max(2, s * 0.09);
      ctx.strokeStyle = "rgba(6,11,22,0.9)";
      ctx.fillStyle = "#e8f2f7";
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < (cells[y] as unknown[]).length; x++) {
          const v = at(x, y);
          if (typeof v !== "string" || v.length !== 1 || "#. ".includes(v)) continue;
          ctx.strokeText(v, ox + (x + 0.5) * s, oy + (y + 0.5) * s);
          ctx.fillText(v, ox + (x + 0.5) * s, oy + (y + 0.5) * s);
        }
      }
    }
    if (glow.current.size > 0) raf.current = requestAnimationFrame(draw);
  };

  const fit = () => {
    if (cols === 0 || size.w === 0) return;
    const s = Math.min(size.w / cols, size.h / rows, 48) * 0.96;
    view.current = { s, ox: (size.w - cols * s) / 2, oy: (size.h - rows * s) / 2, fitted: true };
  };

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const r = el.getBoundingClientRect();
      setSize({ w: r.width, h: r.height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!view.current.fitted) fit();
    if (prev) {
      const now = performance.now();
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < (cells[y] as unknown[]).length; x++) {
          const p = prev[y] as unknown[] | undefined;
          if (p === undefined || p[x] !== at(x, y)) glow.current.set(`${x},${y}`, now);
        }
      }
      cancelAnimationFrame(raf.current);
      raf.current = requestAnimationFrame(draw);
    } else {
      draw();
    }
  });

  const onWheel = (e: React.WheelEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const v = view.current;
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const k = Math.pow(1.15, -e.deltaY / 100);
    const s = Math.min(400, Math.max(0.2, v.s * k));
    v.ox = mx - ((mx - v.ox) * s) / v.s;
    v.oy = my - ((my - v.oy) * s) / v.s;
    v.s = s;
    draw();
  };

  const drag = useRef<{ x: number; y: number } | null>(null);
  const onDown = (e: React.PointerEvent) => {
    drag.current = { x: e.clientX, y: e.clientY };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    if (!drag.current) return;
    view.current.ox += e.clientX - drag.current.x;
    view.current.oy += e.clientY - drag.current.y;
    drag.current = { x: e.clientX, y: e.clientY };
    draw();
  };

  const markEntries = Object.entries(marks ?? {});
  const lineEntries = Object.entries(lines ?? {});
  return (
    <div ref={wrapRef} className="relative h-full w-full overflow-hidden rounded-lg bg-ink-950/60">
      <canvas
        ref={canvasRef}
        width={Math.max(1, size.w * (window.devicePixelRatio || 1))}
        height={Math.max(1, size.h * (window.devicePixelRatio || 1))}
        style={{ width: size.w, height: size.h }}
        className="block cursor-grab active:cursor-grabbing"
        onWheel={onWheel}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={() => (drag.current = null)}
      />
      {markEntries.length + lineEntries.length > 0 && (
        <div className="absolute right-2 top-2 flex flex-col gap-1 rounded-lg bg-ink-950/80 px-2 py-1.5 backdrop-blur">
          {markEntries.map(([name, val], i) => (
            <div key={name} className="flex items-center gap-1.5 text-[10px] font-mono text-frost-200">
              <span className="h-2 w-2 rounded-full" style={{ background: markColor(name, i) }} />
              {name}
              <span className="text-frost-400/70">{coordList(val).length}</span>
            </div>
          ))}
          {lineEntries.map(([name, val], j) => (
            <div key={name} className="flex items-center gap-1.5 text-[10px] font-mono text-frost-200">
              <span className="h-0.5 w-3 rounded-full" style={{ background: markColor(name, markEntries.length + j) }} />
              {name}
              <span className="text-frost-400/70">{segmentList(val).length}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
