// What one guard can know: its patrol route, where it stands and faces, how suspicious it is
// (in percent), what last drew its eye, and the short memory that keeps it looking where it
// last saw something. A guard only grabs you when it is close, it sees you, and it has been
// sure of you for a moment; a catch is a setback, never an instant loss.

import { GUARD, SUSPICION } from '../config.js';
import { turnToward, angleTo, distance, clamp } from '../geometry.js';

export const GUARD_STATE = { PATROL: 'patrol', LOOKING: 'looking', SEARCH: 'search', CHASE: 'chase', STUNNED: 'stunned' };

const GRAB_RANGE = 20;
const GRAB_HOLD = 0.45;

/** Move a point toward (tx,ty) by at most `step`, sliding along walls one axis at a time. */
function walk(world, from, to, step, radius) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy);
  if (len < 0.001) return from;
  const k = Math.min(step, len) / len;
  let x = from.x;
  let y = from.y;
  if (world.free(x + dx * k, y, radius)) x += dx * k;
  if (world.free(x, y + dy * k, radius)) y += dy * k;
  return { x, y };
}

export class Guard {
  constructor(def, index) {
    this.name = def.name;
    this.role = def.role;
    this.index = index;
    this.route = def.route;
    this.wait = def.wait ?? 2.2;
    this.speed = def.speed ?? GUARD.walk;
    this.home = { ...def.route[0] };
    this.reset();
  }

  reset() {
    this.x = this.home.x;
    this.y = this.home.y;
    this.leg = 1 % this.route.length;
    this.facing = this.route.length > 1 ? angleTo(this.x, this.y, this.route[this.leg].x, this.route[this.leg].y) : Math.PI / 2;
    this.waitLeft = 0;
    this.suspicion = 0;
    this.state = GUARD_STATE.PATROL;
    this.cause = '';
    this.seesPlayer = false;
    this.inCone = false;
    this.lastSeen = null;
    this.memory = 0;
    this.stun = 0;
    this.waypoint = this.leg;
    this.wasAlert = false;
    this.grab = 0;
  }

  get stateWord() {
    return this.state === GUARD_STATE.PATROL ? 'patrol' : this.state;
  }

  /** The suspicion band as a word, for the roster and the bubble. */
  get band() {
    if (this.suspicion >= SUSPICION.alert) return 'alert';
    if (this.suspicion >= SUSPICION.wary) return 'wary';
    if (this.suspicion >= SUSPICION.curious) return 'curious';
    return 'calm';
  }

  /** Knock this guard out for `seconds`: a thrown lure or a smoke puff does this. */
  stunFor(seconds) {
    if (this.stun <= 0) {
      this.stun = seconds;
      this.state = GUARD_STATE.STUNNED;
      this.cause = 'stunned';
      this.suspicion = 0;
      this.grab = 0;
    }
  }

  /**
   * One fixed step. ctx gives world, player, noise (where and how loud the last sound was),
   * dt, the lured point (where a thrown lure landed, or null) and masked (the player is
   * hidden by a mask). Returns true when this guard caught the player this step.
   */
  step(dt, ctx) {
    const { world, player, dt: step } = ctx;
    if (this.stun > 0) {
      this.stun -= step;
      if (this.stun <= 0) {
        this.stun = 0;
        this.state = GUARD_STATE.SEARCH;
        this.memory = 3;
        this.cause = 'back on its feet';
      }
      return false;
    }

    const masked = ctx.masked === true;
    const toPlayer = distance(this.x, this.y, player.x, player.y);
    const toward = angleTo(this.x, this.y, player.x, player.y);
    const offset = Math.abs(((toward - this.facing + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
    const lit = 0.6 + 0.8 * world.lightAt(player.x, player.y);
    const crouched = player.sneaking;
    const visible = !masked && !player.caught && toPlayer < GUARD.range * (crouched ? 0.7 : lit)
      && offset < GUARD.coneHalf
      && world.clear(this.x, this.y, player.x, player.y);

    this.inCone = offset < GUARD.coneHalf && toPlayer < GUARD.range;
    this.seesPlayer = visible;

    if (visible) {
      const closeness = 1 - toPlayer / GUARD.range;
      const rise = (SUSPICION.rise + closeness * 46) * (crouched ? 0.6 : 1) * step;
      this.suspicion = clamp(this.suspicion + rise, 0, 100);
      this.cause = 'sees you in its cone';
      this.lastSeen = { x: player.x, y: player.y };
      this.memory = 4;
    } else {
      this.suspicion = clamp(this.suspicion - SUSPICION.cool * step, 0, 100);
      this.memory = Math.max(0, this.memory - step);
    }

    // A noise within earshot turns it toward the sound, more so when it is loud.
    if (ctx.noise && ctx.noise.level > 4 && distance(this.x, this.y, ctx.noise.x, ctx.noise.y) < 74 + ctx.noise.level * 1.6) {
      this.cause = 'heard something';
      this.memory = Math.max(this.memory, 2.5);
      this.lastSeen = { x: ctx.noise.x, y: ctx.noise.y };
      this.suspicion = Math.max(this.suspicion, Math.min(60, 18 + ctx.noise.level));
    }

    if (this.suspicion >= SUSPICION.alert) this.state = GUARD_STATE.CHASE;
    else if (this.suspicion >= SUSPICION.wary) this.state = GUARD_STATE.SEARCH;
    else if (this.suspicion >= SUSPICION.curious || this.memory > 0.4) this.state = GUARD_STATE.LOOKING;
    else this.state = GUARD_STATE.PATROL;

    let targetAngle = this.facing;
    let moveTo = null;
    let speed = this.speed;

    if (this.state === GUARD_STATE.CHASE) {
      moveTo = { x: player.x, y: player.y };
      speed = GUARD.chase;
      targetAngle = angleTo(this.x, this.y, moveTo.x, moveTo.y);
    } else if (this.state === GUARD_STATE.SEARCH || this.state === GUARD_STATE.LOOKING) {
      const look = this.lastSeen ?? { x: this.x + Math.cos(this.facing) * 80, y: this.y + Math.sin(this.facing) * 80 };
      targetAngle = angleTo(this.x, this.y, look.x, look.y);
      if (distance(this.x, this.y, look.x, look.y) > 30 && this.memory > 0.6) {
        moveTo = look;
        speed = this.speed * 1.3;
      }
    } else if (ctx.lured) {
      targetAngle = angleTo(this.x, this.y, ctx.lured.x, ctx.lured.y);
      if (distance(this.x, this.y, ctx.lured.x, ctx.lured.y) > 26) moveTo = ctx.lured;
    } else {
      const way = this.route[this.leg];
      if (this.waitLeft > 0) {
        this.waitLeft -= step;
        targetAngle = this.route.length > 1 ? angleTo(this.x, this.y, way.x, way.y) : this.facing;
      } else if (distance(this.x, this.y, way.x, way.y) < 4) {
        this.leg = (this.leg + 1) % this.route.length;
        this.waypoint = this.leg;
        this.waitLeft = this.wait;
      } else {
        moveTo = way;
        targetAngle = angleTo(this.x, this.y, way.x, way.y);
      }
    }

    this.facing = turnToward(this.facing, targetAngle, GUARD.turn * step);

    if (moveTo) {
      const next = walk(world, { x: this.x, y: this.y }, moveTo, speed * step, GUARD.radius);
      this.x = next.x;
      this.y = next.y;
    }

    // Caught: it is close, it sees you, and it stays sure of you for GRAB_HOLD seconds.
    if (visible && toPlayer < GRAB_RANGE && this.suspicion > 60) {
      this.grab += step;
      if (this.grab >= GRAB_HOLD) {
        this.grab = 0;
        return true;
      }
    } else {
      this.grab = Math.max(0, this.grab - step * 2);
    }
    return false;
  }
}
