// Puzzle engine: seeded RNG, generator (unique solution) and solver.
// Rules: N×N grid split into N colored zones. Place N cats so that every
// row, column and zone has exactly one cat and no two cats touch (even diagonally).

export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(a, r) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Random permutation where consecutive rows' columns differ by more than 1.
function randomPlacement(n, r) {
  const cols = [];
  const used = new Array(n).fill(false);
  const order = () => shuffle([...Array(n).keys()], r);
  const go = (row) => {
    if (row === n) return true;
    for (const c of order()) {
      if (used[c]) continue;
      if (row > 0 && Math.abs(cols[row - 1] - c) <= 1) continue;
      used[c] = true; cols[row] = c;
      if (go(row + 1)) return true;
      used[c] = false;
    }
    return false;
  };
  go(0);
  return cols;
}

// Grow zones from each cat with randomized flood fill.
function growZones(n, cols, r) {
  const zones = new Array(n * n).fill(-1);
  const frontier = [];
  cols.forEach((c, row) => { zones[row * n + c] = row; frontier.push(row * n + c); });
  // Weighted growth: some zones get greedy, giving varied shapes.
  // Bigger boards need more uneven zones, otherwise unique puzzles are rare.
  const spread = n >= 9 ? 1.4 : 1.0;
  const weight = Array.from({ length: n }, () => 1.7 - spread - 0.15 + r() * spread);
  let open = n * n - n;
  while (open > 0) {
    // pick a random filled cell weighted by zone appetite
    const idx = frontier[Math.floor(r() * frontier.length)];
    const z = zones[idx];
    if (r() > weight[z] / 1.7) continue;
    const x = idx % n, y = (idx / n) | 0;
    const nb = shuffle([[1, 0], [-1, 0], [0, 1], [0, -1]], r);
    let grown = false;
    for (const [dx, dy] of nb) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= n || ny >= n) continue;
      const j = ny * n + nx;
      if (zones[j] === -1) { zones[j] = z; frontier.push(j); open--; grown = true; break; }
    }
    if (!grown && r() < 0.3) {
      // prune cells without free neighbours to keep the loop fast
      const k = frontier.indexOf(idx);
      const hasFree = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => {
        const nx = x + dx, ny = y + dy;
        return nx >= 0 && ny >= 0 && nx < n && ny < n && zones[ny * n + nx] === -1;
      });
      if (!hasFree) frontier.splice(k, 1);
    }
  }
  return zones;
}

// Count solutions (stops at `limit`). Returns {count, solution}.
export function solve(n, zones, limit = 2) {
  const colUsed = new Array(n).fill(false);
  const zoneUsed = new Array(n).fill(false);
  const cols = new Array(n);
  let count = 0, first = null;
  // Row order: rows with fewest zones first improves pruning.
  const go = (row) => {
    if (count >= limit) return;
    if (row === n) { count++; if (!first) first = cols.slice(); return; }
    for (let c = 0; c < n; c++) {
      if (colUsed[c]) continue;
      if (row > 0 && Math.abs(cols[row - 1] - c) <= 1) continue;
      const z = zones[row * n + c];
      if (zoneUsed[z]) continue;
      colUsed[c] = zoneUsed[z] = true; cols[row] = c;
      go(row + 1);
      colUsed[c] = zoneUsed[z] = false;
    }
  };
  go(0);
  return { count, solution: first };
}

// Rough difficulty: how much a simple human-style propagation solves alone.
export function difficulty(n, zones) {
  // cand[i] = cell still possible
  const cand = new Array(n * n).fill(true);
  const placed = new Array(n * n).fill(false);
  const groups = [];
  for (let i = 0; i < n; i++) {
    groups.push([...Array(n).keys()].map((c) => i * n + c));
    groups.push([...Array(n).keys()].map((r) => r * n + i));
  }
  for (let z = 0; z < n; z++) groups.push(zones.map((v, i) => (v === z ? i : -1)).filter((i) => i >= 0));
  const place = (i) => {
    placed[i] = true;
    const x = i % n, y = (i / n) | 0;
    for (let j = 0; j < n * n; j++) {
      if (j === i) continue;
      const jx = j % n, jy = (j / n) | 0;
      if (jx === x || jy === y || zones[j] === zones[i] || (Math.abs(jx - x) <= 1 && Math.abs(jy - y) <= 1)) cand[j] = false;
    }
  };
  let steps = 0, progress = true;
  while (progress) {
    progress = false;
    for (const g of groups) {
      if (g.some((i) => placed[i])) continue;
      const left = g.filter((i) => cand[i]);
      if (left.length === 1) { place(left[0]); progress = true; steps++; }
    }
    if (!progress) {
      // eliminate cells whose placement would empty another group
      for (let i = 0; i < n * n && !progress; i++) {
        if (!cand[i] || placed[i]) continue;
        const x = i % n, y = (i / n) | 0;
        const kills = (j) => { const jx = j % n, jy = (j / n) | 0; return j === i || jx === x || jy === y || zones[j] === zones[i] || (Math.abs(jx - x) <= 1 && Math.abs(jy - y) <= 1); };
        for (const g of groups) {
          if (g.some((j) => placed[j]) || g.includes(i)) continue;
          if (g.filter((j) => cand[j]).every(kills)) { cand[i] = false; progress = true; steps += 2; break; }
        }
      }
    }
  }
  const solved = placed.filter(Boolean).length === n;
  return { solved, steps };
}

export function generate(n, seed) {
  const r = rng(seed);
  for (let attempt = 0; attempt < 4000; attempt++) {
    const cols = randomPlacement(n, r);
    const zones = growZones(n, cols, r);
    const { count } = solve(n, zones, 2);
    // Keep only puzzles solvable by pure deduction: no guessing needed.
    if (count === 1 && difficulty(n, zones).solved) return { n, zones, solution: cols, seed };
  }
  return generate(n, seed + 1);
}
