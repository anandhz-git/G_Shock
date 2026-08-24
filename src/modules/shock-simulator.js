/**
 * G-SHOCK EXPERIENCE - INTERACTIVE SHOCK & STRESS SIMULATOR
 * Real-time Canvas 2D simulation with physics particle shockwaves,
 * hydraulic compression, cryo frost formation, and ocean hydrostatic pressure.
 */

import { audio } from './audio.js';

export class ShockSimulator {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = null;
    this.currentMode = 'drop'; // 'drop' | 'hydraulic' | 'pressure' | 'freeze'
    this.isSimulating = false;
    this.particles = [];
    this.shockwaves = [];
    this.impactForce = 0;
    this.simProgress = 0;
    this.animFrameId = null;
    this.watchImg = new Image();
    this.watchImg.src = '/images/hero_gshock.jpg';
  }

  init() {
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.resize();

    window.addEventListener('resize', () => this.resize());

    // Bind UI buttons
    const modeButtons = document.querySelectorAll('.test-mode-btn');
    modeButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-mode');
        this.setMode(mode);
        audio.playClick();
      });
    });

    const triggerBtn = document.getElementById('triggerTestBtn');
    if (triggerBtn) {
      triggerBtn.addEventListener('click', () => {
        this.runSimulation();
      });
    }

    this.renderLoop();
  }

  resize() {
    if (!this.canvas) return;
    const rect = this.canvas.getBoundingClientRect();
    this.canvas.width = rect.width * window.devicePixelRatio;
    this.canvas.height = rect.height * window.devicePixelRatio;
    this.ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    this.width = rect.width;
    this.height = rect.height;
  }

  setMode(mode) {
    this.currentMode = mode;
    document.querySelectorAll('.test-mode-btn').forEach((btn) => {
      if (btn.getAttribute('data-mode') === mode) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    // Update telemetry HUD labels
    const modeLabel = document.getElementById('simCurrentModeLabel');
    if (modeLabel) {
      modeLabel.innerText = mode.toUpperCase() + ' TEST ACTIVE';
    }
  }

  runSimulation() {
    if (this.isSimulating) return;
    this.isSimulating = true;
    this.simProgress = 0;
    this.particles = [];
    this.shockwaves = [];

    audio.playImpact();

    const triggerBtn = document.getElementById('triggerTestBtn');
    if (triggerBtn) triggerBtn.disabled = true;

    // Trigger telemetry readout pulse
    const gForceVal = document.getElementById('simGForceVal');
    const integrityVal = document.getElementById('simIntegrityVal');

    if (this.currentMode === 'drop') {
      this.impactForce = 120; // 120G
      if (gForceVal) gForceVal.innerText = '120.4 G';
      if (integrityVal) integrityVal.innerText = '100% NOMINAL';
    } else if (this.currentMode === 'hydraulic') {
      this.impactForce = 200; // 20 Tons
      if (gForceVal) gForceVal.innerText = '20.0 TONS';
      if (integrityVal) integrityVal.innerText = '100% INTACT';
    } else if (this.currentMode === 'pressure') {
      this.impactForce = 200; // 200m depth
      if (gForceVal) gForceVal.innerText = '20.0 BAR';
      if (integrityVal) integrityVal.innerText = 'HERMETIC SEAL';
    } else if (this.currentMode === 'freeze') {
      this.impactForce = -20;
      if (gForceVal) gForceVal.innerText = '-20.0 °C';
      if (integrityVal) integrityVal.innerText = 'OPERATIONAL';
    }

    // Spawn Particles & Shockwaves
    const centerX = this.width / 2;
    const centerY = this.height / 2 + 30;

    for (let i = 0; i < 40; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 6 + 2;
      this.particles.push({
        x: centerX,
        y: centerY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: Math.random() * 3 + 1,
        color: this.currentMode === 'freeze' ? '#00f0ff' : this.currentMode === 'pressure' ? '#0099ff' : '#ff5500',
        alpha: 1,
        life: 1
      });
    }

    for (let i = 0; i < 3; i++) {
      this.shockwaves.push({
        x: centerX,
        y: centerY,
        radius: 10 + i * 15,
        maxRadius: 160,
        alpha: 0.8 - i * 0.2,
        color: this.currentMode === 'freeze' ? 'rgba(0, 240, 255,' : 'rgba(255, 85, 0,'
      });
    }

    setTimeout(() => {
      this.isSimulating = false;
      if (triggerBtn) triggerBtn.disabled = false;
    }, 2000);
  }

  renderLoop() {
    if (!this.ctx) return;
    this.ctx.clearRect(0, 0, this.width, this.height);

    const centerX = this.width / 2;
    const centerY = this.height / 2;

    const isLight = document.documentElement.getAttribute('data-theme') === 'light';

    // 1. Draw Grid Background
    this.ctx.strokeStyle = isLight ? 'rgba(0, 0, 0, 0.06)' : 'rgba(255, 255, 255, 0.05)';
    this.ctx.lineWidth = 1;
    const gridSize = 30;
    for (let x = 0; x < this.width; x += gridSize) {
      this.ctx.beginPath();
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, this.height);
      this.ctx.stroke();
    }
    for (let y = 0; y < this.height; y += gridSize) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(this.width, y);
      this.ctx.stroke();
    }

    // 2. Draw Watch Object in Center
    const watchSize = 200;
    let shakeX = 0;
    let shakeY = 0;

    if (this.isSimulating) {
      shakeX = (Math.random() - 0.5) * 8;
      shakeY = (Math.random() - 0.5) * 8;
    }

    if (this.watchImg.complete && this.watchImg.naturalWidth > 0) {
      this.ctx.save();
      this.ctx.translate(centerX + shakeX, centerY + shakeY);
      
      // Glow behind watch
      const glowGrad = this.ctx.createRadialGradient(0, 0, 10, 0, 0, 120);
      if (this.currentMode === 'freeze') {
        glowGrad.addColorStop(0, 'rgba(0, 240, 255, 0.3)');
      } else {
        glowGrad.addColorStop(0, 'rgba(255, 85, 0, 0.25)');
      }
      glowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      this.ctx.fillStyle = glowGrad;
      this.ctx.beginPath();
      this.ctx.arc(0, 0, 120, 0, Math.PI * 2);
      this.ctx.fill();

      this.ctx.drawImage(
        this.watchImg,
        -watchSize / 2,
        -watchSize / 2,
        watchSize,
        watchSize
      );
      this.ctx.restore();
    }

    // 3. Draw Shockwaves
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.radius += 3.5;
      sw.alpha -= 0.015;

      if (sw.alpha > 0) {
        this.ctx.save();
        this.ctx.beginPath();
        this.ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        this.ctx.strokeStyle = `${sw.color} ${sw.alpha})`;
        this.ctx.lineWidth = 2.5;
        this.ctx.stroke();
        this.ctx.restore();
      }
    }

    // 4. Draw Debris & Spark Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.96;
      p.vy *= 0.96;
      p.alpha -= 0.02;

      if (p.alpha > 0) {
        this.ctx.save();
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        this.ctx.fillStyle = p.color;
        this.ctx.globalAlpha = p.alpha;
        this.ctx.shadowBlur = 10;
        this.ctx.shadowColor = p.color;
        this.ctx.fill();
        this.ctx.restore();
      }
    }

    // 5. Draw Crosshair Overlays
    this.ctx.strokeStyle = 'rgba(0, 240, 255, 0.4)';
    this.ctx.lineWidth = 1;
    this.ctx.beginPath();
    this.ctx.arc(centerX, centerY, 130, 0, Math.PI * 2);
    this.ctx.stroke();

    this.ctx.beginPath();
    this.ctx.moveTo(centerX - 140, centerY);
    this.ctx.lineTo(centerX - 120, centerY);
    this.ctx.moveTo(centerX + 120, centerY);
    this.ctx.lineTo(centerX + 140, centerY);
    this.ctx.moveTo(centerX, centerY - 140);
    this.ctx.lineTo(centerX, centerY - 120);
    this.ctx.moveTo(centerX, centerY + 120);
    this.ctx.lineTo(centerX, centerY + 140);
    this.ctx.stroke();

    this.animFrameId = requestAnimationFrame(() => this.renderLoop());
  }
}
