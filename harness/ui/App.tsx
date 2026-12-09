import { useEffect, useRef, useState } from "react";
import { SAME } from "../../viz";
import Panel from "./Panel";
import Scrubber from "./Scrubber";

function decode(enc: unknown, prev: unknown): unknown {
  if (enc === SAME) return prev;
  if (Array.isArray(enc)) {
    return enc.map((e, i) => decode(e, Array.isArray(prev) ? prev[i] : undefined));
  }
  if (typeof enc === "object" && enc !== null) {
    const proto = Object.getPrototypeOf(enc);
    if (proto !== Object.prototype && proto !== null) return enc;
    const p = prev !== null && typeof prev === "object" ? (prev as Record<string, unknown>) : undefined;
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(enc)) out[k] = decode(v, p?.[k]);
    return out;
  }
  return enc;
}

type Frame = { state: Record<string, unknown>; logs: string[] };
type LogEntry = { frame: number; line: string };
type Example = { input: string; part1?: unknown; part2?: unknown };
type Meta = { examples: Example[]; parts: boolean[] };
type Sel = number | "real";

export default function App() {
  const [days, setDays] = useState<string[]>([]);
  const [day, setDay] = useState<string>("");
  const [part, setPart] = useState<1 | 2>(1);
  const [sel, setSel] = useState<Sel>("real");
  const [meta, setMeta] = useState<Meta | null>(null);
  const [realInput, setRealInput] = useState("");
  const [rev, setRev] = useState(0);

  const [frames, setFrames] = useState<Frame[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [running, setRunning] = useState(false);
  const [answer, setAnswer] = useState<string | null>(null);
  const [ms, setMs] = useState(0);
  const [error, setError] = useState<{ message: string; stack?: string } | null>(null);
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(2);
  const [scrubbed, setScrubbed] = useState(true);

  const workerRef = useRef<Worker | null>(null);
  const framesRef = useRef<Frame[]>([]);
  const logsRef = useRef<LogEntry[]>([]);

  const input = sel === "real" ? realInput : (meta?.examples[sel]?.input ?? "");
  const expected = sel === "real" ? undefined : meta?.examples[sel]?.[`part${part}` as keyof Example];
  const implemented = meta ? meta.parts[part - 1] : false;
  const realEmpty = sel === "real" && realInput.trim() === "";

  function run() {
    workerRef.current?.terminate();
    framesRef.current = [];
    logsRef.current = [];
    setFrames([]);
    setLogs([]);
    setAnswer(null);
    setError(null);
    setIdx(0);
    setScrubbed(true);
    setPlaying(false);
    if (!day || !meta || !implemented || realEmpty) {
      setRunning(false);
      return;
    }
    setRunning(true);
    const w = new Worker(new URL("../worker.ts", import.meta.url), { type: "module" });
    workerRef.current = w;
    w.onmessage = (e: MessageEvent) => {
      const m = e.data;
      if (m.type === "frames") {
        for (const ev of m.frames) {
          if (ev.type === "log") logsRef.current.push({ frame: framesRef.current.length, line: ev.line });
          else framesRef.current.push({ state: decode(ev.state, framesRef.current.at(-1)?.state ?? {}) as Record<string, unknown>, logs: ev.logs });
        }
        setFrames([...framesRef.current]);
        setLogs([...logsRef.current]);
        return;
      }
      setRunning(false);
      w.terminate();
      if (m.type === "done") {
        setAnswer(m.answer);
        setMs(m.ms);
      } else {
        setError({ message: m.message, stack: m.stack });
      }
    };
    w.postMessage({ day, part, input });
  }

  function stop() {
    workerRef.current?.terminate();
    setRunning(false);
  }

  useEffect(() => {
    fetch("/api/days")
      .then((r) => r.json())
      .then((ds: string[]) => {
        setDays(ds);
        setDay((d) => d || ds[0] || "");
      });
  }, []);

  useEffect(() => {
    if (!day) return;
    let live = true;
    Promise.all([
      fetch(`/api/input/${day}`).then((r) => r.text()),
      import(/* @vite-ignore */ `/solutions/day${day}.ts?t=${Date.now()}`),
    ]).then(([inp, mod]) => {
      if (!live) return;
      const examples = Array.isArray(mod.examples) ? (mod.examples as Example[]) : [];
      setRealInput(inp);
      setMeta({ examples, parts: [typeof mod.part1 === "function", typeof mod.part2 === "function"] });
      setSel(examples.length ? 0 : "real");
    });
    return () => {
      live = false;
    };
  }, [day, rev]);

  useEffect(() => {
    run();
  }, [day, part, sel, meta]);

  useEffect(() => {
    if (!import.meta.hot) return;
    const h = () => setRev((r) => r + 1);
    import.meta.hot.on("aoc:change", h);
    return () => import.meta.hot?.off("aoc:change", h);
  }, []);

  useEffect(() => {
    if (!scrubbed && frames.length > 0) setIdx(frames.length - 1);
  }, [frames, scrubbed]);

  useEffect(() => {
    if (!playing) return;
    const interval = Math.max(16, 1000 / speed);
    const step = Math.max(1, Math.round((speed * interval) / 1000));
    const t = setInterval(() => {
      setIdx((i) => Math.min(i + step, framesRef.current.length - 1));
    }, interval);
    return () => clearInterval(t);
  }, [playing, speed]);

  useEffect(() => {
    if (playing && idx >= frames.length - 1 && !running) setPlaying(false);
  }, [idx, frames, playing, running]);

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.tagName === "INPUT" || t.tagName === "SELECT" || t.tagName === "TEXTAREA") return;
      if (e.code === "ArrowLeft") {
        setScrubbed(true);
        setIdx((i) => Math.max(0, i - 1));
      }
      if (e.code === "ArrowRight") {
        setScrubbed(true);
        setIdx((i) => Math.min(framesRef.current.length - 1, i + 1));
      }
      if (e.code === "Space") {
        e.preventDefault();
        togglePlay();
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [playing]);

  function togglePlay() {
    if (playing) {
      setPlaying(false);
      return;
    }
    setScrubbed(true);
    setIdx((i) => (i >= framesRef.current.length - 1 ? 0 : i));
    setPlaying(true);
  }

  const seek = (i: number) => {
    setScrubbed(true);
    setIdx(i);
  };
  const step = (d: number) => {
    setScrubbed(true);
    setIdx((i) => Math.max(0, Math.min(frames.length - 1, i + d)));
  };

  const frame = frames[Math.min(idx, frames.length - 1)];
  const lastIdx = Math.max(0, frames.length - 1);
  const visibleLogs = logs.filter((l) => Math.min(l.frame, lastIdx) <= idx);

  return (
    <div className="flex h-screen flex-col font-sans text-slate-200">
      <header className="flex items-center gap-3 border-b border-ink-600/50 px-4 py-2.5">
        <div className="flex items-baseline gap-2">
          <span className="font-mono text-sm font-bold tracking-wide text-gold-400">advent</span>
          <span className="font-mono text-xs text-pine-300">of code ’26</span>
        </div>
        <div className="mx-1 h-5 w-px bg-ink-500/60" />
        <div className="flex overflow-hidden rounded-lg border border-ink-500/60">
          {([1, 2] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPart(p)}
              className={`px-3 py-1 text-xs font-medium ${
                part === p ? "bg-gold-500/20 text-gold-300" : "text-frost-400 hover:bg-ink-700/50"
              }`}
            >
              part {p}
            </button>
          ))}
        </div>
        <select
          value={sel === "real" ? "real" : String(sel)}
          onChange={(e) => setSel(e.target.value === "real" ? "real" : Number(e.target.value))}
          className="rounded-lg border border-ink-500/60 bg-ink-800 px-2 py-1 text-xs text-frost-200"
        >
          {(meta?.examples ?? []).map((_, i) => (
            <option key={i} value={i}>
              example {i + 1}
            </option>
          ))}
          <option value="real">real input</option>
        </select>
        {running ? (
          <button onClick={stop} className="rounded-lg bg-red-500/20 px-3 py-1 text-xs font-medium text-red-300 hover:bg-red-500/30">
            ■ stop
          </button>
        ) : (
          <button onClick={run} className="rounded-lg bg-pine-500/25 px-3 py-1 text-xs font-medium text-pine-300 hover:bg-pine-500/40">
            ▶ run
          </button>
        )}
        <div className="flex-1" />
        {running && <span className="pulse-dot" title="running" />}
        {answer !== null && (
          <span className="chip font-mono text-xs">
            {expected !== undefined && (
              <span className={String(answer) === String(expected) ? "mr-1.5 text-pine-300" : "mr-1.5 text-red-400"}>
                {String(answer) === String(expected) ? "✓" : "✗"}
              </span>
            )}
            {answer}
          </span>
        )}
        {(running || answer !== null || error) && (
          <span className="font-mono text-xs text-frost-400">
            {ms > 0 ? `${ms.toFixed(1)} ms` : "…"} · {frames.length} frames
          </span>
        )}
      </header>

      <div className="flex min-h-0 flex-1">
        <aside className="w-40 shrink-0 overflow-y-auto border-r border-ink-600/50 p-3">
          <div className="mb-2 px-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-frost-400/70">days</div>
          <div className="grid grid-cols-2 gap-1">
            {days.map((d) => (
              <button
                key={d}
                onClick={() => setDay(d)}
                className={`relative rounded-md px-2 py-1.5 font-mono text-xs ${
                  day === d ? "bg-gold-500/20 text-gold-300" : "text-frost-300 hover:bg-ink-700/50"
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </aside>

        <main className="min-w-0 flex-1 overflow-y-auto p-4">
          {error && (
            <div className="mb-4 rounded-xl border border-red-500/40 bg-red-950/40 p-4">
              <div className="font-mono text-sm font-semibold text-red-300">{error.message}</div>
              {error.stack && <pre className="mt-2 overflow-auto font-mono text-[11px] leading-5 text-red-200/60">{error.stack}</pre>}
            </div>
          )}
          {meta === null ? (
            <Empty title="loading" sub={`solutions/day${day}.ts`} />
          ) : !implemented ? (
            <Empty title={`part ${part} not implemented`} sub={`export function part${part}(input) in solutions/day${day}.ts`} />
          ) : realEmpty ? (
            <Empty title={`inputs/day${day}.txt is empty`} sub="paste your puzzle input into the file" />
          ) : frames.length === 0 && logs.length === 0 && !running && !error ? (
            <Empty title="no frames" sub="call snapshot({ ... }) from your solution to visualize it" />
          ) : (
            <div className="grid auto-rows-[170px] grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3 [grid-auto-flow:dense]">
              {frame &&
                Object.entries(frame.state).map(([k, v]) => (
                  <Panel
                    key={k}
                    name={k}
                    value={v}
                    prev={idx > 0 ? frames[idx - 1].state[k] : undefined}
                    history={frames.slice(0, idx + 1).map((f) => f.state[k])}
                  />
                ))}
              {visibleLogs.length > 0 && (
              <section className="glass flex min-h-0 flex-col p-3">
                <header className="mb-2 flex items-center gap-2">
                  <h3 className="font-mono text-xs font-medium text-frost-100">log</h3>
                  <span className="rounded-full border border-ink-500/60 bg-ink-800/80 px-1.5 py-px font-mono text-[9px] uppercase tracking-wider text-frost-400">
                    {visibleLogs.length}
                  </span>
                </header>
                <div className="min-h-0 flex-1 overflow-auto font-mono text-[11px] leading-5">
                  {visibleLogs.map((l, i) => (
                    <div key={i} className={Math.min(l.frame, lastIdx) === idx ? "text-gold-300" : "text-frost-300/80"}>
                      {l.line}
                    </div>
                  ))}
                </div>
              </section>
              )}
            </div>
          )}
        </main>
      </div>

      <Scrubber
        count={frames.length}
        index={Math.min(idx, lastIdx)}
        playing={playing}
        speed={speed}
        live={!scrubbed || !running}
        onSeek={seek}
        onStep={step}
        onToggle={togglePlay}
        onSpeed={setSpeed}
        onLive={() => setScrubbed(false)}
      />
    </div>
  );
}

function Empty({ title, sub }: { title: string; sub: string }) {
  return (
    <div className="glass mx-auto mt-16 max-w-sm p-8 text-center">
      <div className="mb-1 font-mono text-sm text-gold-400">{title}</div>
      <div className="text-xs text-frost-400">{sub}</div>
    </div>
  );
}
