// Campaign progress: which rounds you have cleared, your best score in each, and the purse you
// carry between visits. Kept in memory and, when the browser allows it, in localStorage.

import { STORAGE_KEY } from '../config.js';
import { ROUNDS } from '../levels/rounds.js';

function blank() {
  return { unlocked: 1, best: ROUNDS.map(() => 0), cleared: ROUNDS.map(() => false), purse: 250 };
}

export class Campaign {
  constructor(storage = null) {
    this.storage = storage;
    this.data = blank();
    this.load();
  }

  load() {
    if (!this.storage) return;
    try {
      const raw = this.storage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.best) && parsed.best.length === ROUNDS.length) this.data = { ...blank(), ...parsed };
    } catch {
      this.data = blank();
    }
  }

  save() {
    if (!this.storage) return;
    try {
      this.storage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch {
      // storage full or blocked: the campaign still runs in memory this visit
    }
  }

  get unlocked() {
    return this.data.unlocked;
  }

  get purse() {
    return this.data.purse;
  }

  set purse(value) {
    this.data.purse = value;
    this.save();
  }

  best(roundIndex) {
    return this.data.best[roundIndex];
  }

  cleared(roundIndex) {
    return this.data.cleared[roundIndex];
  }

  /** Record an escape: unlock the next round and keep the best score. */
  finish(roundIndex, score) {
    this.data.best[roundIndex] = Math.max(this.data.best[roundIndex], score);
    this.data.cleared[roundIndex] = true;
    this.data.unlocked = Math.max(this.data.unlocked, Math.min(ROUNDS.length, roundIndex + 2));
    this.save();
  }

  totalBest() {
    return this.data.best.reduce((a, b) => a + b, 0);
  }
}
