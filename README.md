# Advent of Code 2026

Write TypeScript solutions, run them, watch them work. `bun run dev` opens a
live visualizer — every `snapshot()` call is recorded and scrubbable.

## Setup

```sh
bun install
```

## Commands

| Command                  | What it does                                          |
| ------------------------ | ----------------------------------------------------- |
| `bun run dev`            | Vite dev server + visualizer UI                       |
| `bun run new 4`          | Scaffold `solutions/day04.ts` + `inputs/day04.txt`    |
| `bun run solve 4`        | Run day 4's examples and real input in the terminal   |
| `bun run solve 4 2`      | Only part 2                                           |
| `bun run typecheck`      | `tsc --noEmit`                                        |

## Solution contract

```ts
import { snapshot, grid, log } from "../viz";

export const examples = [{ input: `...`, part1: 41, part2: 6 }]; // expected optional

export function part1(input: string) {
  // ...call snapshot() / log() as you go...
  return 42; // number | bigint | string
}

export function part2(input: string) {
  return "todo";
}
```

Anything may be missing: a part that isn't exported shows as "not
implemented"; no `examples` means only the real input. Answers pass when
`String(answer) === String(expected)`. `input` always arrives with trailing
whitespace trimmed (`trimEnd()`), for both examples and real input.

## viz.ts

- `snapshot(state)` — record one step. Each key of `state` gets its own panel.
- `log(...args)` — appends to the log panel, attached to the next frame.
- `grid(cells, { marks, lines, colors })` — hint: render as a grid. `marks`
  maps a name to a coord or coord collection, layered on top in distinct
  colors. `lines` maps a name to one `[a, b]` segment or a list of them, drawn
  cell-center to cell-center; `colors` applies to them too, mapping any layer
  name to a CSS color (`undefined` keeps the default).
- `points(coords)` — hint: render as a scatter plot.
- `graph(adj)` — hint: render as a force-directed graph.
- `text(value, { line })` — hint: render text with line numbers, highlighting
  and auto-scrolling to `line` (0-based).
- `ring(items, { at, mark, colors })` — hint: render items on a circle with a
  cursor needle at index `at`, gold-outlined `mark` indices, optional fills.
- `tally(data, { mark })` — hint: render as a tally, with the bars for the keys
  in `mark` highlighted gold.
- `num(value, { chart })` — hint: render a number; `chart: true` adds a
  sparkline over all frames.

Coordinates are `"x,y"` strings, `[x, y]` tuples, or `{ x, y }` objects
(x = column, y = row). With no UI running (e.g. `bun run solve`), `snapshot()`
and `log()` are no-ops.

## What gets rendered

| Shape you pass                                   | Panel                                        |
| ------------------------------------------------ | -------------------------------------------- |
| `string[]` rows or `T[][]` (or `grid()` hint)    | canvas grid — chars, numeric heatmap, booleans; zoom/pan, changed cells glow. `T[][]` needs ≥2×2 uniform cells |
| `Set`/array/`Map` keys of coords (`points()`)    | sparse scatter plot, auto-fit                 |
| `Map` or object of `key → key[]` (`graph()`)     | d3-force graph                                |
| `Map`/object/`[key, number][]` of `key → number` | tally — horizontal bar chart race, bars slide as ranks change (`tally()` hint marks keys) |
| array of objects sharing the same keys           | compact table, changed cells highlighted      |
| `ring()` hint only                               | circle of items with a cursor needle, gold-pulsed marks, optional colors |
| `number` / `bigint` (or `num()` hint)            | big value (`num(v, { chart: true })` adds a sparkline over all frames) |
| `number[]`                                       | bar chart                                    |
| `string` (`text()` hint adds a line cursor)      | monospace text                               |
| anything else                                    | collapsible JSON tree, changes highlighted   |

## Tips

- Call `snapshot()` sparingly in hot loops — every call is recorded, so
  `if (i % 100 === 0) snapshot(...)` keeps things snappy.
- Put your own helpers in `lib/`; edits to `solutions/`, `inputs/`, and `lib/`
  hot-reload the visualizer without a page refresh.
