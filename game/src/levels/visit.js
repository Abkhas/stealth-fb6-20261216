// One visit: a round's world, its guards, its lootable signal lamps, your purse and alarm, the
// tools you buy, and the single step() that moves all of it forward. The HUD and the drawing
// read this object; nothing else holds game state.

import { World } from '../world/world.js';
import { Player } from '../actors/player.js';
import { guardsForRound } from '../actors/roster.js';
import { ROUNDS, LAMP_SPOTS } from './rounds.js';
import { ALARM, ROUND, SUSPICION } from '../config.js';
import { clamp, distance } from '../geometry.js';
import { makeLure, makeSmoke } from '../items/tools.js';

export const VISIT_STATE = { PLAYING: 'playing', ESCAPED: 'escaped', CAUGHT: 'caught' };

/** What each tool costs in the footer's price list. */
export const TOOL_PRICES = { lure: 25, smoke: 150, pick: 75, mask: 60 };

export const TOOL_NAMES = { lure: 'brass lure', smoke: 'smoke puff', pick: 'signal pick', mask: 'roster mask' };

export class Visit {
  constructor(roundIndex, purse) {
    this.roundIndex = roundIndex;
    this.round = ROUNDS[roundIndex];
    this.world = new World();
    this.player = new Player(this.world);
    this.guards = guardsForRound(this.round.roster);
    this.lamps = LAMP_SPOTS.slice(0, this.round.lamps).map((spot, i) => ({ ...spot, id: i, taken: false, name: `signal lamp ${i + 1}` }));
    this.carried = 0;
    this.carriedValue = 0;
    this.purse = purse;
    this.alarm = 0;
    this.time = 0;
    this.state = VISIT_STATE.PLAYING;
    this.exitSealed = 0;
    this.catches = 0;
    this.catchesToHold = ROUND.catchesToHold;
    this.nearMisses = 0;
    this.clatter = 0;
    this.noise = null;
    this.lure = null;
    this.smoke = [];
    this.masks = 1;
    this.maskTimer = 0;
    this.activeTool = 'lure';
    this.bankFlash = 0;
    this.message = '';
    this.messageTimer = 0;
    this.safeState = 'NO GUARD SEES YOU';
    this.safeStateTimer = 0;
  }

  /** The multiplier on what you carry: 1.0 with none, +0.5 for each lamp carried. */
  get multiplier() {
    return 1 + this.carried * 0.5;
  }

  get carriedMultiplied() {
    return Math.round(this.carriedValue * this.multiplier);
  }

  get bestGuardNow() {
    let best = null;
    for (const g of this.guards) if (g.suspicion > (best?.suspicion ?? -1)) best = g;
    return best;
  }

  say(text, seconds = 2.6) {
    this.message = text;
    this.messageTimer = seconds;
  }

  /** Buy or use a tool; the price is paid only when there is something to use it on. */
  buy(tool) {
    const price = TOOL_PRICES[tool];
    if (this.purse < price) {
      this.say(`need $${price} for the ${TOOL_NAMES[tool]}, have $${this.purse}`);
      return false;
    }
    if (tool === 'pick') {
      const next = this.lamps.find((l) => !l.taken);
      if (!next) {
        this.say('every lamp is already taken');
        return false;
      }
      next.taken = true;
      this.carried += 1;
      this.carriedValue += 60;
      this.player.carried = true;
      this.purse -= price;
      this.say(`picked a lamp from afar (-$${price})`);
      return true;
    }
    if (tool === 'mask') {
      if (this.masks >= 3) {
        this.say('three masks is all you can carry');
        return false;
      }
      this.masks += 1;
      this.purse -= price;
      this.say(`bought a mask (-$${price})`);
      return true;
    }
    if (tool === 'smoke') {
      if (this.smoke.length >= 2) {
        this.say('two puffs at most');
        return false;
      }
      this.smoke.push(makeSmoke(this.player.x, this.player.y));
      this.purse -= price;
      this.say(`smoke puff set down (-$${price})`);
      return true;
    }
    return false;
  }

  /** Bank what you carry: the purse keeps it times the depth multiplier. */
  bank() {
    const gain = this.carriedMultiplied;
    this.purse += gain;
    this.carried = 0;
    this.carriedValue = 0;
    this.player.carried = false;
    this.bankFlash = 1.6;
    this.say(`banked $${gain}`);
  }

  useMask() {
    if (this.masks <= 0) {
      this.say('no masks left: buy one with 4');
      return;
    }
    this.masks -= 1;
    this.maskTimer = 8;
    this.say('mask on: 8 seconds unseen by the roster');
  }

  throwLure(x, y) {
    if (this.lure) {
      this.say('the lure is still out there');
      return;
    }
    if (this.purse < TOOL_PRICES.lure) {
      this.say(`need $${TOOL_PRICES.lure} for a lure`);
      return;
    }
    this.purse -= TOOL_PRICES.lure;
    this.lure = makeLure(x, y);
    this.say(`lure thrown (-$${TOOL_PRICES.lure}): guards turn to it`);
  }

  /** One fixed step: tools, player, guards, catches, near misses, alarm and the exit. */
  step(dt, input) {
    if (this.state !== VISIT_STATE.PLAYING) return;
    this.time += dt;
    if (this.messageTimer > 0) this.messageTimer -= dt;
    if (this.safeStateTimer > 0) this.safeStateTimer -= dt;
    if (this.exitSealed > 0) this.exitSealed -= dt;
    if (this.bankFlash > 0) this.bankFlash -= dt;
    if (this.maskTimer > 0) this.maskTimer -= dt;
    this.clatter = Math.max(0, this.clatter - dt * 0.35);

    if (this.lure) {
      this.lure.age += dt;
      if (this.lure.age > 10) this.lure = null;
    }
    this.smoke = this.smoke.filter((s) => {
      s.life -= dt;
      return s.life > 0;
    });

    this.player.step(dt, input.move, input.sneak);
    if (this.player.tookStep(dt)) this.clatter = Math.min(1, this.clatter + (this.player.sneaking ? 0.16 : 0.5));

    const foot = this.player.noise > 2 ? { x: this.player.x, y: this.player.y, level: this.player.noise } : null;
    this.noise = foot;
    const lureNoise = this.lure && this.lure.age < 0.25 ? { x: this.lure.x, y: this.lure.y, level: 55 } : null;
    const lured = this.lure && this.lure.age < 6 ? { x: this.lure.x, y: this.lure.y } : null;

    let caughtBy = null;
    for (const guard of this.guards) {
      const caught = guard.step(dt, { world: this.world, player: this.player, dt, noise: lureNoise ?? foot, lured, masked: this.maskTimer > 0 });
      if (caught && !caughtBy) {
        caughtBy = guard;
        guard.suspicion = 100;
      }
    }
    if (caughtBy) this.handleCatch(caughtBy);

    for (const guard of this.guards) {
      if (guard.suspicion >= SUSPICION.alert) guard.wasAlert = true;
      else if (guard.wasAlert && guard.suspicion < SUSPICION.wary) {
        guard.wasAlert = false;
        this.nearMisses += 1;
        this.safeState = `HIDDEN FROM ${guard.name.toUpperCase()}`;
        this.safeStateTimer = 4;
        this.say(`NEAR MISS: ${guard.name} lost you`);
      }
    }

    let alerting = 0;
    for (const guard of this.guards) if (guard.suspicion >= SUSPICION.alert) alerting += 1;
    const rise = alerting * ALARM.alertRise + (this.carried > 0 ? 0.5 : 0);
    const cool = alerting === 0 ? ALARM.decay : 0;
    this.alarm = clamp(this.alarm + (rise - cool) * dt, 0, 100);

    if (this.world.atExit(this.player.x, this.player.y)) {
      if (this.exitSealed > 0) {
        this.say(`the gate is sealed for ${Math.ceil(this.exitSealed)}s`);
      } else {
        this.state = VISIT_STATE.ESCAPED;
        this.purse += this.carriedMultiplied;
        this.say('escaped through the Siding Gate');
      }
    }
  }

  /** A catch is recoverable: you are pulled to a dark corner, the alarm jumps and the exit seals. */
  handleCatch(guard) {
    this.catches += 1;
    this.alarm = clamp(this.alarm + ALARM.catchRise, 0, 100);
    this.exitSealed = ALARM.sealSeconds;
    let best = { x: this.world.start.x, y: this.world.start.y };
    let bestScore = Infinity;
    for (const zone of this.world.zones) {
      const cx = zone.x + zone.w / 2;
      const cy = zone.y + zone.h / 2;
      if (!this.world.free(cx, cy, 12)) continue;
      const score = distance(cx, cy, guard.x, guard.y) - this.world.lightAt(cx, cy) * 220;
      if (score < bestScore) {
        bestScore = score;
        best = { x: cx, y: cy };
      }
    }
    this.player.x = best.x;
    this.player.y = best.y;
    guard.suspicion = 20;
    guard.memory = 0;
    guard.grab = 0;
    for (const other of this.guards) {
      other.suspicion = Math.min(other.suspicion, 35);
      other.grab = 0;
    }
    this.safeState = 'SLIPPED AWAY DARK';
    this.safeStateTimer = 4;
    this.say(`${guard.name} caught you: alarm up, exit sealed ${ALARM.sealSeconds}s`);
    if (this.catches >= this.catchesToHold) {
      this.state = VISIT_STATE.CAUGHT;
      this.say('held by the roster');
    }
  }
}
