import { snapshot, tally, text, log, grid, ring, num } from "../viz";

const waypoints = "roygbv";
const ordered = "rvbgyo";

export const examples = [
  { input: "obbvb", part1: 16 },
  { input: "rybryb", part2: 32 },
  { input: "vrvbvg", part2: 33 },
  { input: "groovyyoyo", part2: 55 },
  { input: "roygbvroygbvroygbv", part2: 103 },
];

const rainbow = [
  "#e5484d",
  "#f5a524",
  "#f2d94e",
  "#46a758",
  "#3e8ed0",
  "#8e4ec6",
];

function view(input: string, i: number, step: number) {
  return {
    input: text(input.split("").join("\n"), { line: i }),
    waypoints: ring([...waypoints], {
      at: step % 6,
      mark: [waypoints.indexOf(input[i])],
      colors: rainbow,
    }),
    steps: num(step, { chart: false }),
  };
}

export function part1(input: string) {
  let step = 0;
  snapshot(view(input, 0, 0));
  for (let i = 0; i < input.length; i++) {
    const char = input[i];
    while (char != waypoints[++step % 6]) {
      snapshot(view(input, i, step));
    }
    snapshot(view(input, i, step));
  }
  return step;
}

export function part2(input: string) {
  const sorted = input
    .split("")
    .sort((a, b) => ordered.indexOf(a) - ordered.indexOf(b))
    .join("");
  log("sorted", sorted);
  return part1(sorted);
}
