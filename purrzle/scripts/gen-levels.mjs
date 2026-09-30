// Pre-generates the campaign into src/levels.json so levels load instantly on
// device and never change between app updates. Run: node scripts/gen-levels.mjs
import { generate } from '../src/engine.js';
import { writeFileSync } from 'node:fs';
import { sizeFor, MAX_LEVEL } from '../src/progression.js';

const levels = [];
for (let l = 1; l <= MAX_LEVEL; l++) {
  const n = sizeFor(l);
  const p = generate(n, l * 104729 + 17);
  levels.push(p.zones.map((z) => z.toString(36)).join(''));
}
writeFileSync(new URL('../src/levels.json', import.meta.url), JSON.stringify(levels));
console.log(`wrote ${levels.length} levels`);
