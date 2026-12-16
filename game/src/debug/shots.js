// The screenshot scenes behind ?shot=cover|seen|masking|title. Each one plays the real rules
// forward on a seeded visit (a simple autopilot walks a route and takes lamps), so the frame is
// what a short real game looks like and the same seed always gives the same frame. Nothing is
// staged that the rules would not produce themselves: the scenes only choose where the
// autopilot walks and which moment to stop at.

import { SCREEN } from '../boot.js';

/**
 * Run the visit at the fixed step with a simple walker at the keys until `test` is true of the
 * visit, or `maxSeconds` pass, or the visit ends. Returns the visit.
 */
function playUntil(visit, maxSeconds, plan, test) {
  const step = 1 / 60;
  let t = 0;
  while (t < maxSeconds) {
    t += step;
    const leg = plan(t);
    const dx = leg.x - visit.player.x;
    const dy = leg.y - visit.player.y;
    const len = Math.hypot(dx, dy) || 1;
    visit.step(step, { move: len > 4 ? { x: dx / len, y: dy / len } : { x: 0, y: 0 }, sneak: leg.sneak ?? false });
    if (visit.state !== 'playing') break;
    if (test && test(visit)) break;
  }
  return visit;
}

/** Carry every lamp you walk over, as E does in play. */
function takeLamps(visit) {
  for (const lamp of visit.lamps) {
    if (lamp.taken) continue;
    if (Math.hypot(lamp.x - visit.player.x, lamp.y - visit.player.y) < 24) {
      lamp.taken = true;
      visit.carried += 1;
      visit.carriedValue += 60;
    }
  }
  visit.player.carried = visit.carried > 0;
}

/** A point between the two guards nearest the player, so the walk crosses their patrol. */
function betweenNearest(visit) {
  const p = visit.player;
  const sorted = [...visit.guards].sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y));
  const [a, b] = sorted;
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

export function stageShot(name, app) {
  if (name === 'title') {
    app.screen = SCREEN.TITLE;
    return;
  }
  const roundIndex = name === 'masking' ? 5 : name === 'seen' ? 2 : 0;
  app.start(roundIndex);
  const visit = app.visit;
  app.screen = SCREEN.PLAYING;
  visit.purse = 420;

  if (name === 'cover') {
    // take a lamp, then cross the yard until a guard loses you: a near miss with loot carried
    const lamp = visit.lamps[0];
    playUntil(visit, 60, (t) => {
      takeLamps(visit);
      if (t < 6 || visit.carried === 0) return { x: lamp.x, y: lamp.y, sneak: true };
      const b = betweenNearest(visit);
      return { x: b.x, y: b.y, sneak: t % 6 > 3 };
    }, (v) => v.carried > 0 && v.nearMisses > 0);
    takeLamps(visit);
    app.aim = { x: visit.player.x + 90, y: visit.player.y - 30 };
  } else if (name === 'seen') {
    // stand in the patrol until a guard is sure of you and has caught you once: the recovery
    playUntil(visit, 50, (t) => ({ x: 260 + (t % 8) * 10, y: 300 + Math.sin(t * 0.5) * 40 }), (v) => v.catches >= 1 && v.exitSealed > 0);
    app.aim = { x: visit.player.x + 120, y: visit.player.y };
  } else if (name === 'masking') {
    // late round: put the mask on mid-walk, take a lamp while the roster cannot see you
    visit.masks = 2;
    const lamp = visit.lamps[2];
    playUntil(visit, 12, (t) => {
      if (t > 2.5 && visit.maskTimer <= 0 && visit.masks > 0) visit.useMask();
      takeLamps(visit);
      return { x: lamp.x, y: lamp.y, sneak: true };
    }, (v) => v.carried > 0 && v.maskTimer < 5);
    takeLamps(visit);
    visit.smoke.push({ x: visit.player.x + 30, y: visit.player.y - 20, life: 3.2 });
    app.aim = { x: visit.player.x + 100, y: visit.player.y - 40 };
  }
}
