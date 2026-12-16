// The stealable signal lamps: a small post with a glass head that glows amber, bobbing a
// little, and a price tag naming what it adds to your carried pile.

import { COLORS } from '../hud/layout.js';

export function drawLamps(ctx, visit, ox, oy, time) {
  ctx.save();
  ctx.translate(ox, oy);
  visit.lamps.forEach((lamp, i) => {
    if (lamp.taken) return;
    const bob = Math.sin(time * 2 + i) * 1.5;
    const x = lamp.x;
    const y = lamp.y + bob;
    const g = ctx.createRadialGradient(x, y, 2, x, y, 22);
    g.addColorStop(0, 'rgba(255,210,122,0.4)');
    g.addColorStop(1, 'rgba(255,210,122,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a3f45';
    ctx.fillRect(x - 1.5, y + 4, 3, 10);
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.lamp;
    ctx.fill();
    ctx.strokeStyle = '#6b4b16';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.font = '700 8px Consolas, monospace';
    ctx.fillStyle = 'rgba(255,210,122,0.9)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText('$60', x, y - 8);
  });
  ctx.restore();
}
