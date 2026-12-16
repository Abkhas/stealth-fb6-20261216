// A few drawing helpers: rounded panels, text at a size and weight, bars and small badges,
// so every HUD module draws in the same hand.

import { COLORS, FONT, MONO } from './layout.js';

export function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function panel(ctx, x, y, w, h, raised = false) {
  roundRect(ctx, x, y, w, h, 6);
  ctx.fillStyle = raised ? COLORS.panelRaised : COLORS.panel;
  ctx.fill();
  ctx.strokeStyle = COLORS.border;
  ctx.lineWidth = 1;
  ctx.stroke();
}

export function text(ctx, str, x, y, size = 12, color = COLORS.ink, weight = '400', align = 'left', font = FONT) {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export function bar(ctx, x, y, w, h, value, color, back = '#1d232a') {
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = back;
  ctx.fill();
  if (value > 0) {
    roundRect(ctx, x, y, Math.max(2, w * Math.min(1, value)), h, h / 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
}

export function badge(ctx, label, x, y, color, size = 10) {
  ctx.font = `700 ${size}px ${MONO}`;
  const w = ctx.measureText(label).width + 10;
  roundRect(ctx, x, y - size / 2 - 3, w, size + 6, 3);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.fillStyle = '#0b0d10';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + 5, y + 0.5);
  return w;
}

export function dot(ctx, x, y, r, color) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

export function clock(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function dollars(n) {
  return `$${Math.round(n)}`;
}
