import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

export default function AudioToggle() {
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef(null);
  const synthRef = useRef({ ctx: null, timer: null, master: null });

  const stopSynth = () => {
    const s = synthRef.current;
    if (s.timer) { clearInterval(s.timer); s.timer = null; }
    if (s.master && s.ctx) {
      s.master.gain.setTargetAtTime(0.0001, s.ctx.currentTime, 0.15);
    }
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
    if (ctx.state === 'suspended') ctx.resume();
    master.gain.setTargetAtTime(0.14, ctx.currentTime, 0.25);

    const notes = [110, 130.81, 164.81, 196, 220, 196, 164.81, 146.83];
    let step = 0;
    const playStep = () => {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const sub = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      osc.type = 'sawtooth';
      sub.type = 'sine';
      osc.frequency.setValueAtTime(notes[step % notes.length] * 2, now);
      sub.frequency.setValueAtTime(notes[step % notes.length], now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(950, now);
      filter.frequency.exponentialRampToValueAtTime(280, now + 0.22);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.28, now + 0.02);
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
    synthRef.current.timer = setInterval(playStep, 260);
  };

  const toggleAudio = async () => {
    if (playing) {
      if (audioRef.current) audioRef.current.pause();
      stopSynth();
      setPlaying(false);
      return;
    }
    try {
      const res = await fetch('/audio/aerovex-theme.mp3', { method: 'HEAD' });
      const hasMp3 = res.ok && !res.headers.get('content-type')?.includes('text/html');
      if (hasMp3) {
        if (!audioRef.current) {
          const el = new Audio('/audio/aerovex-theme.mp3');
          el.loop = true;
          el.volume = 0.22;
          audioRef.current = el;
        }
        await audioRef.current.play();
      } else {
        startSynth();
      }
      setPlaying(true);
    } catch {
      startSynth();
      setPlaying(true);
    }
  };

  useEffect(() => () => {
    if (audioRef.current) audioRef.current.pause();
    stopSynth();
    if (synthRef.current.ctx) synthRef.current.ctx.close().catch(() => {});
  }, []);

  return (
    <button
      type="button"
      className={playing ? 'hotspot-chip active' : 'hotspot-chip'}
      onClick={toggleAudio}
      aria-pressed={playing}
      title={playing ? 'Mute background audio' : 'Play background audio'}
    >
      {playing ? <Volume2 size={14} /> : <VolumeX size={14} />}
      <span>{playing ? 'AUDIO: ON' : 'AUDIO: OFF'}</span>
    </button>
  );
}
