// The header band across the top: the game's name, the round and its level, and the live
// numbers: alarm percent with its bar, the timer, the loot you carry, your purse and the par.

import { LAYOUT, COLORS, MONO } from './layout.js';
import { panel, text, bar, badge, clock } from './widgets.js';
import { ROUNDS } from '../levels/rounds.js';

export function drawHeader(ctx, visit) {
  const h = LAYOUT.header;
  panel(ctx, h.x, h.y, h.w, h.h);
  text(ctx, 'AMBER SIGNAL', h.x + 14, h.y + 20, 16, COLORS.amber, '800');

  const round = visit.round;
  badge(ctx, `ROUND ${visit.roundIndex + 1}/${ROUNDS.length}`, h.x + 152, h.y + 20, COLORS.amber, 10);
  text(ctx, round.name.toUpperCase(), h.x + 232, h.y + 20, 12, COLORS.ink, '700');
  text(ctx, round.brief, h.x + 152, h.y + 33, 9, COLORS.muted);

  const ax = h.x + 560;
  text(ctx, 'ALARM', ax, h.y + 13, 9, COLORS.muted, '700');
  text(ctx, `${Math.round(visit.alarm)}%`, ax + 36, h.y + 13, 11, visit.alarm > 60 ? COLORS.red : COLORS.ink, '800', 'left', MONO);
  bar(ctx, ax, h.y + 24, 110, 7, visit.alarm / 100, visit.alarm > 60 ? COLORS.red : COLORS.amber);

  const tx = h.x + 690;
  text(ctx, 'TIME', tx, h.y + 13, 9, COLORS.muted, '700');
  text(ctx, clock(visit.time), tx, h.y + 28, 18, COLORS.ink, '800', 'left', MONO);

  const lx = h.x + 760;
  text(ctx, 'LOOT', lx, h.y + 13, 9, COLORS.muted, '700');
  text(ctx, `$${visit.carriedValue}`, lx, h.y + 28, 15, COLORS.lamp, '800', 'left', MONO);
  text(ctx, `x${visit.multiplier.toFixed(1)}`, lx + 56, h.y + 28, 11, COLORS.muted, '700', 'left', MONO);

  const px = h.x + 850;
  text(ctx, 'PURSE', px, h.y + 13, 9, COLORS.muted, '700');
  text(ctx, `$${visit.purse}`, px, h.y + 28, 15, COLORS.green, '800', 'left', MONO);

  const parX = h.x + 930;
  const over = visit.time > round.par;
  text(ctx, 'PAR', parX, h.y + 13, 9, COLORS.muted, '700');
  text(ctx, `${clock(round.par)}${over ? ' OVER' : ''}`, parX, h.y + 28, 13, over ? COLORS.red : COLORS.green, '800', 'left', MONO);

  text(ctx, `lamps ${visit.carried}/${visit.lamps.length} · masks ${visit.masks} · catches ${visit.catches}/${visit.catchesToHold}`, h.x + 1010, h.y + 21, 10, COLORS.muted);
  text(ctx, visit.exitSealed > 0 ? `EXIT SEALED ${Math.ceil(visit.exitSealed)}s` : 'EXIT OPEN', h.x + 1010, h.y + 33, 10, visit.exitSealed > 0 ? COLORS.red : COLORS.green, '700');
}
