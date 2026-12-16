// Vision cones: each guard's wedge is cut by walls and cover, ray by ray, so a cone stops at
// the first solid thing exactly as its sight does. The wedge is filled faintly and edged.

import { GUARD } from '../config.js';
import { COLORS } from '../hud/layout.js';

const RAYS = 22;

export function drawCones(ctx, visit, ox, oy, alertness) {
  ctx.save();
  ctx.translate(ox, oy);
  for (const guard of visit.guards) {
    if (guard.stun > 0) continue;
    const hot = guard.suspicion >= 70;
    const warm = guard.suspicion >= 35;
    const color = hot ? COLORS.coneAlert : warm ? 'rgba(235,170,80,0.20)' : COLORS.cone;
    ctx.beginPath();
    ctx.moveTo(guard.x, guard.y);
    for (let i = 0; i <= RAYS; i += 1) {
      const a = guard.facing - GUARD.coneHalf + (i / RAYS) * GUARD.coneHalf * 2;
      const dx = Math.cos(a);
      const dy = Math.sin(a);
      const d = visit.world.ray(guard.x, guard.y, dx, dy, GUARD.range);
      ctx.lineTo(guard.x + dx * d, guard.y + dy * d);
    }
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = hot ? 'rgba(240,100,70,0.65)' : warm ? 'rgba(235,170,80,0.5)' : 'rgba(230,190,90,0.35)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.restore();
}
