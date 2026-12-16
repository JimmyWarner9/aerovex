import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function TelemetryBackground() {
  const wrapRef = useRef(null);
  const gridRef = useRef(null);
  const scanRef = useRef(null);
  const canvasRef = useRef(null);
  const [altitude, setAltitude] = useState(120);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      if (!reduced) {
        gsap.to(gridRef.current, { backgroundPosition: '64px 64px', duration: 9, repeat: -1, ease: 'none' });
        gsap.fromTo(scanRef.current, { y: '-10vh', opacity: 0 }, {
          y: '110vh', opacity: 0.55, duration: 7, repeat: -1, ease: 'none',
          keyframes: [{ opacity: 0, duration: 0 }, { opacity: 0.55, duration: 1 }, { opacity: 0.55, duration: 5 }, { opacity: 0, duration: 1 }]
        });
        gsap.to('.hud-tick', { y: -14, opacity: 0.65, duration: 3.5, stagger: 0.9, repeat: -1, yoyo: true, ease: 'sine.inOut' });
      }
      ScrollTrigger.create({
        trigger: document.documentElement,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          setAltitude(Math.round(120 - self.progress * 114));
          if (!reduced && gridRef.current) {
            gsap.set(gridRef.current, { opacity: 0.32 + self.progress * 0.25 });
          }
        },
      });
    }, wrapRef);

    const xTo = !reduced ? gsap.quickTo(gridRef.current, 'x', { duration: 0.8, ease: 'power2.out' }) : null;
    const yTo = !reduced ? gsap.quickTo(gridRef.current, 'y', { duration: 0.8, ease: 'power2.out' }) : null;
    const onMove = (e) => {
      if (!xTo || !yTo) return;
      xTo((e.clientX / window.innerWidth - 0.5) * -22);
      yTo((e.clientY / window.innerHeight - 0.5) * -22);
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    const canvas = canvasRef.current;
    const c = canvas?.getContext('2d');
    let rafId = 0;
    const resize = () => { if (canvas) { canvas.width = window.innerWidth; canvas.height = window.innerHeight; } };
    resize();
    window.addEventListener('resize', resize);

    const dots = Array.from({ length: 42 }, () => ({
      x: Math.random() * window.innerWidth, y: Math.random() * window.innerHeight,
      r: Math.random() * 1.6 + 0.5, vx: (Math.random() - 0.5) * 0.25, vy: -Math.random() * 0.3 - 0.08,
    }));

    const draw = () => {
      if (!c || !canvas) return;
      c.clearRect(0, 0, canvas.width, canvas.height);
      c.fillStyle = 'rgba(54, 139, 255, 0.38)';
      dots.forEach((d) => {
        if (!reduced) {
          d.x = (d.x + d.vx + canvas.width) % canvas.width;
          d.y = (d.y + d.vy + canvas.height) % canvas.height;
        }
        c.beginPath(); c.arc(d.x, d.y, d.r, 0, Math.PI * 2); c.fill();
      });
      if (!reduced) rafId = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      ctx.revert();
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div ref={wrapRef} className="telemetry-bg-layer" aria-hidden="true">
      <div ref={gridRef} className="bg-moving-grid" />
      <div ref={scanRef} className="bg-scanline" />
      <canvas ref={canvasRef} className="bg-particles" />
      <div className="hud-tick" style={{ top: '16%', left: '3%' }}>ALT // {String(altitude).padStart(3, '0')}M</div>
      <div className="hud-tick" style={{ top: '48%', right: '3%' }}>YAW // 004.2 DEG</div>
      <div className="hud-tick" style={{ bottom: '14%', left: '3%' }}>LINK // 2.4GHZ LOCKED</div>
    </div>
  );
}
