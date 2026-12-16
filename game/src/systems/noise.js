// How far a sound reaches, and how much a wall muffles it: a footfall on gravel is heard
// across the yard, a sneak is barely heard, and every wall between you and a guard cuts it.

import { NOISE } from '../config.js';

/** The radius a noise of `level` is heard in, before walls. */
export function hearingRadius(level) {
  return NOISE.hearRange + level * 1.6;
}

/**
 * The level of a noise as heard from x,y: the source level, less 12 for each wall or cover
 * rectangle the line between passes through, never below 0.
 */
export function heardLevel(world, noise, x, y) {
  if (!noise) return 0;
  let walls = 0;
  for (const wall of [...world.walls, ...world.cover]) {
    if (!world.clear(noise.x, noise.y, x, y) && segmentCrossesRect(noise.x, noise.y, x, y, wall)) walls += 1;
  }
  return Math.max(0, noise.level - walls * 12);
}

/** True when the line a-b passes through rectangle r (a coarse slab test). */
export function segmentCrossesRect(ax, ay, bx, by, r) {
  let t0 = 0;
  let t1 = 1;
  const dx = bx - ax;
  const dy = by - ay;
  const checks = [
    [-dx, ax - r.x],
    [dx, r.x + r.w - ax],
    [-dy, ay - r.y],
    [dy, r.y + r.h - ay],
  ];
  for (const [p, q] of checks) {
    if (Math.abs(p) < 1e-9) {
      if (q < 0) return false;
      continue;
    }
    const t = q / p;
    if (p < 0) t0 = Math.max(t0, t);
    else t1 = Math.min(t1, t);
    if (t0 > t1) return false;
  }
  return true;
}
