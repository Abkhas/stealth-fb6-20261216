// The night walker: where you stand, how fast you move, whether you are sneaking, what you
// carry, and how loud your feet are right now.

import { PLAYER, NOISE } from '../config.js';
import { clamp } from '../geometry.js';

export class Player {
  constructor(world) {
    this.world = world;
    this.reset();
  }

  reset() {
    this.x = this.world.start.x;
    this.y = this.world.start.y;
    this.vx = 0;
    this.vy = 0;
    this.sneaking = false;
    this.carried = false;
    this.caught = false;
    this.noise = 0;
    this.stepTimer = 0;
    this.moving = false;
  }

  /**
   * One fixed step: move by the held keys (walk or sneak), keep out of walls, and let the
   * footfall noise rise while moving and fall away when still.
   */
  step(dt, move, sneaking) {
    this.sneaking = sneaking;
    const speed = sneaking ? PLAYER.sneak : PLAYER.walk;
    let mx = move.x;
    let my = move.y;
    const len = Math.hypot(mx, my);
    if (len > 1) {
      mx /= len;
      my /= len;
    }
    this.moving = len > 0.01;
    this.vx = mx * speed;
    this.vy = my * speed;
    if (this.moving && !this.caught) {
      const nx = this.x + this.vx * dt;
      const ny = this.y + this.vy * dt;
      if (this.world.free(nx, this.y, PLAYER.radius)) this.x = nx;
      if (this.world.free(this.x, ny, PLAYER.radius)) this.y = ny;
    }
    this.x = clamp(this.x, 14, 786);
    this.y = clamp(this.y, 14, 506);

    if (this.moving && !this.caught) {
      const target = sneaking ? NOISE.sneak : NOISE.walk;
      this.noise = Math.min(target, this.noise + 120 * dt);
      this.stepTimer -= dt;
    } else {
      this.noise = Math.max(0, this.noise - NOISE.decay * dt);
      this.stepTimer = 0;
    }
  }

  /** True on the step a footstep lands (used by the sound module). */
  tookStep(dt) {
    if (!this.moving || this.caught) return false;
    if (this.stepTimer <= 0) {
      this.stepTimer = NOISE.stepEvery * (this.sneaking ? 1.5 : 1);
      return true;
    }
    return false;
  }
}
