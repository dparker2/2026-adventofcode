import { frame, grid, log } from "../viz";

const example = `###############
#S....#.......#
#.###.#.#####.#
#.#...#.....#.#
#.#.#####.#.#.#
#.#.......#.#.#
#.#######.#.#.#
#.........#..E#
###############`;

export const examples = [{ input: example, part1: 26, part2: 57 }];

function bfs(rows: string[], stopAtEnd: boolean) {
  const h = rows.length;
  const w = rows[0].length;
  let start = "";
  let end = "";
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (rows[y][x] === "S") start = `${x},${y}`;
      if (rows[y][x] === "E") end = `${x},${y}`;
    }
  }

  const dist = new Map<string, number>();
  dist.set(start, 0);
  const queue = [start];
  const adj: Record<string, string[]> = {};
  let head = 0;
  let lastDepth = -1;

  log("bfs from", start);
  while (head < queue.length) {
    const cur = queue[head];
    head += 1;
    const d = dist.get(cur) ?? 0;
    if (d !== lastDepth) {
      lastDepth = d;
      log(`depth ${d}: frontier ${queue.length - head + 1}`);
    }

    const hist: number[] = [];
    for (const v of dist.values()) hist[v] = (hist[v] ?? 0) + 1;
    const seen = new Set(dist.keys());
    const frontier = new Set(queue.slice(head));
    frame({
      maze: grid(rows, { marks: { seen, frontier, cur } }),
      queue: queue.slice(head),
      steps: head,
      distHistogram: hist,
      adj: { ...adj },
      status: cur === end ? "found" : "searching",
      stats: { at: cur, dist: d, queued: queue.length - head, seen: seen.size },
    });

    if (stopAtEnd && cur === end) break;
    const [cx, cy] = cur.split(",").map(Number);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cx + dx;
      const ny = cy + dy;
      if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
      if (rows[ny][nx] === "#") continue;
      const nk = `${nx},${ny}`;
      if (dist.has(nk)) continue;
      dist.set(nk, d + 1);
      queue.push(nk);
      (adj[cur] ??= []).push(nk);
    }
  }
  log("done:", dist.get(end) ?? "unreachable", "to exit,", dist.size, "cells seen");
  return { dist, end };
}

export function part1(input: string) {
  const rows = input.trimEnd().split("\n");
  const { dist, end } = bfs(rows, true);
  return dist.get(end) ?? -1;
}

export function part2(input: string) {
  const rows = input.trimEnd().split("\n");
  const { dist } = bfs(rows, false);
  return dist.size;
}
