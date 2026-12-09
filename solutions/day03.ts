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
];

function view(map: string[][], checked: number[][], squares: number) {
  snapshot({
    map: grid(map, { marks: { checked } }),
    squares,
  });
}

export function part1(input: string) {
  const map = input.split("\n").map((r) => r.split(""));
  let squares = 0;

  for (let i = 0; i < map.length - 1; i++) {
    for (let j = 0; j < map[i].length - 1; j++) {
      if (map[i][j] === "#") {
        // Test for if this the top-left of a k sized square
        const checked = [[j, i]];

        for (let k = 1; i + k < map.length && j + k < map[i].length; k++) {
          checked.push([j, i + k], [j + k, i], [j + k, i + k]);
          if (map[i + k][j] + map[i][j + k] + map[i + k][j + k] === "###")
            squares++;
        }

        view(map, checked, squares);
      }
    }
  }

  return squares;
}

export function part2(input: string) {
  // TODO
}
