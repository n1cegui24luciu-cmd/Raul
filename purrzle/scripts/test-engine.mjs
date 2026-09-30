// Verifies every shipped level and a range of daily puzzles:
// unique solution, solvable by pure deduction, fast to generate.
import { generate, solve, difficulty } from '../src/engine.js';
import { sizeFor, MAX_LEVEL } from '../src/progression.js';
import { readFileSync } from 'node:fs';

const levels = JSON.parse(readFileSync(new URL('../src/levels.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (label, n, zones) => {
  const good = zones.length === n * n && new Set(zones).size === n && solve(n, zones, 3).count === 1 && difficulty(n, zones).solved;
  if (!good) { fails++; console.error('FAIL', label); }
};
if (levels.length !== MAX_LEVEL) { fails++; console.error('levels.json out of date — run node scripts/gen-levels.mjs'); }
levels.forEach((s, i) => ok(`level ${i + 1}`, sizeFor(i + 1), [...s].map((c) => parseInt(c, 36))));
let worst = 0;
for (let d = 0; d < 120; d++) {
  const t = performance.now();
  const p = generate(8, 20260101 + d * 31);
  worst = Math.max(worst, performance.now() - t);
  ok(`daily ${d}`, 8, p.zones);
}
console.log(`levels: ${levels.length}, dailies: 120, failures: ${fails}, slowest daily: ${worst.toFixed(1)} ms`);
process.exit(fails ? 1 : 0);
