import React, { useEffect, useRef, useState } from 'react';
import { VolumeX } from 'lucide-react';

export default function AudioToggle() {
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef(null);
  const mutedByUserRef = useRef(false);

  const fadeTo = (audio, target) => {
    clearInterval(audio._fadeTimer);
    audio._fadeTimer = setInterval(() => {
      const diff = target - audio.volume;
      if (Math.abs(diff) < 0.02) {
        audio.volume = target;
        clearInterval(audio._fadeTimer);
        if (target === 0) audio.pause();
      } else {
        audio.volume = Math.max(0, Math.min(1, audio.volume + diff * 0.2));
      }
    }, 40);
  };

  const getAudio = () => {
    if (!audioRef.current) {
      const el = new Audio('/audio/aerovex-theme.mp3');
      el.loop = true;
      el.volume = 0;
      audioRef.current = el;
    }
    return audioRef.current;
  };

  const tryStart = async () => {
    if (mutedByUserRef.current) return false;
    const el = getAudio();
    if (!el.paused) return true;
    try {
      await el.play();
      fadeTo(el, 0.35);
      setPlaying(true);
      return true;
    } catch {
      return false;
    }
  };

  useEffect(() => {
    const onTrigger = async () => {
      const ok = await tryStart();
      if (ok) cleanup();
    };
    const cleanup = () => {
      window.removeEventListener('scroll', onTrigger);
      window.removeEventListener('pointerdown', onTrigger);
      window.removeEventListener('keydown', onTrigger);
    };
    window.addEventListener('scroll', onTrigger, { passive: true });
    window.addEventListener('pointerdown', onTrigger, { passive: true });
    window.addEventListener('keydown', onTrigger, { passive: true });
    return () => {
      cleanup();
      if (audioRef.current) {
        clearInterval(audioRef.current._fadeTimer);
        audioRef.current.pause();
      }
    };
  }, []);

  const toggleAudio = async (e) => {
    e.stopPropagation();
    const el = getAudio();
    if (playing) {
      mutedByUserRef.current = true;
      fadeTo(el, 0);
      setPlaying(false);
    } else {
      mutedByUserRef.current = false;
      await tryStart();
    }
  };

  return (
    <button
      type="button"
      className={playing ? 'audio-pill is-playing' : 'audio-pill'}
      onClick={toggleAudio}
      aria-pressed={playing}
      title={playing ? 'Mute soundtrack' : 'Play soundtrack'}
    >
      {playing ? (
        <span className="eq-bars" aria-hidden="true">
          <i /><i /><i /><i />
        </span>
      ) : (
        <VolumeX size={14} />
      )}
      <span>{playing ? 'SOUND ON' : 'SOUND OFF'}</span>
    </button>
  );
}
