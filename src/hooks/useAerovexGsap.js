import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function useAerovexGsap(activeId, reduced) {
  useEffect(() => {
    if (reduced) return;

    const cleanups = [];
    const ctx = gsap.context(() => {
      // 1. Magnetic CTA Buttons
      document.querySelectorAll('.btn').forEach((btn) => {
        const xTo = gsap.quickTo(btn, 'x', { duration: 0.35, ease: 'power3.out' });
        const yTo = gsap.quickTo(btn, 'y', { duration: 0.35, ease: 'power3.out' });
        const onMove = (e) => {
          const r = btn.getBoundingClientRect();
          xTo((e.clientX - (r.left + r.width / 2)) * 0.24);
          yTo((e.clientY - (r.top + r.height / 2)) * 0.24);
        };
        const onLeave = () => {
          gsap.to(btn, { x: 0, y: 0, duration: 0.75, ease: 'elastic.out(1, 0.4)' });
        };
        btn.addEventListener('pointermove', onMove);
        btn.addEventListener('pointerleave', onLeave);
        cleanups.push(() => {
          gsap.killTweensOf(btn, 'x,y');
          btn.removeEventListener('pointermove', onMove);
          btn.removeEventListener('pointerleave', onLeave);
        });
      });

      // 2. Staggered Section Heading & Spec Row Reveals
      gsap.utils.toArray('.section-block .section-title, .section-block .section-lead').forEach((el) => {
        gsap.from(el, {
          y: 28, opacity: 0, duration: 0.75, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 86%', once: true },
        });
      });

      const specRows = gsap.utils.toArray('.spec-row');
      if (specRows.length) {
        gsap.from(specRows, {
          y: 22, opacity: 0, duration: 0.6, stagger: 0.09, ease: 'power2.out',
          scrollTrigger: { trigger: '#specifications', start: 'top 76%', once: true },
        });
      }

      // 4. Scroll-Scrubbed Hero Exit
      const heroCopy = document.querySelector('#home .hero-grid > div:first-child');
      const heroStage = document.querySelector('#home .hero-viewport-reveal');
      if (heroCopy && heroStage) {
        gsap.to(heroCopy, {
          y: -55, opacity: 0.45, ease: 'none',
          scrollTrigger: { trigger: '#home', start: 'top top', end: 'bottom top', scrub: 1 },
        });
        gsap.to(heroStage, {
          y: -25, scale: 0.94, opacity: 0.7, ease: 'none',
          scrollTrigger: { trigger: '#home', start: 'top top', end: 'bottom top', scrub: 1 },
        });
      }

      // 5. Live Number Count-Ups
      document.querySelectorAll('.count-up').forEach((el) => {
        const finalText = el.textContent;
        cleanups.push(() => { el.textContent = finalText; });
        const target = Number(el.dataset.target || 0);
        const suffix = el.dataset.suffix || '';
        const pad = Number(el.dataset.pad || 0);
        const obj = { val: 0 };
        gsap.to(obj, {
          val: target,
          duration: 1.5,
          snap: { val: 1 },
          ease: 'power2.out',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          onUpdate: () => {
            const num = pad ? String(Math.round(obj.val)).padStart(pad, '0') : String(Math.round(obj.val));
            el.textContent = num + suffix;
          },
        });
      });
    });

    return () => {
      ctx.revert();
      cleanups.forEach((fn) => fn());
    };
  }, [reduced]);

  // 3. Synced 3D Explorer Panel Transitions on Hotspot / Tab Change
  useEffect(() => {
    if (reduced) return;
    const targets = document.querySelectorAll('.explorer-panel h3, .explorer-panel p, .signal-flow-box, .flow-pill');
    if (!targets.length) return;
    const transition = gsap.fromTo(
      targets,
      { y: 12, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.36, stagger: 0.03, ease: 'power2.out', overwrite: 'auto' }
    );
    return () => transition.revert();
  }, [activeId, reduced]);
}
