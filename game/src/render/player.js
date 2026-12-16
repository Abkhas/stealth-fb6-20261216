// You: a hooded walker in a teal coat, a soft shadow, a ring that dims when you sneak, the
// aim reticle toward the mouse, and the signal lamp glowing in your hand while you carry one.

import { COLORS } from '../hud/layout.js';
import { PLAYER } from '../config.js';

export function drawPlayer(ctx, visit, ox, oy, aim) {
  const p = visit.player;
  const x = p.x + ox;
  const y = p.y + oy;
  ctx.save();

  // aim line and reticle
  const ax = aim?.x ?? x + 40;
  const ay = aim?.y ?? y;
  const dist = Math.hypot(ax - x, ay - y);
  if (dist > 8) {
    const range = Math.min(PLAYER.aimRange, dist);
    const dx = (ax - x) / dist;
    const dy = (ay - y) / dist;
    const reach = visit.world.ray(p.x, p.y, dx, dy, range);
    ctx.setLineDash([3, 5]);
    ctx.strokeStyle = 'rgba(143,215,196,0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + dx * 14, y + dy * 14);
    ctx.lineTo(x + dx * reach, y + dy * reach);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(x + dx * reach, y + dy * reach, 5, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(143,215,196,0.7)';
    ctx.stroke();
  }

  // shadow
  ctx.beginPath();
  ctx.ellipse(x, y + 7, 9, 3.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fill();

  // the hood, a rounded teardrop pointing toward the aim
  const hx = dist > 4 ? (ax - x) / dist : 0;
  const hy = dist > 4 ? (ay - y) / dist : 1;
  const angle = Math.atan2(hy, hx);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(9, 0);
  ctx.quadraticCurveTo(3, 7, -5, 5);
  ctx.quadraticCurveTo(-8, 0, -5, -5);
  ctx.quadraticCurveTo(3, -7, 9, 0);
  ctx.closePath();
  ctx.fillStyle = COLORS.player;
  ctx.fill();
  ctx.strokeStyle = '#0f2420';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  // the shoulder line
  ctx.beginPath();
  ctx.moveTo(-2, -5);
  ctx.lineTo(-2, 5);
  ctx.strokeStyle = 'rgba(15,36,32,0.7)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.restore();

  // the soft ring: wide and dim while sneaking
  ctx.beginPath();
  ctx.arc(x, y, PLAYER.radius + 3, 0, Math.PI * 2);
  ctx.strokeStyle = p.sneaking ? 'rgba(143,215,196,0.22)' : 'rgba(143,215,196,0.5)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // the lamp in your hand
  if (p.carried) {
    const lx = x - 8;
    const ly = y + 6;
    const g = ctx.createRadialGradient(lx, ly, 1, lx, ly, 16);
    g.addColorStop(0, 'rgba(255,210,122,0.55)');
    g.addColorStop(1, 'rgba(255,210,122,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(lx, ly, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(lx, ly, 3.4, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.lamp;
    ctx.fill();
    ctx.strokeStyle = '#6b4b16';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  if (p.sneaking) {
    ctx.font = '700 8px Consolas, monospace';
    ctx.fillStyle = 'rgba(143,215,196,0.8)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText('SNEAK', x, y - 14);
  }
  ctx.restore();
}
