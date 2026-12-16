// Dev-only: plays a visit with a random walker and logs every catch, to see when and why.
import { Visit } from '../game/src/levels/visit.js';
import { mulberry32 } from '../game/src/geometry.js';
const rand = mulberry32(42);
const v = new Visit(0, 250);
let steps = 0, last = 0;
while (v.state === 'playing' && steps < 1200) {
  steps++;
  v.step(1/60, { move: { x: rand() * 2 - 1, y: rand() * 2 - 1 }, sneak: false });
  if (v.catches > last) {
    last = v.catches;
    const g = v.guards.reduce((a, b) => (a.suspicion > b.suspicion ? a : b));
    console.log(`catch ${v.catches} at ${(steps/60).toFixed(1)}s: player ${v.player.x.toFixed(0)},${v.player.y.toFixed(0)} <- ${g.name} at ${g.x.toFixed(0)},${g.y.toFixed(0)} (${g.state}) alarm ${v.alarm.toFixed(0)}`);
  }
}
