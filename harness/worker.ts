import type { SinkEvent } from "../viz";

type RunMsg = { day: string; part: 1 | 2; input: string };

const buffer: SinkEvent[] = [];
let lastFlush = performance.now();

function post(msg: unknown): void {
  (self as unknown as { postMessage(m: unknown): void }).postMessage(msg);
}

function flush(): void {
  if (buffer.length === 0) return;
  post({ type: "frames", frames: buffer.splice(0) });
  lastFlush = performance.now();
}

(globalThis as { __vizSink?: (e: SinkEvent) => void }).__vizSink = (e) => {
  buffer.push(e);
  if (performance.now() - lastFlush >= 50) flush();
};

setInterval(flush, 50);

self.onmessage = async (e: MessageEvent<RunMsg>) => {
  const { day, part, input } = e.data;
  const t0 = performance.now();
  try {
    const mod = await import(/* @vite-ignore */ `/solutions/day${day}.ts?t=${Date.now()}`);
    const answer = await mod[`part${part}`](input.trimEnd());
    flush();
    post({ type: "done", answer: String(answer), ms: performance.now() - t0 });
  } catch (err) {
    flush();
    post({
      type: "error",
      message: err instanceof Error ? err.message : String(err),
      stack: err instanceof Error ? err.stack : "",
    });
  }
};
