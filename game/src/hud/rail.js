// The right rail: the big state and its cause, light and footfall meters, the loot count,
// the guard roster (name, state, percent), the legend, on-site masking timers, and the round
// checklist. It is the panel a glance answers everything from.

import { LAYOUT, COLORS, MONO } from './layout.js';
import { panel, text, bar, badge, roundRect, dot } from './widgets.js';
import { ROUNDS } from '../levels/rounds.js';
import { ROUND } from '../config.js';

export function drawRail(ctx, visit, campaign) {
  const r = LAYOUT.rail;
  panel(ctx, r.x, r.y, r.w, r.h);

  // big state and its cause
  const best = visit.bestGuardNow;
  const alarmHigh = visit.alarm > 66;
  const stateWord = visit.state === 'escaped' ? 'ESCAPED' : visit.state === 'caught' ? 'HELD' : alarmHigh ? 'ALARM RISING' : best && best.suspicion >= 70 ? 'SEEN' : best && best.suspicion >= 35 ? 'SUSPICION' : visit.maskTimer > 0 ? 'MASKED' : visit.player.carried ? 'CARRYING' : 'HIDDEN';
  const stateColor = visit.state === 'escaped' ? COLORS.green : visit.state === 'caught' || alarmHigh || (best && best.suspicion >= 70) ? COLORS.red : best && best.suspicion >= 35 ? COLORS.amber : visit.maskTimer > 0 ? COLORS.blue : COLORS.player;
  text(ctx, 'STATE', r.x + 14, r.y + 16, 9, COLORS.muted, '700');
  text(ctx, stateWord, r.x + 14, r.y + 38, 26, stateColor, '800');
  const cause = visit.messageTimer > 0 ? visit.message : best && best.suspicion > 5 ? `${best.name} ${best.cause || 'watching'}` : 'all clear: no guard sees you';
  text(ctx, cause, r.x + 14, r.y + 58, 10, COLORS.muted, '400', 'left');

  // light and footfall
  const light = visit.world.lightAt(visit.player.x, visit.player.y);
  const lightWord = visit.world.lightWord(visit.player.x, visit.player.y);
  let y = r.y + 78;
  text(ctx, 'LIGHT', r.x + 14, y, 9, COLORS.muted, '700');
  text(ctx, lightWord, r.x + 58, y, 10, light > 0.55 ? COLORS.lamp : light > 0.2 ? COLORS.amber : COLORS.blue, '700');
  bar(ctx, r.x + 120, y - 4, 150, 6, light, COLORS.lamp);
  text(ctx, 'FOOTFALL', r.x + 282, y, 9, COLORS.muted, '700');
  bar(ctx, r.x + 344, y - 4, 92, 6, visit.player.noise / 40, visit.player.sneaking ? COLORS.blue : COLORS.amber);

  // loot count and the priced decision
  y = r.y + 100;
  text(ctx, 'LOOT', r.x + 14, y, 9, COLORS.muted, '700');
  text(ctx, `${visit.carried}/${visit.lamps.length} lamps`, r.x + 14, y + 16, 12, COLORS.lamp, '700');
  text(ctx, `carry worth $${visit.carriedValue} x${visit.multiplier.toFixed(1)}`, r.x + 110, y + 16, 10, COLORS.ink, '400');
  text(ctx, `bank now +$${visit.carriedMultiplied}`, r.x + 110, y + 30, 10, COLORS.green, '700');
  text(ctx, `or go deeper: +$${visit.carriedValue + 60} next lamp at x${(visit.multiplier + 0.5).toFixed(1)}, alarm ${Math.round(visit.alarm)}%`, r.x + 14, y + 46, 9, COLORS.muted);
  if (visit.bankFlash > 0) {
    text(ctx, 'BANKED', r.x + 330, y + 16, 12, COLORS.green, '800');
  }

  // guard roster: the guards whose eyes are on you first, then the rest of the duty list
  y = r.y + 164;
  text(ctx, 'GUARD ROSTER', r.x + 14, y, 9, COLORS.muted, '700');
  text(ctx, `${visit.guards.length} on duty`, r.x + 104, y, 9, COLORS.faint, '400');
  const ranked = [...visit.guards].sort((a, b) => b.suspicion - a.suspicion);
  const shown = ranked.filter((g) => g.seesPlayer || g.suspicion > 1).concat(ranked.filter((g) => !g.seesPlayer && g.suspicion <= 1)).slice(0, 11);
  shown.forEach((g, i) => {
    const gy = y + 14 + i * 13;
    dot(ctx, r.x + 18, gy, 3, g.stun > 0 ? '#5b6570' : g.suspicion >= 70 ? COLORS.red : g.suspicion >= 35 ? COLORS.amber : COLORS.guard);
    text(ctx, g.name, r.x + 28, gy, 10, COLORS.ink, '600');
    text(ctx, g.stun > 0 ? 'stunned' : g.seesPlayer ? `${g.stateWord} · sees you` : g.stateWord, r.x + 104, gy, 9, g.seesPlayer ? COLORS.red : COLORS.muted);
    text(ctx, `${Math.round(g.suspicion)}%`, r.x + 300, gy, 9, g.suspicion >= 70 ? COLORS.red : g.suspicion >= 35 ? COLORS.amber : COLORS.faint, '700', 'right', MONO);
    bar(ctx, r.x + 310, gy - 3, 126, 4, g.suspicion / 100, g.suspicion >= 70 ? COLORS.red : g.suspicion >= 35 ? COLORS.amber : '#54606b');
  });
  if (visit.guards.length > shown.length) text(ctx, `+${visit.guards.length - shown.length} more`, r.x + 14, y + 14 + shown.length * 13, 9, COLORS.faint);

  // legend
  y = r.y + 342;
  text(ctx, 'LEGEND', r.x + 14, y, 9, COLORS.muted, '700');
  const rows = [
    ['cone', 'vision cone: amber calm, red alert'],
    ['dotted', 'patrol route, numbered waypoints'],
    ['percent', 'guard suspicion, 0-100%'],
    ['bubble', 'what the guard noticed'],
    ['lamp', 'signal lamp: $60 each, x0.5 carried'],
    ['exit', 'Siding Gate: reach unseen'],
    ['clatter', 'noise badge: loud feet draw eyes'],
  ];
  rows.forEach(([kind, label], i) => {
    const ly = y + 13 + i * 11;
    drawLegendMark(ctx, kind, r.x + 20, ly);
    text(ctx, label, r.x + 34, ly, 9, COLORS.muted);
  });

  // on-site masking timers
  y = r.y + 436;
  text(ctx, 'MASKS', r.x + 14, y, 9, COLORS.muted, '700');
  const smokeSeconds = visit.smoke.reduce((m, s) => Math.max(m, s.life), 0);
  text(ctx, `${Math.ceil(visit.maskTimer)}s mask`, r.x + 60, y, 9, visit.maskTimer > 0 ? COLORS.blue : COLORS.faint, '700', 'left', MONO);
  text(ctx, `${smokeSeconds.toFixed(0)}s smoke`, r.x + 130, y, 9, smokeSeconds > 0 ? COLORS.blue : COLORS.faint, '700', 'left', MONO);
  text(ctx, visit.exitSealed > 0 ? `EXIT SEALED ${Math.ceil(visit.exitSealed)}s` : 'exit open', r.x + 200, y, 9, visit.exitSealed > 0 ? COLORS.red : COLORS.green, '700');

  // round checklist
  y = r.y + 452;
  text(ctx, 'ROUNDS', r.x + 14, y, 9, COLORS.muted, '700');
  text(ctx, `${campaign.unlocked}/${ROUNDS.length} open`, r.x + 64, y, 9, COLORS.faint);
  ROUNDS.forEach((round, i) => {
    const cy = y + 13 + Math.floor(i / 2) * 11;
    const cx = r.x + 14 + (i % 2) * 220;
    const open = i < campaign.unlocked;
    text(ctx, `${open ? (campaign.cleared(i) ? '✓' : '·') : '×'} ${i + 1}. ${round.name}`, cx, cy, 9, open ? (campaign.cleared(i) ? COLORS.green : COLORS.muted) : COLORS.faint);
  });
  text(ctx, `purse $${campaign.purse} · best $${campaign.totalBest()} · ${ROUND.catchesToHold} catches ends a visit`, r.x + 14, r.y + 505, 9, COLORS.faint);
}

function drawLegendMark(ctx, kind, x, y) {
  if (kind === 'cone') {
    ctx.beginPath();
    ctx.moveTo(x - 5, y + 2);
    ctx.lineTo(x - 3, y - 4);
    ctx.lineTo(x + 4, y - 2);
    ctx.lineTo(x + 5, y + 2);
    ctx.closePath();
    ctx.fillStyle = 'rgba(230,190,90,0.35)';
    ctx.fill();
  } else if (kind === 'dotted') {
    ctx.setLineDash([1, 3]);
    ctx.strokeStyle = COLORS.muted;
    ctx.beginPath();
    ctx.moveTo(x - 6, y);
    ctx.lineTo(x + 6, y);
    ctx.stroke();
    ctx.setLineDash([]);
  } else if (kind === 'percent') {
    text(ctx, '72%', x, y, 8, COLORS.amber, '700', 'center', MONO);
  } else if (kind === 'bubble') {
    roundRect(ctx, x - 5, y - 4, 10, 7, 2);
    ctx.fillStyle = COLORS.panelRaised;
    ctx.fill();
    ctx.strokeStyle = COLORS.muted;
    ctx.lineWidth = 1;
    ctx.stroke();
  } else if (kind === 'lamp') {
    dot(ctx, x, y, 4, COLORS.lamp);
  } else if (kind === 'exit') {
    ctx.strokeStyle = COLORS.exit;
    ctx.lineWidth = 1;
    ctx.strokeRect(x - 4, y - 4, 8, 8);
  } else if (kind === 'clatter') {
    badge(ctx, '!', x - 3, y, COLORS.red, 8);
  }
}
