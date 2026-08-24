/**
 * G-SHOCK EXPERIENCE - 3D WATCH INTERACTION & 360 ROTATOR
 * Handles mouse tilt parallax, light reflection glare, and drag rotation.
 */

import { audio } from './audio.js';

export class Watch3DController {
  constructor(stageSelector, imgSelector) {
    this.stage = document.querySelector(stageSelector);
    this.img = document.querySelector(imgSelector);
    this.isDragging = false;
    this.startX = 0;
    this.currentRotation = 0;
  }

  init() {
    if (!this.stage || !this.img) return;

    // Mouse tilt effect
    this.stage.addEventListener('mousemove', (e) => {
      if (this.isDragging) return;
      const rect = this.stage.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;

      const rotateX = (-y / rect.height) * 25;
      const rotateY = (x / rect.width) * 25;

      this.stage.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY + this.currentRotation}deg)`;
    });

    this.stage.addEventListener('mouseleave', () => {
      if (this.isDragging) return;
      this.stage.style.transform = `rotateX(0deg) rotateY(${this.currentRotation}deg)`;
    });

    // Drag to rotate in 360
    this.stage.addEventListener('mousedown', (e) => {
      this.isDragging = true;
      this.startX = e.clientX;
      audio.playClick();
    });

    window.addEventListener('mousemove', (e) => {
      if (!this.isDragging) return;
      const deltaX = e.clientX - this.startX;
      this.currentRotation += deltaX * 0.4;
      this.startX = e.clientX;
      this.stage.style.transform = `rotateY(${this.currentRotation}deg)`;
    });

    window.addEventListener('mouseup', () => {
      if (this.isDragging) {
        this.isDragging = false;
      }
    });

    // Touch support for mobile
    this.stage.addEventListener('touchstart', (e) => {
      this.isDragging = true;
      this.startX = e.touches[0].clientX;
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
      if (!this.isDragging) return;
      const deltaX = e.touches[0].clientX - this.startX;
      this.currentRotation += deltaX * 0.5;
      this.startX = e.touches[0].clientX;
      this.stage.style.transform = `rotateY(${this.currentRotation}deg)`;
    }, { passive: true });

    window.addEventListener('touchend', () => {
      this.isDragging = false;
    });
  }
}
