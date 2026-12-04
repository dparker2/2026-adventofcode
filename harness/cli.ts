import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const [cmd, dayArg, partArg] = process.argv.slice(2);

const c = {
  reset: "\x1b[0m",
  dim: "\x1b[2m",
  bold: "\x1b[1m",
  gold: "\x1b[33m",
  green: "\x1b[32m",
  red: "\x1b[31m",
  pine: "\x1b[36m",
};

type Example = { input: string; part1?: unknown; part2?: unknown };

function pad(day: string): string {
  return String(parseInt(day, 10)).padStart(2, "0");
}

function cmdNew(day: string): void {
  const d = pad(day);
  const sol = join(root, "solutions", `day${d}.ts`);
  const inp = join(root, "inputs", `day${d}.txt`);
  if (existsSync(sol) || existsSync(inp)) {
    console.error(`${c.red}✗${c.reset} day ${d} already exists`);
    process.exit(1);
  }
  mkdirSync(join(root, "solutions"), { recursive: true });
  mkdirSync(join(root, "inputs"), { recursive: true });
  writeFileSync(
    sol,
    `import { snapshot } from "../viz";

export const examples = [{ input: \`paste example here\`, part1: 0, part2: 0 }];

export function part1(input: string) {
  snapshot({ input });
  return 0;
}

export function part2(input: string) {
  snapshot({ input });
  return 0;
}
`,
  );
  writeFileSync(inp, "");
  console.log(`${c.green}✓${c.reset} created ${c.bold}solutions/day${d}.ts${c.reset} and ${c.bold}inputs/day${d}.txt${c.reset}`);
}

async function cmdSolve(day: string, partArg?: string): Promise<void> {
  const d = pad(day);
  const file = join(root, "solutions", `day${d}.ts`);
  if (!existsSync(file)) {
    console.error(`${c.red}✗${c.reset} solutions/day${d}.ts not found (try ${c.bold}bun run new ${parseInt(d, 10)}${c.reset})`);
    process.exit(1);
  }
  const mod = await import(pathToFileURL(file).href);
  const examples = (mod.examples ?? []) as Example[];
  const parts = partArg ? [parseInt(partArg, 10)] : [1, 2];

  const inpFile = join(root, "inputs", `day${d}.txt`);
  const realInput = existsSync(inpFile) ? readFileSync(inpFile, "utf8") : "";

  console.log(`${c.gold}★${c.reset} ${c.bold}Day ${d}${c.reset}`);

  for (const part of parts) {
    const fn = mod[`part${part}`] as ((input: string) => unknown) | undefined;
    console.log(`  ${c.pine}part ${part}${c.reset}`);
    if (typeof fn !== "function") {
      console.log(`    ${c.dim}not implemented${c.reset}`);
      continue;
    }
    let i = 0;
    for (const ex of examples) {
      i += 1;
      const expected = ex[`part${part}` as keyof Example];
      if (expected === undefined) continue;
      const t0 = performance.now();
      let got: unknown;
      let err: unknown;
      try {
        got = await fn(ex.input.trimEnd());
      } catch (e) {
        err = e;
      }
      const ms = performance.now() - t0;
      if (err !== undefined) {
        console.log(`    example ${i}  ${c.red}✗ threw${c.reset} ${c.dim}${err instanceof Error ? err.message : String(err)}${c.reset}`);
        continue;
      }
      const ok = String(got) === String(expected);
      const mark = ok ? `${c.green}✓${c.reset}` : `${c.red}✗${c.reset}`;
      const detail = ok ? `${c.bold}${String(got)}${c.reset}` : `got ${c.red}${String(got)}${c.reset}, expected ${c.green}${String(expected)}${c.reset}`;
      console.log(`    example ${i}  ${mark}  ${detail}  ${c.dim}${ms.toFixed(1)} ms${c.reset}`);
    }
    if (realInput.trim().length > 0) {
      const t0 = performance.now();
      try {
        const answer = await fn(realInput.trimEnd());
        const ms = performance.now() - t0;
        console.log(`    real       ${c.gold}→${c.reset} ${c.bold}${String(answer)}${c.reset}  ${c.dim}${ms.toFixed(1)} ms${c.reset}`);
      } catch (e) {
        console.log(`    real       ${c.red}✗ threw${c.reset} ${c.dim}${e instanceof Error ? e.message : String(e)}${c.reset}`);
      }
    } else {
      console.log(`    real       ${c.dim}inputs/day${d}.txt is empty${c.reset}`);
    }
  }
}

if (cmd === "new" && dayArg) {
  cmdNew(dayArg);
} else if (cmd === "solve" && dayArg) {
  await cmdSolve(dayArg, partArg);
} else {
  console.log(`usage:
  bun run new <day>        scaffold solutions/dayNN.ts + inputs/dayNN.txt
  bun run solve <day> [p]  run examples and real input`);
  process.exit(1);
}
