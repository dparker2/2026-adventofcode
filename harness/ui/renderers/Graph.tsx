import { useEffect, useMemo, useRef, useState } from "react";
import { forceCenter, forceLink, forceManyBody, forceSimulation } from "d3-force";
import type { SimulationLinkDatum, SimulationNodeDatum } from "d3-force";

type Node = SimulationNodeDatum & { id: string };
type Link = SimulationLinkDatum<Node>;

export default function Graph({ adj }: { adj: unknown }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [, setTick] = useState(0);
  const posRef = useRef(new Map<string, { x: number; y: number }>());

  const { nodes, links } = useMemo(() => {
    const entries: [string, unknown][] =
      adj instanceof Map ? [...adj.entries()].map(([k, v]) => [String(k), v]) : Object.entries(adj as object);
    const nodeSet = new Set<string>();
    const rawLinks: { source: string; target: string }[] = [];
    for (const [k, targets] of entries) {
      nodeSet.add(k);
      for (const t of targets as unknown[]) {
        const ts = String(t);
        nodeSet.add(ts);
        rawLinks.push({ source: k, target: ts });
      }
    }
    const nodes: Node[] = [...nodeSet].map((id) => {
      const p = posRef.current.get(id);
      return { id, x: p?.x, y: p?.y };
    });
    return { nodes, links: rawLinks as Link[] };
  }, [adj]);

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
    if (nodes.length === 0 || size.w === 0) return;
    for (const n of nodes) {
      if (n.x === undefined) {
        n.x = size.w / 2 + (Math.random() - 0.5) * 40;
        n.y = size.h / 2 + (Math.random() - 0.5) * 40;
      }
    }
    const sim = forceSimulation(nodes)
      .force("link", forceLink<Node, Link>(links).id((n) => n.id).distance(38))
      .force("charge", forceManyBody().strength(-90))
      .force("center", forceCenter(size.w / 2, size.h / 2))
      .on("tick", () => {
        for (const n of nodes) posRef.current.set(n.id, { x: n.x ?? 0, y: n.y ?? 0 });
        setTick((t) => t + 1);
      });
    return () => {
      sim.stop();
    };
  }, [nodes, links, size]);

  return (
    <div ref={wrapRef} className="h-full w-full overflow-hidden rounded-lg bg-ink-950/60">
      <svg width={size.w} height={size.h} className="block">
        {links.map((l, i) => {
          const a = l.source as Node;
          const b = l.target as Node;
          return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#2a3d63" strokeWidth={1.2} />;
        })}
        {nodes.map((n) => (
          <g key={n.id}>
            <circle cx={n.x} cy={n.y} r={4} fill="#f2c14e" stroke="#0a1120" strokeWidth={1.5} />
            {nodes.length <= 60 && (
              <text x={(n.x ?? 0) + 6} y={(n.y ?? 0) + 3} fontSize={9} fill="#9fc0e8" fontFamily="JetBrains Mono, monospace">
                {n.id}
              </text>
            )}
          </g>
        ))}
      </svg>
    </div>
  );
}
