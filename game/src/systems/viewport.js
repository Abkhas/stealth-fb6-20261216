// The window is any size; the game is a fixed 1280x720 logical area drawn to fit inside it,
// keeping its shape, so every rule and every label sits where it was designed to.

import { LAYOUT } from '../hud/layout.js';

export class Viewport {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.scale = 1;
    this.offsetX = 0;
    this.offsetY = 0;
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const cssW = window.innerWidth;
    const cssH = window.innerHeight;
    this.canvas.width = Math.round(cssW * dpr);
    this.canvas.height = Math.round(cssH * dpr);
    this.canvas.style.width = `${cssW}px`;
    this.canvas.style.height = `${cssH}px`;
    this.dpr = dpr;
    this.scale = Math.min(cssW / LAYOUT.width, cssH / LAYOUT.height);
    this.offsetX = (cssW - LAYOUT.width * this.scale) / 2;
    this.offsetY = (cssH - LAYOUT.height * this.scale) / 2;
  }

  /** Start a frame: clear, scale to the logical area and clip to it. */
  begin() {
    const ctx = this.ctx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#05070a';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.setTransform(this.dpr * this.scale, 0, 0, this.dpr * this.scale, this.dpr * this.offsetX, this.dpr * this.offsetY);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, LAYOUT.width, LAYOUT.height);
    ctx.clip();
  }

  end() {
    this.ctx.restore();
  }

  /** A pointer position in the logical area, from a CSS pixel position. */
  toLogical(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left - this.offsetX) / this.scale,
      y: (clientY - rect.top - this.offsetY) / this.scale,
    };
  }
}
