// The footer: the four priced tools you can buy mid-visit, the full control list, and one
// sentence about the tool you have active right now.

import { LAYOUT, COLORS, MONO } from './layout.js';
import { panel, text, roundRect } from './widgets.js';
import { TOOL_PRICES, TOOL_NAMES } from '../levels/visit.js';

export const TOOLS = [
  ['lure', '1', 'click: throw it where guards look'],
  ['smoke', '2', 'drops a puff that masks you'],
  ['pick', '3', 'takes the next lamp at range'],
  ['mask', '4', '8 seconds unseen by the roster'],
];

export function drawFooter(ctx, visit) {
  const f = LAYOUT.footer;
  panel(ctx, f.x, f.y, f.w, f.h);

  // tools, four cards across the left 640 units
  text(ctx, 'TOOLS', f.x + 14, f.y + 14, 9, COLORS.muted, '700');
  text(ctx, `purse $${visit.purse}`, f.x + 60, f.y + 14, 9, COLORS.lamp, '700', 'left', MONO);
  TOOLS.forEach(([tool, key, label], i) => {
    const bx = f.x + 14 + i * 156;
    const by = f.y + 24;
    const active = visit.activeTool === tool;
    roundRect(ctx, bx, by, 148, 38, 5);
    ctx.fillStyle = active ? 'rgba(242,179,61,0.12)' : 'rgba(255,255,255,0.02)';
    ctx.fill();
    ctx.strokeStyle = active ? COLORS.amber : COLORS.border;
    ctx.lineWidth = 1;
    ctx.stroke();
    text(ctx, `${key}  ${tool.toUpperCase()}`, bx + 8, by + 11, 10, active ? COLORS.amber : COLORS.ink, '800');
    text(ctx, `-$${TOOL_PRICES[tool]}`, bx + 140, by + 11, 10, COLORS.lamp, '800', 'right', MONO);
    text(ctx, label, bx + 8, by + 26, 8, COLORS.muted);
  });

  // controls
  text(ctx, 'CONTROLS', f.x + 14, f.y + 78, 9, COLORS.muted, '700');
  const controls = [
    ['WASD / arrows', 'move'],
    ['Shift', 'sneak, quiet feet'],
    ['E', 'hold: bank, or pick a lamp'],
    ['mouse', 'aim; click tosses the lure'],
    ['1 2 3 4', 'lure / smoke / pick / mask'],
    ['P / Esc', 'pause'],
    ['R', 'restart the round'],
  ];
  controls.forEach(([key, what], i) => {
    const cx = f.x + 14 + (i % 4) * 168;
    const cy = f.y + 94 + Math.floor(i / 4) * 15;
    text(ctx, key, cx, cy, 9, COLORS.ink, '700');
    const kw = ctx.measureText(key).width;
    text(ctx, what, cx + kw + 6, cy, 9, COLORS.muted);
  });

  // the active tool, said plainly, and how a visit ends
  const active = TOOLS.find(([tool]) => tool === visit.activeTool);
  const ax = f.x + 700;
  text(ctx, `ACTIVE TOOL: ${TOOL_NAMES[visit.activeTool].toUpperCase()}`, ax, f.y + 14, 10, COLORS.amber, '800');
  text(ctx, active ? active[2] : '', ax, f.y + 30, 10, COLORS.ink);
  text(ctx, 'Walk onto a signal lamp and press E to carry it; press E in the open to bank your', ax, f.y + 52, 9, COLORS.muted);
  text(ctx, 'carry. Every lamp carried raises the multiplier on what you bank. Reach the', ax, f.y + 66, 9, COLORS.muted);
  text(ctx, 'Siding Gate to finish the round; the par time and the alarm decide your pay.', ax, f.y + 80, 9, COLORS.muted);
  text(ctx, `Each catch raises the alarm and seals the gate; ${visit.catchesToHold} catches ends the visit.`, ax, f.y + 100, 9, visit.catches >= visit.catchesToHold - 1 ? COLORS.red : COLORS.faint);
}
