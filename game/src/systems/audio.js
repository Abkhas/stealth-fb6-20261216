// A few small synthesized sounds made with WebAudio and no files: a footstep, a clink, an
// alarm. Nothing loads over the network, so the game stays a set of local files.

export class Sfx {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  /** The audio context is made on the first key press, as browsers require. */
  ensure() {
    if (!this.enabled) return null;
    try {
      if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (this.ctx.state === 'suspended') this.ctx.resume();
    } catch {
      this.enabled = false;
      return null;
    }
    return this.ctx;
  }

  tone(freq, seconds, type = 'sine', gain = 0.05, slideTo = null) {
    const ctx = this.ensure();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + seconds);
    g.gain.setValueAtTime(gain, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + seconds);
    osc.connect(g).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + seconds);
  }

  step(sneaking) {
    this.tone(sneaking ? 90 : 140, 0.06, 'triangle', sneaking ? 0.012 : 0.03, 60);
  }

  clink() {
    this.tone(880, 0.12, 'square', 0.025, 660);
  }

  pickup() {
    this.tone(520, 0.1, 'sine', 0.04, 780);
  }

  bank() {
    this.tone(660, 0.08, 'sine', 0.04);
    setTimeout(() => this.tone(990, 0.12, 'sine', 0.04), 80);
  }

  alert() {
    this.tone(300, 0.2, 'sawtooth', 0.03, 220);
  }

  escape() {
    this.tone(440, 0.12, 'sine', 0.05, 660);
    setTimeout(() => this.tone(660, 0.16, 'sine', 0.05, 880), 120);
  }

  caught() {
    this.tone(200, 0.25, 'sawtooth', 0.04, 90);
  }
}
