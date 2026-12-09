const SPEEDS = [1, 2, 5, 30, 60, 120, 240, 500];

export default function Scrubber({
  count,
  index,
  playing,
  speed,
  live,
  onSeek,
  onStep,
  onToggle,
  onSpeed,
  onLive,
}: {
  count: number;
  index: number;
  playing: boolean;
  speed: number;
  live: boolean;
  onSeek: (i: number) => void;
  onStep: (d: number) => void;
  onToggle: () => void;
  onSpeed: (s: number) => void;
  onLive: () => void;
}) {
  return (
    <div className="glass mx-3 mb-3 flex items-center gap-3 px-4 py-2.5">
      <button onClick={() => onStep(-1)} className="btn" title="step back (←)">
        ◀
      </button>
      <button onClick={onToggle} className="btn w-9 text-gold-400" title="play/pause (space)">
        {playing ? "❚❚" : "▶"}
      </button>
      <button onClick={() => onStep(1)} className="btn" title="step forward (→)">
        ▶︎
      </button>
      <input
        type="range"
        min={0}
        max={Math.max(0, count - 1)}
        value={index}
        onChange={(e) => onSeek(Number(e.target.value))}
        className="scrub flex-1"
      />
      <span className="w-24 text-right font-mono text-xs text-frost-300">
        {count === 0 ? "0" : index + 1} / {count}
      </span>
      <select value={speed} onChange={(e) => onSpeed(Number(e.target.value))} className="btn font-mono text-xs">
        {SPEEDS.map((s) => (
          <option key={s} value={s}>
            {s} f/s
          </option>
        ))}
      </select>
      {!live && (
        <button onClick={onLive} className="btn text-pine-300" title="follow latest">
          live ⇥
        </button>
      )}
    </div>
  );
}
