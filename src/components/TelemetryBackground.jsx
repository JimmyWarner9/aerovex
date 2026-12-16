import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const BRAND_LETTERS = ['A', 'E', 'R', 'O', 'V', 'E', 'X'];

export default function TelemetryBackground() {
  const wrapRef = useRef(null);
  const gridRef = useRef(null);
  const spotRef = useRef(null);
  const wordRef = useRef(null);
  const scanRef = useRef(null);
  const [altitude, setAltitude] = useState(120);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      if (!reduced) {
        gsap.from('.bg-col-line', {
          scaleY: 0, transformOrigin: 'top center', duration: 1.2, stagger: 0.08, ease: 'power3.out',
        });
        gsap.from('.bg-word-char', {
          y: 90, opacity: 0, duration: 1.15, stagger: 0.07, ease: 'power4.out',
        });
        gsap.to('.bg-orb-a', { x: '12vw', y: '8vh', scale: 1.15, duration: 9, repeat: -1, yoyo: true, ease: 'sine.inOut' });
        gsap.to('.bg-orb-b', { x: '-10vw', y: '-6vh', scale: 0.9, duration: 11, repeat: -1, yoyo: true, ease: 'sine.inOut' });
        gsap.to(gridRef.current, { backgroundPosition: '64px 64px', duration: 12, repeat: -1, ease: 'none' });
        gsap.fromTo(scanRef.current, { y: '-8vh', opacity: 0 }, {
          y: '108vh', duration: 7.5, repeat: -1, ease: 'none',
          keyframes: [{ opacity: 0, duration: 0 }, { opacity: 0.45, duration: 1 }, { opacity: 0.45, duration: 5.5 }, { opacity: 0, duration: 1 }],
        });
      }

      ScrollTrigger.create({
        trigger: document.documentElement,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          setAltitude(Math.round(120 - self.progress * 114));
          if (!reduced && wordRef.current) {
            gsap.set(wordRef.current, {
              y: -self.progress * 140,
              scale: 1 + self.progress * 0.14,
              opacity: Math.max(0.03, 0.11 - self.progress * 0.07),
            });
          }
        },
      });
    }, wrapRef);

    const gridX = !reduced ? gsap.quickTo(gridRef.current, 'x', { duration: 0.9, ease: 'power2.out' }) : null;
    const gridY = !reduced ? gsap.quickTo(gridRef.current, 'y', { duration: 0.9, ease: 'power2.out' }) : null;
    const wordX = !reduced ? gsap.quickTo(wordRef.current, 'x', { duration: 1.1, ease: 'power3.out' }) : null;
    const spotX = !reduced ? gsap.quickTo(spotRef.current, 'x', { duration: 0.55, ease: 'power2.out' }) : null;
    const spotY = !reduced ? gsap.quickTo(spotRef.current, 'y', { duration: 0.55, ease: 'power2.out' }) : null;

    const onMove = (e) => {
      if (reduced) return;
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      gridX?.(nx * -26);
      gridY?.(ny * -26);
      wordX?.(nx * 44);
      spotX?.(e.clientX - 240);
      spotY?.(e.clientY - 240);
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    return () => {
      ctx.revert();
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return (
    <div ref={wrapRef} className="telemetry-bg-layer" aria-hidden="true">
      <div className="bg-orb bg-orb-a" />
      <div className="bg-orb bg-orb-b" />
      <div ref={spotRef} className="bg-cursor-spot" />
      <div ref={gridRef} className="bg-moving-grid" />
      <div className="bg-col-lines">
        {.map((i) => <span key={i} className="bg-col-line" />)}
      </div>
      <div ref={wordRef} className="bg-kinetic-word">
        {BRAND_LETTERS.map((ch, idx) => <span key={idx} className="bg-word-char">{ch}</span>)}
      </div>
      <div ref={scanRef} className="bg-scanline" />
      <div className="hud-tick" style={{ top: '15%', left: '2.5%' }}>ALT // {String(altitude).padStart(3, '0')}M</div>
      <div className="hud-tick" style={{ bottom: '12%', right: '2.5%' }}>UAV-01 // TELEMETRY ACTIVE</div>
    </div>
  );
}
