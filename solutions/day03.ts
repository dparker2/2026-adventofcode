import { snapshot, tally, text, log, grid, ring, num } from "../viz";
import { combinations } from "./util";

export const examples = [
  {
    input: [
      "#...#", // comment for formatting alignment
      ".....",
      ".....",
      ".....",
      "#...#",
    ].join("\n"),
    part1: 1,
  },
  {
    input: [
      "#.#.#", // comment for formatting alignment
      ".....",
      "#.#.#",
      ".....",
      "#.#.#",
    ].join("\n"),
    part1: 5,
  },
  {
    input: [
      "#...#..", // comment for formatting alignment
      ".......",
      "..#...#",
      ".......",
      "#...#..",
      ".......",
      "..#...#",
    ].join("\n"),
    part1: 2,
  },
  {
    input: [
      "..#..", // comment for formatting alignment
      ".....",
      "#...#",
      ".....",
      "..#..",
    ].join("\n"),
    part2: 1,
  },
  {
    input: [
      "#.###", // comment for formatting alignment
      ".##.#",
      "##.##",
      ".#.#.",
      ".##.#",
    ].join("\n"),
    part2: 5,
  },
];

type Point = {
  x: number;
  y: number;
};

function view(map: string[][], checked: Point[], square: Point[][], n: number) {
  snapshot({
    map: grid(map, { marks: { checked }, lines: { square } }),
    squares: n,
  });
}

function squarePoints(
  x: number,
  y: number,
  size: number,
  rotation: number,
): Point[] {
  // 5 size 0 rotation -> move straight 5
  // 5 size 2 rotation -> move straight 3 right 2
  // draw perimeter, each point derived from previous
  const p1 = { x: x + size - rotation, y: y + rotation };
  const p2 = { x: p1.x - rotation, y: p1.y + size - rotation };
  const p3 = { x: p2.x - size + rotation, y: p2.y - rotation };
  return [p1, p2, p3];
}

function solve(input: string, rotate: boolean) {
  const map = input.split("\n").map((r) => r.split(""));
  let squares = 0;

  for (let y = 0; y < map.length - 1; y++) {
    for (let x = 0; x < map[y].length - 1; x++) {
      if (map[y][x] === "#") {
        // Just for the viz
        const start = { x, y };
        let checked = [start];
        const corners: Point[][] = [];

        // Test for if this the top-left of a k sized square
        for (let k = 1; k < map.length && k < map[y].length; k++) {
          if (rotate) checked = [start];
          // Of any step rotation, if rotate true
          for (let r = 0; r == 0 || (rotate && r < k); r++) {
            const [p1, p2, p3] = squarePoints(x, y, k, r);
            const points = `${map[p1.y]?.[p1.x]}${map[p2.y]?.[p2.x]}${map[p3.y]?.[p3.x]}`;
            if (points.includes("undefined")) continue; // out of bounds, can rotate into bounds

            checked.push(p1, p2, p3);
            if (points === "###") {
              corners.push([start, p1], [p1, p2], [p2, p3], [p3, start]);
              squares++;
            }
          }
          if (rotate && checked.length > 1)
            view(map, checked, corners, squares);
        }
        if (!rotate && checked.length > 1) view(map, checked, corners, squares);
      }
    }
  }

  return squares;
}

export function part1(input: string) {
  return solve(input, false);
}

export function part2(input: string) {
  return solve(input, true);
}
