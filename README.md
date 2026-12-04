# Advent of Code 2026

Write TypeScript solutions, run them, watch them work. `bun run dev` opens a
live visualizer — every `frame()` call is recorded and scrubbable.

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
import { frame, grid, log } from "../viz";

export const examples = [{ input: `...`, part1: 41, part2: 6 }]; // expected optional

export function part1(input: string) {
  // ...call frame() / log() as you go...
  return 42; // number | bigint | string
}

export function part2(input: string) {
  return "todo";
}
```

Anything may be missing: a part that isn't exported shows as "not
implemented"; no `examples` means only the real input. Answers pass when
`String(answer) === String(expected)`.

## viz.ts

- `frame(state)` — snapshot one step. Each key of `state` gets its own panel.
- `log(...args)` — appends to the log panel, attached to the next frame.
- `grid(cells, { marks })` — hint: render as a grid. `marks` maps a name to a
  coord or coord collection, layered on top in distinct colors.
- `points(coords)` — hint: render as a scatter plot.
- `graph(adj)` — hint: render as a force-directed graph.

Coordinates are `"x,y"` strings, `[x, y]` tuples, or `{ x, y }` objects
(x = column, y = row). With no UI running (e.g. `bun run solve`), `frame()`
and `log()` are no-ops.

## What gets rendered

| Shape you pass                                   | Panel                                        |
| ------------------------------------------------ | -------------------------------------------- |
| `string[]` rows or `T[][]` (or `grid()` hint)    | canvas grid — chars, numeric heatmap, booleans; zoom/pan, changed cells glow |
| `Set`/array/`Map` keys of coords (`points()`)    | sparse scatter plot, auto-fit                 |
| `Map` or object of `key → key[]` (`graph()`)     | d3-force graph                                |
| `number` / `bigint`                              | big value + sparkline over all frames        |
| `number[]`                                       | bar chart                                    |
| `string`                                         | monospace text                               |
| anything else                                    | collapsible JSON tree, changes highlighted   |

## Tips

- Call `frame()` sparingly in hot loops — every call is recorded, so
  `if (i % 100 === 0) frame(...)` keeps things snappy.
- `solutions/day00.ts` is a small BFS demo showing every renderer — delete it
  when you're ready.
- Put your own helpers in `lib/`; edits to `solutions/`, `inputs/`, and `lib/`
  hot-reload the visualizer without a page refresh.
