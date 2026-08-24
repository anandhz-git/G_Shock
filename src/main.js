/**
 * G-SHOCK EXPERIENCE - MAIN APPLICATION CONTROLLER
 */

import { audio } from './modules/audio.js';
import { ScrollAnimationEngine } from './modules/scroll-effects.js';
import { Watch3DController } from './modules/watch-360.js';
import { ExplodedViewManager } from './modules/exploded-view.js';
import { ShockSimulator } from './modules/shock-simulator.js';
import { ProductLineupManager } from './modules/lineup.js';
import { CustomizerStudio } from './modules/customizer.js';
import { createIcons, icons } from 'lucide';

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize Lucide Icons
  createIcons({ icons });

  // 2. Initialize Core Modules
  const scrollEngine = new ScrollAnimationEngine();
  scrollEngine.init();

  const hero3D = new Watch3DController('.hero-watch-stage', '#heroBaseImg');
  hero3D.init();

  const explodedMgr = new ExplodedViewManager();
  explodedMgr.init();

  const simulator = new ShockSimulator('shockCanvas');
  simulator.init();

  const lineup = new ProductLineupManager();
  lineup.init();

  const customizer = new CustomizerStudio('customizerCanvas');
  customizer.init();

  // 3. Audio Mute Toggle Button
  const audioBtn = document.getElementById('audioToggleBtn');
  if (audioBtn) {
    audioBtn.addEventListener('click', () => {
      const isMuted = audio.toggleMute();
      audioBtn.classList.toggle('active', !isMuted);
      const icon = audioBtn.querySelector('i');
      if (icon) {
        icon.setAttribute('data-lucide', isMuted ? 'volume-x' : 'volume-2');
        createIcons({ icons });
      }
      if (!isMuted) audio.playBeep();
    });
  }

  // 4. Backlight / Illuminator Button Toggle
  const illuminatorBtn = document.getElementById('illuminatorBtn');
  if (illuminatorBtn) {
    illuminatorBtn.addEventListener('click', () => {
      const isActive = document.body.classList.toggle('illuminator-active');
      illuminatorBtn.classList.toggle('active', isActive);
      audio.playIlluminatorChirp();
    });
  }

  // 5. Theme Toggle Logic (Light / Dark)
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const mobileThemeToggleBtn = document.getElementById('mobileThemeToggleBtn');
  const themeIcon = document.getElementById('themeIcon');
  const themeLabel = document.getElementById('themeLabel');

  const applyTheme = (theme) => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('gshock_theme', theme);

    const isLight = theme === 'light';
    if (themeIcon) {
      themeIcon.setAttribute('data-lucide', isLight ? 'moon' : 'sun');
    }
    if (themeLabel) {
      themeLabel.innerText = isLight ? 'DARK [T]' : 'LIGHT [T]';
    }
    createIcons({ icons });

    customizer?.renderWatch?.();
    simulator?.resize?.();
  };

  const savedTheme = localStorage.getItem('gshock_theme') || 'dark';
  applyTheme(savedTheme);

  const toggleTheme = () => {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
    const nextTheme = currentTheme === 'light' ? 'dark' : 'light';
    applyTheme(nextTheme);
    audio.playClick();
  };

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', toggleTheme);
  }
  if (mobileThemeToggleBtn) {
    mobileThemeToggleBtn.addEventListener('click', toggleTheme);
  }

  // 6. Header Scroll Effect
  const header = document.querySelector('.tactical-header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header?.classList.add('scrolled');
    } else {
      header?.classList.remove('scrolled');
    }
  });

  // 7. Live Telemetry Clock (UTC + Local Time)
  const clockEl = document.getElementById('hudLiveClock');
  if (clockEl) {
    const updateClock = () => {
      const now = new Date();
      const timeStr = now.toLocaleTimeString('en-US', { hour12: false });
      clockEl.innerText = `${timeStr} UTC+0`;
    };
    updateClock();
    setInterval(updateClock, 1000);
  }

  // 8. Global Keyboard Shortcuts
  window.addEventListener('keydown', (e) => {
    // 'L' key for illuminator light
    if (e.key.toLowerCase() === 'l') {
      illuminatorBtn?.click();
    }
    // 'T' key for theme toggle
    if (e.key.toLowerCase() === 't') {
      themeToggleBtn?.click();
    }
    // 'M' key for mute audio
    if (e.key.toLowerCase() === 'm') {
      audioBtn?.click();
    }
  });

  // 8. Mobile Navigation Drawer Toggle
  const mobileToggle = document.getElementById('mobileMenuToggle');
  const mobileDrawer = document.getElementById('mobileNavDrawer');
  const menuIcon = document.getElementById('menuIcon');

  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.toggle('open');
      if (menuIcon) {
        menuIcon.setAttribute('data-lucide', isOpen ? 'x' : 'menu');
        createIcons({ icons });
      }
      audio.playClick();
    });

    // Close on link click
    mobileDrawer.querySelectorAll('.mobile-nav-link').forEach((link) => {
      link.addEventListener('click', () => {
        mobileDrawer.classList.remove('open');
        if (menuIcon) {
          menuIcon.setAttribute('data-lucide', 'menu');
          createIcons({ icons });
        }
        audio.playClick();
      });
    });
  }

  // 9. General Button Click Sounds
  document.querySelectorAll('button, a.tactical-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      audio.playClick();
    });
  });
});
