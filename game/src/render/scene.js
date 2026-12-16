// Draws the playfield in layers, back to front: floor and walls, cones, routes and guards,
// lamps, effects, and you on top. The field is the logical 800x520 yard scaled into its slot.

import { LAYOUT } from '../hud/layout.js';
import { VIEW } from '../config.js';
import { drawField } from './field.js';
import { drawCones } from './cones.js';
import { drawGuards } from './guards.js';
import { drawLamps } from './lamps.js';
import { drawEffects } from './smoke.js';
import { drawPlayer } from './player.js';

export function drawScene(ctx, visit, aim, time) {
  const f = LAYOUT.field;
  const scale = Math.min(f.w / VIEW.width, f.h / VIEW.height);
  const ox = f.x + (f.w - VIEW.width * scale) / 2;
  const oy = f.y + (f.h - VIEW.height * scale) / 2;
  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.rect(0, 0, VIEW.width, VIEW.height);
  ctx.clip();

  drawField(ctx, visit, 0, 0);
  drawCones(ctx, visit, 0, 0);
  drawGuards(ctx, visit, 0, 0, true);
  drawLamps(ctx, visit, 0, 0, time);
  drawEffects(ctx, visit, 0, 0, time);
  const localAim = aim ? { x: (aim.x - ox) / scale, y: (aim.y - oy) / scale } : null;
  drawPlayer(ctx, visit, 0, 0, localAim);
  ctx.restore();
  return { ox, oy, scale };
}
