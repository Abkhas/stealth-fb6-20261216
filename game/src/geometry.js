// Small geometry helpers shared by the world, the actors and the drawing code.

export const TAU = Math.PI * 2;

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function distance(ax, ay, bx, by) {
  return Math.hypot(bx - ax, by - ay);
}

/** An angle folded into (-PI, PI]. */
export function normAngle(a) {
  while (a <= -Math.PI) a += TAU;
  while (a > Math.PI) a -= TAU;
  return a;
}

export function angleBetween(from, to) {
  return normAngle(to - from);
}

export function angleTo(ax, ay, bx, by) {
  return Math.atan2(by - ay, bx - ax);
}

/** Turn `from` toward `to` by at most `maxStep` radians. */
export function turnToward(from, to, maxStep) {
  const delta = normAngle(to - from);
  return normAngle(from + clamp(delta, -maxStep, maxStep));
}

/** A deterministic random source (mulberry32) so staged screenshots repeat exactly. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The four edge segments [x1, y1, x2, y2] of a rectangle. */
export function rectSegments(r) {
  const x2 = r.x + r.w;
  const y2 = r.y + r.h;
  return [
    [r.x, r.y, x2, r.y],
    [x2, r.y, x2, y2],
    [x2, y2, r.x, y2],
    [r.x, y2, r.x, r.y],
  ];
}

/** Ray o + t*d (t >= 0) against segment a-b: the ray distance t, or Infinity. */
export function raySegment(ox, oy, dx, dy, x1, y1, x2, y2) {
  const sx = x2 - x1;
  const sy = y2 - y1;
  const den = dx * sy - dy * sx;
  if (Math.abs(den) < 1e-9) return Infinity;
  const t = ((x1 - ox) * sy - (y1 - oy) * sx) / den;
  const u = ((x1 - ox) * dy - (y1 - oy) * dx) / den;
  if (t < 0 || u < 0 || u > 1) return Infinity;
  return t;
}

export function pointInRect(px, py, r) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}
