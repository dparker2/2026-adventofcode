import { useEffect, useRef, useState } from "react";
import { coordList } from "../shape";

export default function Points({ coords }: { coords: unknown }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  const pts = coordList(coords);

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
    const canvas = canvasRef.current;
    if (!canvas || size.w === 0) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size.w, size.h);
    if (pts.length === 0) return;
    let x0 = Infinity;
    let x1 = -Infinity;
    let y0 = Infinity;
    let y1 = -Infinity;
    for (const [x, y] of pts) {
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    const pad = 14;
    const sx = (size.w - pad * 2) / Math.max(1, x1 - x0);
    const sy = (size.h - pad * 2) / Math.max(1, y1 - y0);
    const s = Math.min(sx, sy);
    const ox = (size.w - (x1 - x0) * s) / 2 - x0 * s;
    const oy = (size.h - (y1 - y0) * s) / 2 - y0 * s;
    ctx.fillStyle = "#f2c14e";
    ctx.shadowColor = "rgba(242,193,78,.6)";
    ctx.shadowBlur = 6;
    const r = pts.length > 800 ? 1.5 : 2.5;
    for (const [x, y] of pts) {
      ctx.beginPath();
      ctx.arc(ox + x * s, oy + y * s, r, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  return (
    <div ref={wrapRef} className="h-full w-full overflow-hidden rounded-lg bg-ink-950/60">
      <canvas
        ref={canvasRef}
        width={Math.max(1, size.w * (window.devicePixelRatio || 1))}
        height={Math.max(1, size.h * (window.devicePixelRatio || 1))}
        style={{ width: size.w, height: size.h }}
        className="block"
      />
    </div>
  );
}
