// Badges that float over the playfield: the CLATTER badge while your feet are loud, the NEAR
// MISS plus the named safe state when a guard loses you, and the exit-sealed warning.

import { LAYOUT, COLORS, MONO } from './layout.js';
import { badge, text } from './widgets.js';

export function drawBadges(ctx, visit) {
  const f = LAYOUT.field;
  let x = f.x + 10;
  const y = f.y + 12;

  if (visit.clatter > 0.08) {
    const w = badge(ctx, 'CLATTER', x, y, COLORS.red, 9);
    x += w + 6;
    text(ctx, visit.player.sneaking ? 'soft steps' : 'boots on gravel', x, y, 9, COLORS.muted);
    x += 78;
  }

  if (visit.safeStateTimer > 0) {
    const w = badge(ctx, 'NEAR MISS', x, y, COLORS.amber, 9);
    x += w + 6;
    text(ctx, `safe state: ${visit.safeState}`, x, y, 9, COLORS.green, '700');
    x += 190;
  }

  if (visit.exitSealed > 0) {
    const w = badge(ctx, 'EXIT SEALED', x, y, COLORS.red, 9);
    x += w + 6;
    text(ctx, `${Math.ceil(visit.exitSealed)}s`, x, y, 9, COLORS.red, '700', 'left', MONO);
    x += 30;
  }

  if (visit.maskTimer > 0 || visit.smoke.length > 0) {
    const label = visit.maskTimer > 0 ? `MASKED ${Math.ceil(visit.maskTimer)}s` : `SMOKE ${Math.ceil(Math.max(...visit.smoke.map((s) => s.life)))}s`;
    badge(ctx, label, x, y, COLORS.blue, 9);
  }
}
