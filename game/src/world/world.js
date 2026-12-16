// The static world one visit is played in: its walls, cover, lamps and exit, with the queries
// the actors ask of it (can I stand here, can I see there, how far does my ray go, where is the
// light, what is this place called).

import { rectSegments, raySegment, pointInRect, distance } from '../geometry.js';
import { YARD_WALLS, YARD_COVER, YARD_ZONES, YARD_EXIT, YARD_START, YARD_LAMPS, zoneAt } from './yard.js';

export class World {
  constructor() {
    this.walls = YARD_WALLS;
    this.cover = YARD_COVER;
    this.zones = YARD_ZONES;
    this.lamps = YARD_LAMPS;
    this.exit = YARD_EXIT;
    this.start = YARD_START;
    this.segments = [];
    for (const wall of this.walls) this.segments.push(...rectSegments(wall));
    for (const cover of this.cover) this.segments.push(...rectSegments(cover));
  }

  /** True when a disc of `radius` at x,y overlaps no wall (cover is walk-around). */
  free(x, y, radius) {
    for (const wall of this.walls) {
      const nx = Math.max(wall.x, Math.min(x, wall.x + wall.w));
      const ny = Math.max(wall.y, Math.min(y, wall.y + wall.h));
      if ((nx - x) * (nx - x) + (ny - y) * (ny - y) < radius * radius) return false;
    }
    return true;
  }

  /** How far a ray from ox,oy along the unit direction dx,dy runs before a wall or cover, at most max. */
  ray(ox, oy, dx, dy, max) {
    let best = max;
    for (const [x1, y1, x2, y2] of this.segments) {
      const t = raySegment(ox, oy, dx, dy, x1, y1, x2, y2);
      if (t < best) best = t;
    }
    return best;
  }

  /** True when the straight line from a to b meets no wall or cover. */
  clear(ax, ay, bx, by) {
    const len = distance(ax, ay, bx, by);
    if (len < 1e-6) return true;
    return this.ray(ax, ay, (bx - ax) / len, (by - ay) / len, len) >= len - 0.01;
  }

  /** Light at a point: 1 in a lamp's pool, falling to 0 at its edge. */
  lightAt(x, y) {
    let best = 0;
    for (const lamp of this.lamps) {
      const d = distance(x, y, lamp.x, lamp.y);
      if (d < lamp.radius) best = Math.max(best, 1 - d / lamp.radius);
    }
    return best;
  }

  /** 'bright', 'dim' or 'dark', the words the HUD uses for the light where you stand. */
  lightWord(x, y) {
    const l = this.lightAt(x, y);
    return l > 0.55 ? 'bright' : l > 0.2 ? 'dim' : 'dark';
  }

  zoneAt(x, y) {
    return zoneAt(x, y);
  }

  /** True when x,y is inside the exit gate. */
  atExit(x, y) {
    return pointInRect(x, y, this.exit);
  }
}
