import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function FlightBackdrop() {
  const canvasRef = useRef(null);
  const ticksRef = useRef(null);
  const mouse = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d', { alpha: true });
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    const particles = Array.from({ length: 42 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: Math.random() * 1.3 + 0.35,
      speed: Math.random() * 0.00035 + 0.00012,
      alpha: Math.random() * 0.4 + 0.12,
    }));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onMove = (event) => {
      mouse.current.x = event.clientX / window.innerWidth - 0.5;
      mouse.current.y = event.clientY / window.innerHeight - 0.5;
    };

    const state = { grid: 0, scan: -80 };
    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const ox = mouse.current.x * 36;
      const oy = mouse.current.y * 22;
      const size = 72;
      const gx = (state.grid + ox) % size;
      const gy = (state.grid * 0.55 + oy) % size;
      ctx.strokeStyle = 'rgba(200, 208, 218, 0.055)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = -size + gx; x < width + size; x += size) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let y = -size + gy; y < height + size; y += size) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();

      const scanY = state.scan;
      const beam = ctx.createLinearGradient(0, scanY - 50, 0, scanY + 50);
      beam.addColorStop(0, 'rgba(54, 139, 255, 0)');
      beam.addColorStop(0.5, 'rgba(54, 139, 255, 0.16)');
      beam.addColorStop(1, 'rgba(54, 139, 255, 0)');
      ctx.fillStyle = beam;
      ctx.fillRect(0, scanY - 50, width, 100);

      particles.forEach((particle) => {
        ctx.fillStyle = `rgba(54, 139, 255, ${particle.alpha})`;
        ctx.beginPath();
        ctx.arc(particle.x * width + ox * 0.35, particle.y * height + oy * 0.25, particle.r, 0, Math.PI * 2);
        ctx.fill();
      });

      const vignette = ctx.createRadialGradient(width / 2, height * 0.45, height * 0.15, width / 2, height * 0.5, height * 0.9);
      vignette.addColorStop(0, 'rgba(8, 11, 18, 0)');
      vignette.addColorStop(1, 'rgba(8, 11, 18, 0.62)');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, width, height);
    };

    resize();
    draw();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove);

    const ctxGsap = gsap.context(() => {
      if (!reduce) {
        gsap.to(state, {
          grid: 72,
          duration: 16,
          repeat: -1,
          ease: 'none',
          onUpdate: draw,
        });
        gsap.to(state, {
          scan: () => window.innerHeight + 80,
          duration: 8.5,
          repeat: -1,
          ease: 'none',
          onUpdate: () => {
            particles.forEach((particle) => {
              particle.y -= particle.speed * 8;
              if (particle.y < -0.02) particle.y = 1.02;
            });
          },
        });
        gsap.to(ticksRef.current.children, {
          y: -10,
          opacity: 0.35,
          duration: 3.2,
          stagger: 0.4,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }
      ScrollTrigger.create({
        trigger: document.body,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          if (ticksRef.current) ticksRef.current.style.opacity = String(0.85 - self.progress * 0.45);
        },
      });
    });

    return () => {
      ctxGsap.revert();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return (
    <div className="flight-backdrop" aria-hidden="true">
      <canvas ref={canvasRef} />
      <div className="hud-ticks" ref={ticksRef}>
        <span>ALT 012.4</span>
        <span>YAW 184</span>
        <span>LINK OK</span>
      </div>
    </div>
  );
}
