import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

export default function AudioToggle() {
  const [playing, setPlaying] = useState(false);
  const [hasMp3, setHasMp3] = useState(false);
  const audioRef = useRef(null);
  const synthRef = useRef({ ctx: null, timer: null, master: null });

  useEffect(() => {
    fetch('/audio/aerovex-theme.mp3', { method: 'HEAD' })
      .then((r) => { if (r.ok && !r.headers.get('content-type')?.includes('text/html')) setHasMp3(true); })
      .catch(() => {});
    return () => {
      if (audioRef.current) audioRef.current.pause();
      if (synthRef.current.timer) clearInterval(synthRef.current.timer);
      if (synthRef.current.ctx) synthRef.current.ctx.close().catch(() => {});
    };
  }, []);

  const stopSynth = () => {
    const s = synthRef.current;
    if (s.timer) { clearInterval(s.timer); s.timer = null; }
    if (s.master && s.ctx) s.master.gain.setTargetAtTime(0.0001, s.ctx.currentTime, 0.1);
  };

  const startSynth = () => {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!synthRef.current.ctx) {
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.value = 0.0001;
      master.connect(ctx.destination);
      synthRef.current.ctx = ctx;
      synthRef.current.master = master;
    }
    const { ctx, master } = synthRef.current;
    ctx.resume();
    master.gain.setTargetAtTime(0.45, ctx.currentTime, 0.15);

    const notes = [110, 130.81, 164.81, 196, 220, 196, 164.81, 146.83];
    let step = 0;
    const playStep = () => {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const sub = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      osc.type = 'sawtooth';
      sub.type = 'triangle';
      osc.frequency.setValueAtTime(notes[step % notes.length] * 2, now);
      sub.frequency.setValueAtTime(notes[step % notes.length], now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1400, now);
      filter.frequency.exponentialRampToValueAtTime(360, now + 0.22);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.55, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(filter);
      sub.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      osc.start(now); sub.start(now);
      osc.stop(now + 0.25); sub.stop(now + 0.25);
      step += 1;
    };
    playStep();
    synthRef.current.timer = setInterval(playStep, 240);
  };

  const toggleAudio = () => {
    if (playing) {
      if (audioRef.current) audioRef.current.pause();
      stopSynth();
      setPlaying(false);
      return;
    }
    if (hasMp3) {
      if (!audioRef.current) {
        const el = new Audio('/audio/aerovex-theme.mp3');
        el.loop = true;
        el.volume = 0.35;
        audioRef.current = el;
      }
      audioRef.current.play().catch(() => startSynth());
    } else {
      startSynth();
    }
    setPlaying(true);
  };

  return (
    <button
      type="button"
      className={playing ? 'hotspot-chip active' : 'hotspot-chip'}
      onClick={toggleAudio}
      aria-pressed={playing}
    >
      {playing ? <Volume2 size={14} /> : <VolumeX size={14} />}
      <span>{playing ? 'AUDIO: ON' : 'AUDIO: OFF'}</span>
    </button>
  );
}
