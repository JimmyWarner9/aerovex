import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

export default function HeroVideoBackground() {
  const wrapRef = useRef(null);
  const videoRef = useRef(null);
  const [hasVideo, setHasVideo] = useState(false);

  useEffect(() => {
    fetch('/video/hero-bg.mp4', { method: 'HEAD' })
      .then((res) => {
        if (res.ok && !res.headers.get('content-type')?.includes('text/html')) {
          setHasVideo(true);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!hasVideo || !videoRef.current) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      gsap.set(videoRef.current, { opacity: 0.72, scale: 1.04 });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        videoRef.current,
        { scale: 1.18, opacity: 0 },
        { scale: 1.06, opacity: 0.72, duration: 1.6, ease: 'power3.out' }
      );
    }, wrapRef);

    const xTo = gsap.quickTo(videoRef.current, 'x', { duration: 0.9, ease: 'power3.out' });
    const yTo = gsap.quickTo(videoRef.current, 'y', { duration: 0.9, ease: 'power3.out' });

    const onMove = (e) => {
      const hero = wrapRef.current?.closest('section');
      if (!hero) return;
      const rect = hero.getBoundingClientRect();
      if (e.clientY > rect.bottom) return;
      xTo((e.clientX / rect.width - 0.5) * -28);
      yTo((e.clientY / rect.height - 0.5) * -20);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      ctx.revert();
      window.removeEventListener('pointermove', onMove);
    };
  }, [hasVideo]);

  if (!hasVideo) return null;

  return (
    <div ref={wrapRef} className="hero-video-wrap" aria-hidden="true">
      <video
        ref={videoRef}
        className="hero-video-el"
        src="/video/hero-bg.mp4"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
      />
      <div className="hero-video-vignette" />
    </div>
  );
}

