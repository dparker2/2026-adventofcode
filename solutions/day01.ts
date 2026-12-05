import { snapshot, tally, text } from "../viz";

const example = `57
57
55
57
76
78
57
45
43
78
43
76
43
78
57
45
57
76
43
43
76`;

export const examples = [{ input: example, part1: 186276, part2: 193050 }];

function solve(input:string, sortFn: (a: [string, number], b: [string, number]) => number) {
  const rows = input.split("\n").map(Number);
  const counts = rows.reduce<Record<number, number>>((acc, val, i) => {
    acc[val] = val in acc ? acc[val] + 1 : 1;
    snapshot({ input: text(input, { line: i }), counts: acc });
    return acc;
  }, {});
  const byCount = Object.entries(counts).sort(sortFn);
  const answer = Number(byCount[0][0]) * Number(byCount[1][0]) * Number(byCount[2][0]);

  snapshot({ input: text(input), counts: tally(counts, { mark: byCount.slice(0, 3).map(([k]) => k) }), answer });
  return answer;
}

export function part1(input: string) {
  return solve(input, (a, b) => b[1] - a[1]);
}

export function part2(input: string) {
  return solve(input, (a, b) => a[1] - b[1]);
}
