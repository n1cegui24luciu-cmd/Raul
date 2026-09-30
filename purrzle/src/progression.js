export const LEVELS_PER_WORLD = 30;
export const WORLDS = 10;
export const MAX_LEVEL = LEVELS_PER_WORLD * WORLDS;

// Board size per campaign level: short tutorial, then a slow difficulty ramp.
export function sizeFor(level) {
  if (level <= 2) return 4;
  if (level <= 12) return 5;
  if (level <= 40) return 6;
  if (level <= 90) return 7;
  if (level <= 160) return 8;
  if (level <= 240) return 9;
  return level % 3 === 0 ? 10 : 9;
}
