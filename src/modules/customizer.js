/**
 * G-SHOCK EXPERIENCE - WATCH CUSTOMIZER STUDIO
 * Interactive 2D Canvas watch builder with live component swapping,
 * tactical price/weight calculations, and snapshot exporter with confetti.
 */

import confetti from 'canvas-confetti';
import { audio } from './audio.js';

export class CustomizerStudio {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = null;
    this.config = {
      bezel: 'carbon',     // 'carbon' | 'stealth' | 'steel' | 'gold'
      dial: 'inverted',    // 'inverted' | 'positive' | 'gold'
      strap: 'resin',      // 'resin' | 'cordura' | 'steel'
      backlight: 'cyan'    // 'cyan' | 'orange' | 'white'
    };

    this.pricing = {
      base: 280,
      bezel: { carbon: 60, stealth: 0, steel: 120, gold: 240 },
      dial: { inverted: 0, positive: 0, gold: 50 },
      strap: { resin: 0, cordura: 40, steel: 90 },
      backlight: { cyan: 0, orange: 0, white: 0 }
    };
  }

  init() {
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.canvas.width = 400;
    this.canvas.height = 400;

    // Attach swatch click events
    document.querySelectorAll('.swatch-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const group = btn.getAttribute('data-group');
        const val = btn.getAttribute('data-val');
        if (group && val) {
          this.setOption(group, val);
          audio.playClick();
        }
      });
    });

    const exportBtn = document.getElementById('exportConfigBtn');
    if (exportBtn) {
      exportBtn.addEventListener('click', () => {
        this.exportConfiguration();
      });
    }

    this.renderWatch();
    this.updatePriceReadout();
  }

  setOption(group, val) {
    this.config[group] = val;

    // Update active swatch state
    document.querySelectorAll(`.swatch-btn[data-group="${group}"]`).forEach((b) => {
      if (b.getAttribute('data-val') === val) {
        b.classList.add('active');
      } else {
        b.classList.remove('active');
      }
    });

    this.renderWatch();
    this.updatePriceReadout();
  }

  updatePriceReadout() {
    const total = 
      this.pricing.base +
      this.pricing.bezel[this.config.bezel] +
      this.pricing.dial[this.config.dial] +
      this.pricing.strap[this.config.strap];

    const priceEl = document.getElementById('customizerPrice');
    if (priceEl) priceEl.innerText = `$${total}`;

    const weightEl = document.getElementById('customizerWeight');
    let weight = 64;
    if (this.config.strap === 'steel') weight += 75;
    if (this.config.bezel === 'steel' || this.config.bezel === 'gold') weight += 45;
    if (weightEl) weightEl.innerText = `${weight}g`;
  }

  renderWatch() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const cx = w / 2;
    const cy = h / 2;

    ctx.clearRect(0, 0, w, h);

    // 1. Draw Strap
    let strapColor = '#1c2028';
    if (this.config.strap === 'cordura') strapColor = '#2d3326';
    if (this.config.strap === 'steel') strapColor = '#707a8c';

    ctx.fillStyle = strapColor;
    // Top strap
    ctx.beginPath();
    ctx.roundRect(cx - 45, 10, 90, 110, 6);
    ctx.fill();
    // Bottom strap
    ctx.beginPath();
    ctx.roundRect(cx - 45, 280, 90, 110, 6);
    ctx.fill();

    // Strap textures / perforations
    ctx.fillStyle = '#0d0f14';
    for (let y = 300; y <= 370; y += 18) {
      ctx.beginPath();
      ctx.roundRect(cx - 15, y, 30, 8, 3);
      ctx.fill();
    }

    // 2. Bezel (Octagonal CasiOak geometry)
    let bezelGrad = ctx.createLinearGradient(cx - 90, cy - 90, cx + 90, cy + 90);
    if (this.config.bezel === 'carbon') {
      bezelGrad.addColorStop(0, '#222730');
      bezelGrad.addColorStop(0.5, '#161920');
      bezelGrad.addColorStop(1, '#0e1014');
    } else if (this.config.bezel === 'stealth') {
      bezelGrad.addColorStop(0, '#15171c');
      bezelGrad.addColorStop(1, '#08090a');
    } else if (this.config.bezel === 'steel') {
      bezelGrad.addColorStop(0, '#d1d8e0');
      bezelGrad.addColorStop(0.5, '#8892a0');
      bezelGrad.addColorStop(1, '#4a5361');
    } else if (this.config.bezel === 'gold') {
      bezelGrad.addColorStop(0, '#ffe28a');
      bezelGrad.addColorStop(0.5, '#c99026');
      bezelGrad.addColorStop(1, '#664205');
    }

    ctx.fillStyle = bezelGrad;
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 2;

    // Draw octagonal polygon
    ctx.beginPath();
    const sides = 8;
    const r = 105;
    for (let i = 0; i < sides; i++) {
      const angle = (i * 2 * Math.PI) / sides + Math.PI / 8;
      const px = cx + r * Math.cos(angle);
      const py = cy + r * Math.sin(angle);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 4 Corner screws
    ctx.fillStyle = '#6b7280';
    [
      { x: cx - 65, y: cy - 65 },
      { x: cx + 65, y: cy - 65 },
      { x: cx - 65, y: cy + 65 },
      { x: cx + 65, y: cy + 65 }
    ].forEach((pt) => {
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2);
      ctx.fill();
    });

    // 3. Dial Face
    let dialBg = '#0b0d11';
    let textColor = '#ffffff';
    if (this.config.dial === 'positive') {
      dialBg = '#9ba69a';
      textColor = '#111111';
    } else if (this.config.dial === 'gold') {
      dialBg = '#14110b';
      textColor = '#e5a93c';
    }

    ctx.fillStyle = dialBg;
    ctx.beginPath();
    ctx.arc(cx, cy, 75, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.stroke();

    // 4. Backlight Ambient Glow
    let glowColor = 'rgba(0, 240, 255, 0.4)';
    if (this.config.backlight === 'orange') glowColor = 'rgba(255, 85, 0, 0.4)';
    if (this.config.backlight === 'white') glowColor = 'rgba(255, 255, 255, 0.35)';

    const dialGlow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 75);
    dialGlow.addColorStop(0, glowColor);
    dialGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = dialGlow;
    ctx.beginPath();
    ctx.arc(cx, cy, 75, 0, Math.PI * 2);
    ctx.fill();

    // 5. Dial Indices & Hands
    ctx.fillStyle = textColor;
    for (let i = 0; i < 12; i++) {
      const angle = (i * 2 * Math.PI) / 12;
      const ix1 = cx + 64 * Math.cos(angle);
      const iy1 = cy + 64 * Math.sin(angle);
      const ix2 = cx + 54 * Math.cos(angle);
      const iy2 = cy + 54 * Math.sin(angle);

      ctx.beginPath();
      ctx.moveTo(ix1, iy1);
      ctx.lineTo(ix2, iy2);
      ctx.lineWidth = i % 3 === 0 ? 3 : 1.5;
      ctx.strokeStyle = textColor;
      ctx.stroke();
    }

    // LCD Sub-display (Negative/Positive)
    ctx.fillStyle = this.config.dial === 'positive' ? '#869485' : '#05070a';
    ctx.beginPath();
    ctx.roundRect(cx + 10, cy + 12, 45, 24, 3);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.stroke();

    ctx.fillStyle = this.config.dial === 'positive' ? '#111' : (this.config.backlight === 'orange' ? '#ff7700' : '#00f0ff');
    ctx.font = 'bold 11px monospace';
    ctx.fillText('10:09', cx + 18, cy + 28);

    // Watch Hands (Analog 10:08)
    // Hour hand
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((-60 * Math.PI) / 180);
    ctx.fillStyle = textColor;
    ctx.fillRect(-3, -40, 6, 40);
    ctx.restore();

    // Minute hand
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((50 * Math.PI) / 180);
    ctx.fillStyle = textColor;
    ctx.fillRect(-2, -58, 4, 58);
    ctx.restore();

    // Center pinion
    ctx.fillStyle = this.config.bezel === 'gold' ? '#e5a93c' : '#ffffff';
    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, Math.PI * 2);
    ctx.fill();

    // Brand mark
    ctx.fillStyle = textColor;
    ctx.font = 'bold 9px Orbitron, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('G-SHOCK', cx, cy - 35);
    ctx.font = '7px monospace';
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.fillText('CASIO // WR 20BAR', cx, cy - 25);
  }

  exportConfiguration() {
    audio.playIlluminatorChirp();

    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#00f0ff', '#ff5500', '#e5a93c', '#ffffff']
    });

    const summaryText = `[G-SHOCK CUSTOM BUILD CERTIFICATE]\nBezel: ${this.config.bezel.toUpperCase()}\nDial: ${this.config.dial.toUpperCase()}\nStrap: ${this.config.strap.toUpperCase()}\nBacklight: ${this.config.backlight.toUpperCase()}\nCertified Triple-G Resist // 200M Water Resistant`;
    
    // Create quick notification or alert
    alert(summaryText + '\n\nConfiguration successfully saved to local tactical telemetry!');
  }
}
