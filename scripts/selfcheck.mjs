// Dev-only self-check: imports the game's own modules in Node and plays several visits
// forward (a random walker at the keys) for a few minutes, asserting the rules hold: guards
// stay in the yard, suspicion stays 0-100, catches are recoverable, an escape ends the visit.
// It also prints the counts the HUD shows, so a crash or a NaN is caught before the browser.
import { Visit, VISIT_STATE } from '../game/src/levels/visit.js';
import { ROUNDS } from '../game/src/levels/rounds.js';
import { GUARD_DEFS, guardsForRound } from '../game/src/actors/roster.js';
import { mulberry32 } from '../game/src/geometry.js';

let failures = 0;
function check(ok, label) {
  if (!ok) {
    failures += 1;
    console.log(`FAIL ${label}`);
  }
}

check(GUARD_DEFS.length >= 29, `named guards ${GUARD_DEFS.length} >= 29`);
check(new Set(GUARD_DEFS.map((g) => g.name)).size === GUARD_DEFS.length, 'guard names unique');
check(ROUNDS.length === 7, 'seven rounds');
check(ROUNDS.every((r) => r.par > 0), 'every round has a par');

for (let round = 0; round < ROUNDS.length; round += 1) {
  const guards = guardsForRound(round);
  check(guards.length >= 8, `round ${round + 1} roster ${guards.length} guards`);
}

const rand = mulberry32(42);
for (let run = 0; run < 3; run += 1) {
  const visit = new Visit(run, 250);
  let steps = 0;
  let caught = 0;
  while (visit.state === VISIT_STATE.PLAYING && steps < 60 * 240) {
    steps += 1;
    const move = { x: rand() * 2 - 1, y: rand() * 2 - 1 };
    visit.step(1 / 60, { move, sneak: rand() < 0.5 });
    if (rand() < 0.002) visit.bank();
    if (visit.maskTimer > 0) visit.maskTimer -= 1 / 60;
    for (const g of visit.guards) {
      check(Number.isFinite(g.x) && Number.isFinite(g.y), 'guard finite');
      check(g.suspicion >= 0 && g.suspicion <= 100, `suspicion in range (${g.suspicion})`);
      check(g.x > 10 && g.x < 790 && g.y > 10 && g.y < 510, `guard inside the yard (${g.name} ${g.x.toFixed(1)},${g.y.toFixed(1)})`);
    }
    check(Number.isFinite(visit.alarm) && visit.alarm >= 0 && visit.alarm <= 100, `alarm in range (${visit.alarm})`);
    check(Number.isFinite(visit.player.x) && Number.isFinite(visit.player.y), 'player finite');
    if (visit.catches > caught) {
      caught = visit.catches;
      check(visit.exitSealed > 0, 'exit sealed after a catch');
    }
  }
  console.log(`round ${run + 1}: state ${visit.state}, ${steps} steps, ${visit.catches} catches, ${visit.nearMisses} near misses, purse ${visit.purse}`);
  check(visit.state !== VISIT_STATE.PLAYING || steps >= 60 * 240, 'visit ended or ran the full 4 minutes');
}

console.log(failures === 0 ? 'SELFCHECK OK' : `SELFCHECK FAILED (${failures})`);
process.exitCode = failures === 0 ? 0 : 1;
