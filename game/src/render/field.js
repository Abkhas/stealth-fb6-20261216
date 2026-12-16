// The playfield's floor: the yard's ballast, its zones named faintly, the walls and cover as
// solid blocks with a lit top edge, the lamp pools, the exit gate, and the fence rails.

import { COLORS, FONT, LAYOUT } from '../hud/layout.js';
import { roundRect } from '../hud/widgets.js';

export function drawField(ctx, visit, ox, oy) {
  const world = visit.world;
  const f = LAYOUT.field;
  ctx.save();
  ctx.translate(ox, oy);

  // floor
  ctx.fillStyle = COLORS.fieldFloor;
  ctx.fillRect(0, 0, f.w, f.h);
  ctx.strokeStyle = '#161b20';
  ctx.lineWidth = 1;
  for (let x = 0; x <= f.w; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, f.h);
    ctx.stroke();
  }
  for (let y = 0; y <= f.h; y += 40) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(f.w, y);
    ctx.stroke();
  }

  // rail lines running through the yard
  ctx.strokeStyle = '#2a2f33';
  ctx.lineWidth = 3;
  for (const y of [186, 372]) {
    ctx.beginPath();
    ctx.moveTo(14, y);
    ctx.lineTo(786, y);
    ctx.stroke();
    ctx.strokeStyle = '#22272b';
    ctx.lineWidth = 1;
    for (let x = 20; x < 786; x += 14) {
      ctx.beginPath();
      ctx.moveTo(x, y - 6);
      ctx.lineTo(x, y + 6);
      ctx.stroke();
    }
    ctx.strokeStyle = '#2a2f33';
    ctx.lineWidth = 3;
  }

  // named zones
  ctx.font = `600 9px ${FONT}`;
  ctx.fillStyle = 'rgba(154,146,127,0.30)';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  for (const zone of world.zones) {
    ctx.fillText(zone.name.toUpperCase(), zone.x + 6, zone.y + 5);
  }

  // lamp pools
  for (const lamp of world.lamps) {
    const g = ctx.createRadialGradient(lamp.x, lamp.y, 4, lamp.x, lamp.y, lamp.radius);
    g.addColorStop(0, 'rgba(255,206,120,0.13)');
    g.addColorStop(1, 'rgba(255,206,120,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(lamp.x, lamp.y, lamp.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(lamp.x, lamp.y, 3, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.lamp;
    ctx.fill();
  }

  // exit gate
  const ex = world.exit;
  roundRect(ctx, ex.x - 3, ex.y - 3, ex.w + 6, ex.h + 6, 5);
  ctx.strokeStyle = visit.exitSealed > 0 ? COLORS.red : COLORS.exit;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = visit.exitSealed > 0 ? 'rgba(224,85,63,0.18)' : 'rgba(127,209,138,0.16)';
  ctx.fill();
  ctx.font = `700 9px ${FONT}`;
  ctx.fillStyle = visit.exitSealed > 0 ? COLORS.red : COLORS.exit;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'bottom';
  ctx.fillText(visit.exitSealed > 0 ? `SEALED ${Math.ceil(visit.exitSealed)}s` : 'EXIT', ex.x + ex.w + 2, ex.y - 6);

  // cover first, then walls on top
  for (const c of world.cover) {
    ctx.fillStyle = COLORS.cover;
    ctx.fillRect(c.x, c.y, c.w, c.h);
    ctx.strokeStyle = '#4a545e';
    ctx.lineWidth = 1;
    ctx.strokeRect(c.x + 0.5, c.y + 0.5, c.w - 1, c.h - 1);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.moveTo(c.x, c.y + c.h - 4);
    ctx.lineTo(c.x + c.w, c.y + c.h - 4);
    ctx.stroke();
  }
  for (const wall of world.walls) {
    ctx.fillStyle = COLORS.wall;
    ctx.fillRect(wall.x, wall.y, wall.w, wall.h);
    ctx.fillStyle = COLORS.wallTop;
    ctx.fillRect(wall.x, wall.y, wall.w, 2);
    ctx.strokeStyle = '#151a1f';
    ctx.strokeRect(wall.x + 0.5, wall.y + 0.5, wall.w - 1, wall.h - 1);
  }
  ctx.restore();
}
