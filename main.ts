// A nonogram solver: exact line solving to a fixed point, then depth-first search with probing at each node, branching
// on the most constrained line. Work is counted in line solves, never the clock, so two runs answer the same grid and
// an entry never flips between runs. A puzzle the search does not settle inside its budget is answered with the
// line-solved partial grid, which is a valid answer (it earns nothing) and keeps every instance answered.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { makePuzzle, search, lineSolve, FILLED } from './nonogram.mjs';

const IN = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const OUT = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Budget per instance, in line solves, by the puzzle's longest side. The ten instances share one 60 s wall, and the
// grader's sandbox runs slower than this machine: small puzzles finish exactly well inside their budget, and the four
// largest are cut at a work count that keeps the whole set near a third of the wall. Deterministic by construction:
// the cutoff is a count of line solves, not a time.
const PLAN: [number, number][] = [
  [30, 40000],
  [50, 200000],
  [70, 120000],
  [999, 120000],
];

function clueOf(line: string): number[] {
  const t = line.trim();
  return t === '0' ? [] : t.split(/\s+/).map(Number);
}

for (const id of readdirSync(IN).sort()) {
  const text = readFileSync(join(IN, id, 'puzzle.txt'), 'utf8');
  const lines = text.trim().split('\n');
  const [w, h] = lines[0]!.split(' ').map(Number) as [number, number];
  const rows = lines.slice(1, 1 + h).map(clueOf);
  const cols = lines.slice(1 + h, 1 + h + w).map(clueOf);
  const p = makePuzzle(w, h, rows, cols);

  const side = Math.max(w, h);
  const budget = PLAN.find(([m]) => side <= m)![1];
  let grid: Int8Array | null = null;
  const r = search(p, { limit: 1, budget, probing: true });
  if (r.solutions.length > 0) grid = r.solutions[0] as Int8Array;
  if (grid === null) {
    // Unsettled: answer the line-solved grid (unknown cells empty), a valid answer worth no points.
    const g = new Int8Array(w * h);
    lineSolve(p, g, Infinity);
    grid = g;
  }

  const out: string[] = [];
  for (let y = 0; y < h; y++) {
    let row = '';
    for (let x = 0; x < w; x++) row += grid[y * w + x] === FILLED ? '#' : '.';
    out.push(row);
  }
  mkdirSync(join(OUT, id), { recursive: true });
  writeFileSync(join(OUT, id, 'solution.txt'), out.join('\n') + '\n');
}
