// The effects layer: smoke puffs that mask you, and the brass lure with its clink rings.

import { COLORS } from '../hud/layout.js';

export function drawEffects(ctx, visit, ox, oy, time) {
  ctx.save();
  ctx.translate(ox, oy);
  for (const puff of visit.smoke) {
    const age = 5 - puff.life;
    const r = 18 + age * 9;
    const g = ctx.createRadialGradient(puff.x, puff.y, 2, puff.x, puff.y, r);
    g.addColorStop(0, `rgba(190,198,205,${0.30 * Math.min(1, puff.life / 2)})`);
    g.addColorStop(1, 'rgba(190,198,205,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(puff.x, puff.y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  if (visit.lure) {
    const l = visit.lure;
    ctx.beginPath();
    ctx.arc(l.x, l.y, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#d8b25a';
    ctx.fill();
    ctx.strokeStyle = '#5c4520';
    ctx.lineWidth = 1;
    ctx.stroke();
    const ringAge = l.age % 1.2;
    ctx.beginPath();
    ctx.arc(l.x, l.y, 6 + ringAge * 22, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(216,178,90,${0.5 * (1 - ringAge / 1.2)})`;
    ctx.stroke();
  }
  ctx.restore();
}
