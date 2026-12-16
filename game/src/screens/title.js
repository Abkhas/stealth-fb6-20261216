// The title: the yard's name, the campaign's seven rounds with their par and your best, the
// controls, and the counts. Enter or a click starts the first open round.

import { LAYOUT, COLORS, MONO, FONT } from '../hud/layout.js';
import { panel, text, roundRect, clock, badge } from '../hud/widgets.js';
import { ROUNDS } from '../levels/rounds.js';
import { GUARD_DEFS } from '../actors/roster.js';

export function drawTitle(ctx, campaign, time) {
  const w = LAYOUT.width;
  ctx.fillStyle = '#070a0e';
  ctx.fillRect(0, 0, w, LAYOUT.height);

  // a faint yard behind the title
  ctx.strokeStyle = 'rgba(242,179,61,0.05)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 14; i += 1) {
    ctx.beginPath();
    ctx.moveTo(0, 90 + i * 46);
    ctx.lineTo(w, 90 + i * 46);
    ctx.stroke();
  }
  for (let i = 0; i < 26; i += 1) {
    ctx.beginPath();
    ctx.moveTo(40 + i * 48, 60);
    ctx.lineTo(40 + i * 48, LAYOUT.height - 20);
    ctx.stroke();
  }
  for (const [x, y] of [[180, 140], [1120, 120], [980, 620], [300, 640]]) {
    const g = ctx.createRadialGradient(x, y, 4, x, y, 120);
    g.addColorStop(0, 'rgba(255,206,120,0.10)');
    g.addColorStop(1, 'rgba(255,206,120,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, 120, 0, Math.PI * 2);
    ctx.fill();
  }

  text(ctx, 'AMBER SIGNAL', w / 2, 96, 54, COLORS.amber, '800', 'center');
  text(ctx, 'a night in the railway signal yard', w / 2, 134, 15, COLORS.muted, '400', 'center');
  text(ctx, 'SLIP BETWEEN THE CONES. TAKE THE LAMPS. REACH THE SIDING GATE.', w / 2, 162, 11, COLORS.faint, '700', 'center', MONO);

  // the campaign card
  const cardW = 560;
  const cx = w / 2 - cardW / 2 - 150;
  panel(ctx, cx, 196, cardW, 340);
  text(ctx, 'CAMPAIGN', cx + 18, 218, 11, COLORS.ink, '800');
  text(ctx, `${campaign.unlocked} of ${ROUNDS.length} open · purse $${campaign.purse}`, cx + cardW - 18, 218, 10, COLORS.muted, '400', 'right');
  ROUNDS.forEach((round, i) => {
    const ry = 244 + i * 42;
    const open = i < campaign.unlocked;
    roundRect(ctx, cx + 14, ry - 8, cardW - 28, 34, 4);
    ctx.fillStyle = open ? (i === campaign.unlocked - 1 ? 'rgba(242,179,61,0.08)' : 'rgba(255,255,255,0.02)') : 'rgba(255,255,255,0.015)';
    ctx.fill();
    ctx.strokeStyle = open ? COLORS.border : '#1d2228';
    ctx.stroke();
    text(ctx, `${i + 1}`, cx + 30, ry + 6, 13, open ? COLORS.amber : COLORS.faint, '800', 'center', MONO);
    text(ctx, round.name, cx + 48, ry + 6, 12, open ? COLORS.ink : COLORS.faint, '700');
    text(ctx, round.brief, cx + 48, ry + 19, 9, open ? COLORS.muted : '#3d4249');
    text(ctx, `par ${clock(round.par)}`, cx + cardW - 128, ry + 6, 10, open ? COLORS.green : COLORS.faint, '700', 'right', MONO);
    text(ctx, `best $${campaign.best(i)}`, cx + cardW - 52, ry + 6, 10, open ? COLORS.lamp : COLORS.faint, '700', 'right', MONO);
    if (campaign.cleared(i)) text(ctx, '✓', cx + cardW - 124, ry + 19, 10, COLORS.green, '800', 'right');
  });
  const flash = 0.55 + 0.45 * Math.sin(time * 4);
  ctx.globalAlpha = flash;
  text(ctx, `ENTER  starts round ${Math.min(campaign.unlocked, ROUNDS.length)}`, w / 2 - 150, 560, 14, COLORS.amber, '800', 'center', MONO);
  ctx.globalAlpha = 1;

  // right column: controls and counts
  const rx = w / 2 + 230;
  panel(ctx, rx, 196, 280, 214);
  text(ctx, 'CONTROLS', rx + 16, 218, 11, COLORS.ink, '800');
  const controls = [
    ['WASD / arrows', 'move'],
    ['Shift', 'sneak, quiet feet'],
    ['E (hold)', 'bank or pick up'],
    ['1 2 3 4', 'lure / smoke / pick / mask'],
    ['mouse', 'aim'],
    ['click', 'toss the active lure'],
    ['P / Esc', 'pause'],
    ['R', 'restart the round'],
  ];
  controls.forEach(([key, what], i) => {
    text(ctx, key, rx + 16, 242 + i * 20, 10, COLORS.amber, '700', 'left', MONO);
    text(ctx, what, rx + 112, 242 + i * 20, 10, COLORS.muted);
  });

  panel(ctx, rx, 424, 280, 112);
  text(ctx, 'THE YARD TONIGHT', rx + 16, 446, 11, COLORS.ink, '800');
  text(ctx, `${GUARD_DEFS.length} named guards`, rx + 16, 470, 11, COLORS.guard, '700');
  text(ctx, `${ROUNDS.length} rounds, each with a par`, rx + 16, 488, 11, COLORS.green, '700');
  text(ctx, 'cones, masking, noise, loot, alarm', rx + 16, 506, 11, COLORS.blue, '700');
  text(ctx, 'near misses, masks, priced loot', rx + 16, 524, 10, COLORS.muted);

  text(ctx, 'Made for the make.fun best stealth game bounty.', w / 2, 660, 10, COLORS.faint, '400', 'center');
}
