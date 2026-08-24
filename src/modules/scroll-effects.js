/**
 * G-SHOCK EXPERIENCE - SCROLL & TEXT ANIMATION ENGINE
 * Powers Lenis smooth momentum scrolling, GSAP ScrollTrigger reveals,
 * and kinetic cyber text scrambling/decoding.
 */

import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export class ScrollAnimationEngine {
  constructor() {
    this.lenis = null;
  }

  init() {
    // 1. Initialize Lenis Smooth Scrolling
    this.lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.5,
    });

    // Link Lenis with ScrollTrigger
    this.lenis.on('scroll', ScrollTrigger.update);

    gsap.ticker.add((time) => {
      this.lenis.raf(time * 1000);
    });

    gsap.ticker.lagSmoothing(0);

    // 2. Initialize Kinetic Text Scrambler
    this.initTextDecoders();

    // 3. Initialize Section Entrance Animations
    this.initScrollReveals();
  }

  /** Tactical Scramble Decoder effect */
  initTextDecoders() {
    const scrambleElements = document.querySelectorAll('[data-scramble]');
    const glyphs = '0123456789ABCDEF!@#$%&*<>[]{}//';

    scrambleElements.forEach((el) => {
      const originalText = el.getAttribute('data-scramble') || el.innerText;
      
      ScrollTrigger.create({
        trigger: el,
        start: 'top 85%',
        once: true,
        onEnter: () => {
          let iteration = 0;
          const maxIterations = originalText.length * 3;

          const interval = setInterval(() => {
            el.innerText = originalText
              .split('')
              .map((char, index) => {
                if (index < iteration / 3) {
                  return originalText[index];
                }
                if (char === ' ') return ' ';
                return glyphs[Math.floor(Math.random() * glyphs.length)];
              })
              .join('');

            if (iteration >= maxIterations) {
              clearInterval(interval);
              el.innerText = originalText;
            }

            iteration += 1;
          }, 25);
        }
      });
    });
  }

  /** GSAP ScrollTrigger Entrance Timelines */
  initScrollReveals() {
    // Reveal Cards
    gsap.utils.toArray('.heritage-card, .product-card, .tech-card').forEach((card) => {
      gsap.from(card, {
        scrollTrigger: {
          trigger: card,
          start: 'top 85%',
          toggleActions: 'play none none none',
        },
        y: 40,
        opacity: 0,
        duration: 0.8,
        ease: 'power3.out',
      });
    });

    // Section Titles
    gsap.utils.toArray('.section-header').forEach((header) => {
      gsap.from(header, {
        scrollTrigger: {
          trigger: header,
          start: 'top 85%',
        },
        y: 30,
        opacity: 0,
        duration: 0.7,
        ease: 'power2.out',
      });
    });

    // Animate Telemetry Numbers
    const counterElements = document.querySelectorAll('.counter-val');
    counterElements.forEach((counter) => {
      const target = parseFloat(counter.getAttribute('data-target') || '0');
      const suffix = counter.getAttribute('data-suffix') || '';
      
      ScrollTrigger.create({
        trigger: counter,
        start: 'top 90%',
        once: true,
        onEnter: () => {
          gsap.to({ val: 0 }, {
            val: target,
            duration: 1.5,
            ease: 'power2.out',
            onUpdate: function () {
              counter.innerText = Math.floor(this.targets()[0].val).toLocaleString() + suffix;
            }
          });
        }
      });
    });
  }
}
