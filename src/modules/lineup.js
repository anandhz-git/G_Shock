/**
 * G-SHOCK EXPERIENCE - PRODUCT LINEUP & SPECS MODULE
 * Manages category filtering, 3D card tilts, and quick specs inspection.
 */

import { audio } from './audio.js';

export const productsData = [
  {
    id: 'gwg-b1000',
    category: 'master-of-g',
    name: 'MUDMASTER GWG-B1000',
    code: 'FLAGSHIP // LAND BEAST',
    price: '$800',
    image: '/images/hero_gshock.jpg',
    desc: 'Equipped with forged carbon bezel parts and triple sensors (Altimeter, Barometer, Compass) engineered to conquer mud, dust, and rubble.',
    tag: 'TRIPLE SENSOR',
    specs: {
      waterResist: '200M / 20 BAR',
      solar: 'Tough Solar',
      connectivity: 'Bluetooth + Radio',
      weight: '110g'
    }
  },
  {
    id: 'ga-2100',
    category: 'carbon-core',
    name: 'CASIOAK GA-2100-1A1',
    code: 'OCTAGONAL // STEALTH',
    price: '$120',
    image: '/images/casioak_stealth.jpg',
    desc: 'The iconic minimalist octagonal bezel with ultra-slim 11.8mm carbon core guard case. Stealth blackout design with high-rigidity resin.',
    tag: 'ULTRA SLIM 11.8MM',
    specs: {
      waterResist: '200M / 20 BAR',
      solar: '3-Year Battery',
      connectivity: 'Analog-Digital Quartz',
      weight: '51g'
    }
  },
  {
    id: 'gmw-b5000',
    category: 'full-metal',
    name: 'FULL METAL GMW-B5000D',
    code: 'ORIGIN // STAINLESS STEEL',
    price: '$550',
    image: '/images/metal_square.jpg',
    desc: 'The direct descendant of the original 1983 DW-5000C, evolved into full solid stainless steel with fine resin shock dampening buffer.',
    tag: 'ALL-STEEL ORIGIN',
    specs: {
      waterResist: '200M / 20 BAR',
      solar: 'Tough Solar',
      connectivity: 'Bluetooth + MultiBand 6',
      weight: '167g'
    }
  },
  {
    id: 'mrg-b2000',
    category: 'luxury',
    name: 'MR-G B2000 TITANIUM',
    code: 'MASTER CRAFT // JAPAN',
    price: '$3,000',
    image: '/images/mrg_titanium.jpg',
    desc: 'Peak luxury G-Shock handcrafted in Yamagata, Japan. Deep-layer hardened titanium, Sallaz mirror polish, and traditional Japanese armor accents.',
    tag: 'SALLAZ POLISHED',
    specs: {
      waterResist: '200M / 20 BAR',
      solar: 'Tough Solar',
      connectivity: 'GPS + Radio + BLE',
      weight: '150g'
    }
  }
];

export class ProductLineupManager {
  constructor() {
    this.activeFilter = 'all';
  }

  init() {
    const filterTabs = document.querySelectorAll('.filter-tab');
    filterTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const filter = tab.getAttribute('data-filter');
        this.setFilter(filter);
        audio.playClick();
      });
    });

    // 3D Card Hover Tilt
    this.initCardTilt();
  }

  setFilter(filter) {
    this.activeFilter = filter;

    document.querySelectorAll('.filter-tab').forEach((tab) => {
      if (tab.getAttribute('data-filter') === filter) {
        tab.classList.add('active');
      } else {
        tab.classList.remove('active');
      }
    });

    const cards = document.querySelectorAll('.product-card');
    cards.forEach((card) => {
      const category = card.getAttribute('data-category');
      if (filter === 'all' || category === filter) {
        card.style.display = 'flex';
      } else {
        card.style.display = 'none';
      }
    });
  }

  initCardTilt() {
    const cards = document.querySelectorAll('.product-card');
    cards.forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        card.style.transform = `perspective(1000px) rotateX(${-y * 0.05}deg) rotateY(${x * 0.05}deg) translateY(-8px)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)';
      });
    });
  }
}
