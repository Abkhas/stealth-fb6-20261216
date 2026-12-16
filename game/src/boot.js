// The shell around a visit: which screen shows (title, playing, paused, ended), the fixed-step
// loop, the keys that act on a visit, and the drawing order header, field, rail, footer.

import { Viewport } from './systems/viewport.js';
import { Input } from './systems/input.js';
import { Campaign } from './systems/campaign.js';
import { Sfx } from './systems/audio.js';
import { Visit, VISIT_STATE, TOOL_PRICES } from './levels/visit.js';
import { ROUNDS } from './levels/rounds.js';
import { drawHeader } from './hud/header.js';
import { drawRail } from './hud/rail.js';
import { drawFooter } from './hud/footer.js';
import { drawBadges } from './hud/badges.js';
import { drawScene } from './render/scene.js';
import { drawTitle } from './screens/title.js';
import { drawPause, drawEnd } from './screens/pause.js';
import { shotName } from './screens/shotmode.js';
import { stageShot } from './debug/shots.js';

export const SCREEN = { TITLE: 'title', PLAYING: 'playing', PAUSED: 'paused', ENDED: 'ended' };

const TOOL_KEYS = [
  ['Digit1', 'lure'],
  ['Digit2', 'smoke'],
  ['Digit3', 'pick'],
  ['Digit4', 'mask'],
];

class App {
  constructor(canvas, status) {
    this.viewport = new Viewport(canvas);
    this.input = new Input(canvas);
    this.sfx = new Sfx();
    this.input.onFirstKey = () => this.sfx.ensure();
    let storage = null;
    try {
      storage = window.localStorage;
    } catch {
      storage = null;
    }
    this.campaign = new Campaign(storage);
    this.screen = SCREEN.TITLE;
    this.visit = null;
    this.aim = null;
    this.time = 0;
    this.accumulator = 0;
    this.last = performance.now();
    this.status = status;
    this.frozen = false;
    this.announce('Amber Signal, title screen. Press Enter to start.');
  }

  announce(message) {
    if (this.status) this.status.textContent = message;
  }

  start(roundIndex) {
    const index = Math.max(0, Math.min(roundIndex, ROUNDS.length - 1));
    this.visit = new Visit(index, this.campaign.purse);
    this.screen = SCREEN.PLAYING;
    this.announce(`Round ${index + 1}, ${ROUNDS[index].name}.`);
  }

  endVisit() {
    const visit = this.visit;
    this.campaign.purse = visit.purse;
    if (visit.state === VISIT_STATE.ESCAPED) {
      this.campaign.finish(visit.roundIndex, visit.purse);
      this.sfx.escape();
      this.announce('Escaped. Press Enter for the next round.');
    } else {
      this.sfx.caught();
      this.announce('Held by the roster. Press R to replay.');
    }
    this.screen = SCREEN.ENDED;
  }

  frame(now) {
    const dt = Math.min(0.1, (now - this.last) / 1000);
    this.last = now;
    this.time += dt;
    this.update(dt);
    this.draw();
    requestAnimationFrame((t) => this.frame(t));
  }

  update(dt) {
    const input = this.input;
    if (this.screen === SCREEN.TITLE) {
      if (input.tapped('Enter')) this.start(this.campaign.unlocked - 1);
      input.endFrame();
      return;
    }
    if (this.screen === SCREEN.PAUSED) {
      if (input.tapped('KeyP') || input.tapped('Escape')) this.screen = SCREEN.PLAYING;
      else if (input.tapped('KeyR')) this.start(this.visit.roundIndex);
      else if (input.tapped('KeyQ')) this.screen = SCREEN.TITLE;
      input.endFrame();
      return;
    }
    if (this.screen === SCREEN.ENDED) {
      if (input.tapped('KeyR')) this.start(this.visit.roundIndex);
      else if (input.tapped('Enter')) this.start(Math.min(this.visit.roundIndex + 1, this.campaign.unlocked - 1));
      else if (input.tapped('KeyQ')) this.screen = SCREEN.TITLE;
      input.endFrame();
      return;
    }

    // playing
    if (input.tapped('KeyP') || input.tapped('Escape')) {
      this.screen = SCREEN.PAUSED;
      input.endFrame();
      return;
    }
    if (input.tapped('KeyR')) {
      this.start(this.visit.roundIndex);
      input.endFrame();
      return;
    }
    if (this.frozen) {
      input.endFrame();
      return;
    }

    const visit = this.visit;
    for (const [key, tool] of TOOL_KEYS) {
      if (!input.tapped(key)) continue;
      visit.activeTool = tool;
      if (tool === 'lure') visit.say('lure ready: click to throw it (-$25)');
      else visit.buy(tool);
    }
    if (input.tapped('KeyE')) {
      const p = visit.player;
      const near = visit.lamps.find((l) => !l.taken && Math.hypot(l.x - p.x, l.y - p.y) < 20);
      if (near) {
        near.taken = true;
        visit.carried += 1;
        visit.carriedValue += 60;
        visit.player.carried = true;
        visit.say(`took ${near.name}`);
        this.sfx.pickup();
      } else if (visit.carried > 0) {
        visit.bank();
        visit.player.carried = false;
        this.sfx.bank();
      } else {
        visit.say('nothing to bank');
      }
    }

    if (input.mouse.seen) this.aim = this.viewport.toLogical(input.mouse.x, input.mouse.y);
    const clicked = input.clicked();
    if (clicked && this.aim) {
      if (visit.activeTool === 'lure') visit.throwLure(this.aim.x, this.aim.y);
      else if (visit.activeTool === 'mask') visit.useMask();
    }

    this.accumulator = Math.min(0.2, this.accumulator + dt);
    const step = 1 / 60;
    while (this.accumulator >= step) {
      visit.step(step, { move: input.move(), sneak: input.sneak() });
      this.accumulator -= step;
    }
    if (visit.state !== VISIT_STATE.PLAYING) this.endVisit();
    input.endFrame();
  }

  draw() {
    this.viewport.begin();
    const ctx = this.viewport.ctx;
    if (this.screen === SCREEN.TITLE) {
      drawTitle(ctx, this.campaign, this.time);
    } else {
      const visit = this.visit;
      drawHeader(ctx, visit);
      drawScene(ctx, visit, this.aim, this.time);
      drawBadges(ctx, visit);
      drawRail(ctx, visit, this.campaign);
      drawFooter(ctx, visit);
      if (this.screen === SCREEN.PAUSED) drawPause(ctx, visit);
      if (this.screen === SCREEN.ENDED) drawEnd(ctx, visit, visit.roundIndex);
    }
    this.viewport.end();
  }
}

export function boot(canvas, status) {
  const app = new App(canvas, status);
  window.__amber = app;
  const name = shotName();
  if (name) {
    stageShot(name, app);
    app.frozen = true;
  }
  requestAnimationFrame((t) => app.frame(t));
}
