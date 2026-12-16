// Two overlays drawn over a visit: the pause card, and the card that ends a visit (escaped or
// held), with what you took and the keys that move on.

import { LAYOUT, COLORS, MONO } from '../hud/layout.js';
import { panel, text, clock } from '../hud/widgets.js';
import { VISIT_STATE } from '../levels/visit.js';

export function drawPause(ctx, visit) {
  const w = LAYOUT.width;
  ctx.fillStyle = 'rgba(5,7,10,0.72)';
  ctx.fillRect(0, 0, w, LAYOUT.height);
  const cw = 420;
  const cx = w / 2 - cw / 2;
  panel(ctx, cx, 250, cw, 200, true);
  text(ctx, 'PAUSED', w / 2, 286, 26, COLORS.amber, '800', 'center');
  text(ctx, `Round ${visit.roundIndex + 1}: ${visit.round.name}`, w / 2, 318, 12, COLORS.ink, '600', 'center');
  text(ctx, `time ${clock(visit.time)} · purse $${visit.purse} · ${visit.carried} lamps carried`, w / 2, 342, 10, COLORS.muted, '400', 'center', MONO);
  text(ctx, 'P / Esc  resume', w / 2, 388, 13, COLORS.ink, '700', 'center', MONO);
  text(ctx, 'R  restart       Q  quit to title', w / 2, 412, 13, COLORS.muted, '700', 'center', MONO);
}

export function drawEnd(ctx, visit, roundIndex) {
  const w = LAYOUT.width;
  const escaped = visit.state === VISIT_STATE.ESCAPED;
  ctx.fillStyle = 'rgba(5,7,10,0.78)';
  ctx.fillRect(0, 0, w, LAYOUT.height);
  const cw = 520;
  const cx = w / 2 - cw / 2;
  panel(ctx, cx, 222, cw, 252, true);
  text(ctx, escaped ? 'ESCAPED' : 'HELD BY THE ROSTER', w / 2, 262, 30, escaped ? COLORS.green : COLORS.red, '800', 'center');
  text(ctx, `Round ${roundIndex + 1}: ${visit.round.name}`, w / 2, 296, 12, COLORS.ink, '600', 'center');
  const rows = [
    ['time', clock(visit.time), visit.time <= visit.round.par ? COLORS.green : COLORS.amber],
    ['purse', `$${visit.purse}`, COLORS.lamp],
    ['lamps taken', `${visit.carried}`, COLORS.lamp],
    ['near misses', `${visit.nearMisses}`, COLORS.amber],
    ['catches', `${visit.catches}`, visit.catches > 0 ? COLORS.red : COLORS.muted],
  ];
  rows.forEach(([k, v, c], i) => {
    text(ctx, k, cx + 150, 330 + i * 20, 11, COLORS.muted);
    text(ctx, v, cx + 370, 330 + i * 20, 11, c, '700', 'right', MONO);
  });
  text(ctx, 'R  replay this round      ENTER  next round      Q  title', w / 2, 454, 11, COLORS.ink, '700', 'center', MONO);
}
