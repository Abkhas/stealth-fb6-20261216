// The guards themselves: a body with a cap and a facing tick, its patrol route as a dotted
// line with numbered waypoints, and, over the head, the suspicion percent and a speech bubble
// naming what it noticed.

import { COLORS } from '../hud/layout.js';
import { GUARD } from '../config.js';
import { dot } from '../hud/widgets.js';

export function drawGuards(ctx, visit, ox, oy, showRoutes) {
  ctx.save();
  ctx.translate(ox, oy);
  for (const guard of visit.guards) {
    if (showRoutes) drawRoute(ctx, guard);
  }
  for (const guard of visit.guards) drawGuard(ctx, guard);
  ctx.restore();
}

function drawRoute(ctx, guard) {
  const route = guard.route;
  ctx.setLineDash([2, 4]);
  ctx.strokeStyle = 'rgba(154,146,127,0.28)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(route[0].x, route[0].y);
  for (let i = 1; i < route.length; i += 1) ctx.lineTo(route[i].x, route[i].y);
  ctx.closePath();
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.font = '700 8px Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  route.forEach((way, i) => {
    ctx.fillStyle = i === guard.leg ? 'rgba(242,179,61,0.9)' : 'rgba(154,146,127,0.55)';
    ctx.beginPath();
    ctx.arc(way.x, way.y, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0b0d10';
    ctx.fillText(String(i + 1), way.x, way.y + 0.5);
  });
}

function drawGuard(ctx, guard) {
  const stunned = guard.stun > 0;
  // feet shadow
  ctx.beginPath();
  ctx.ellipse(guard.x, guard.y + 8, 10, 4, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fill();
  // body
  ctx.beginPath();
  ctx.arc(guard.x, guard.y, GUARD.radius, 0, Math.PI * 2);
  ctx.fillStyle = stunned ? '#5b6570' : guard.suspicion >= 70 ? '#e0714d' : COLORS.guard;
  ctx.fill();
  ctx.strokeStyle = '#10141a';
  ctx.lineWidth = 2;
  ctx.stroke();
  // cap brim, showing which way it faces
  ctx.beginPath();
  ctx.arc(guard.x, guard.y, GUARD.radius - 2, guard.facing - 0.7, guard.facing + 0.7);
  ctx.lineTo(guard.x + Math.cos(guard.facing) * (GUARD.radius + 6), guard.y + Math.sin(guard.facing) * (GUARD.radius + 6));
  ctx.closePath();
  ctx.fillStyle = '#2a3038';
  ctx.fill();
  dot(ctx, guard.x, guard.y, 3, '#f0e6d2');

  // percent over the head
  const pct = Math.round(guard.suspicion);
  ctx.font = '700 9px Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.fillStyle = pct >= 70 ? '#ff8a70' : pct >= 35 ? '#f2c46a' : 'rgba(233,226,207,0.75)';
  ctx.fillText(`${pct}%`, guard.x, guard.y - 14);

  // speech bubble for what drew its eye
  if (guard.cause && guard.suspicion >= 20 && guard.stun <= 0) {
    const label = guard.cause;
    ctx.font = '600 8px "Segoe UI", sans-serif';
    const w = ctx.measureText(label).width + 10;
    const bx = guard.x - w / 2;
    const by = guard.y - 38;
    ctx.fillStyle = 'rgba(20,24,30,0.92)';
    ctx.strokeStyle = pct >= 70 ? '#e0714d' : '#5d5138';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(bx, by, w, 14, 4) : ctx.rect(bx, by, w, 14);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(guard.x - 3, by + 14);
    ctx.lineTo(guard.x, by + 18);
    ctx.lineTo(guard.x + 3, by + 14);
    ctx.fill();
    ctx.fillStyle = '#e9e2cf';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, guard.x, by + 7.5);
  }
  if (stunned) {
    ctx.font = '700 8px Consolas, monospace';
    ctx.fillStyle = '#9aa7b4';
    ctx.textAlign = 'center';
    ctx.fillText('out', guard.x, guard.y - 16);
  }
}
