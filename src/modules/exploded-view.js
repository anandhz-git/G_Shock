/**
 * G-SHOCK EXPERIENCE - EXPLODED ANATOMY MODULE
 * Manages layer inspection, technical telemetry hotspots, and interactive breakdown.
 */

import { audio } from './audio.js';

export const explodedLayersData = [
  {
    id: 1,
    name: 'Sapphire Crystal Lens',
    sub: 'Non-Reflective Coated',
    desc: 'High-clarity synthetic sapphire with 9H Mohs hardness rating, impervious to deep scratches, rock abrasions, and extreme thermal shock.',
    specs: 'Hardness: 9 Mohs // AR Coating: Dual-sided // Impact Rating: 50J'
  },
  {
    id: 2,
    name: 'Forged Carbon Bezel',
    sub: 'Multi-layer Resin Matrix',
    desc: 'Lightweight forged carbon fiber blended with high-grade polyurethane armor to deflect direct kinetic impact away from the central housing.',
    specs: 'Tensile Strength: 780 MPa // Density: 1.45 g/cm³ // UV Stabilized'
  },
  {
    id: 3,
    name: 'Alpha-Gel Shock Absorbers',
    sub: 'Vibration Isolation Buffer',
    desc: 'Proprietary silicone-based Alpha-Gel dampeners placed at strategic stress points to disperse vibrational frequencies and drop shocks up to 100G.',
    specs: 'Damping Ratio: 0.88 // G-Force Limit: 100G // Temp Range: -30°C to +80°C'
  },
  {
    id: 4,
    name: 'Module (Calibre 5691)',
    sub: 'Tough Solar & Multi-Band 6',
    desc: 'Shock-isolated electronic core with solar charging panel, atomic radio time synchronization, and BLE smartphone link for microsecond precision.',
    specs: 'Accuracy: ±15 sec/mo // Solar Storage: 22 Months // RF Bands: 6 Global'
  },
  {
    id: 5,
    name: 'Titanium Caseback Plate',
    sub: 'Hermetic Screw-Lock Seal',
    desc: 'DLC-coated forged titanium rear plate sealed with synthetic fluororubber O-rings to deliver impervious 20-bar (200m) deep hydrostatic water resistance.',
    specs: 'Pressure: 20 BAR / 200M // Material: Grade 5 Titanium // DLC Coated'
  }
];

export class ExplodedViewManager {
  constructor() {
    this.activeLayerId = 1;
  }

  init() {
    const layerCards = document.querySelectorAll('.layer-item-card');
    const hotspotNodes = document.querySelectorAll('.hotspot-node');

    layerCards.forEach((card) => {
      card.addEventListener('click', () => {
        const id = parseInt(card.getAttribute('data-layer-id') || '1', 10);
        this.selectLayer(id);
        audio.playClick();
      });
    });

    hotspotNodes.forEach((node) => {
      node.addEventListener('click', () => {
        const id = parseInt(node.getAttribute('data-layer-id') || '1', 10);
        this.selectLayer(id);
        audio.playBeep();
      });
    });
  }

  selectLayer(id) {
    this.activeLayerId = id;

    // Update active states on cards
    document.querySelectorAll('.layer-item-card').forEach((card) => {
      const cardId = parseInt(card.getAttribute('data-layer-id') || '1', 10);
      if (cardId === id) {
        card.classList.add('active');
      } else {
        card.classList.remove('active');
      }
    });

    // Update hotspot nodes
    document.querySelectorAll('.hotspot-node').forEach((node) => {
      const nodeId = parseInt(node.getAttribute('data-layer-id') || '1', 10);
      if (nodeId === id) {
        node.classList.add('active');
      } else {
        node.classList.remove('active');
      }
    });

    // Animate stage zoom slightly toward active layer
    const stageImg = document.querySelector('.exploded-main-img');
    if (stageImg) {
      stageImg.style.transform = `scale(${1 + id * 0.02}) translateY(${(id - 3) * -5}px)`;
    }
  }
}
