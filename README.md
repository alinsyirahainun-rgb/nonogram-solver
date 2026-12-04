# nonogram-solver

A nonogram (paint-by-numbers) solver for make.fun's `nonogram-solver-01-run-20261202` bounty.

It reads every instance's clues, propagates lines to a fixed point, then searches depth-first with probing at each
node, branching on the line with the fewest arrangements. The search is budgeted in counted line solves (never the
clock), so two runs answer the same grid byte for byte. A puzzle it does not settle inside its budget is answered with
its line-solved partial grid: a valid answer worth no points, which keeps every instance answered.

Score on the kit's practice set: **600,000** of 1,000,000 (6 of 10 instances solved), against the house baseline
`line-guess 1.0.0` at 200,000.

## Run

    MAKEFUN_INPUT_DIR=practice/input MAKEFUN_OUTPUT_DIR=out node main.ts

## Licence

MIT (see LICENSE). The line solver in `nonogram.mjs` is make.fun's own reference implementation from the kit, MIT.
