import React, { useEffect, useRef, useState } from 'react';
import { SkipForward, VolumeX } from 'lucide-react';

const PLAYLIST = [
  { src: '/audio/aerovex-theme.mp3', label: '01' },
  { src: '/audio/aerovex-track2.mp3', label: '02' },
];

export default function AudioToggle() {
  const [playing, setPlaying] = useState(false);
  const [trackIdx, setTrackIdx] = useState(0);
  const audioRef = useRef(null);
  const trackIdxRef = useRef(0);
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

  const playTrack = async (index) => {
    const el = audioRef.current;
    if (!el) return false;
    const next = (index + PLAYLIST.length) % PLAYLIST.length;
    trackIdxRef.current = next;
    setTrackIdx(next);
    if (!el.src.endsWith(PLAYLIST[next].src)) {
      el.src = PLAYLIST[next].src;
      el.load();
    }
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
    const el = new Audio(PLAYLIST[0].src);
    el.volume = 0;
    audioRef.current = el;

    const onEnded = () => {
      if (!mutedByUserRef.current) playTrack(trackIdxRef.current + 1);
    };
    el.addEventListener('ended', onEnded);

    const onTrigger = async () => {
      if (mutedByUserRef.current || !el.paused) return;
      const ok = await playTrack(trackIdxRef.current);
      if (ok) cleanupTriggers();
    };
    const cleanupTriggers = () => {
      window.removeEventListener('scroll', onTrigger);
      window.removeEventListener('pointerdown', onTrigger);
      window.removeEventListener('keydown', onTrigger);
    };

    window.addEventListener('scroll', onTrigger, { passive: true });
    window.addEventListener('pointerdown', onTrigger, { passive: true });
    window.addEventListener('keydown', onTrigger, { passive: true });

    return () => {
      cleanupTriggers();
      el.removeEventListener('ended', onEnded);
      clearInterval(el._fadeTimer);
      el.pause();
    };
  }, []);

  const toggleAudio = async (e) => {
    e.stopPropagation();
    const el = audioRef.current;
    if (!el) return;
    if (playing) {
      mutedByUserRef.current = true;
      fadeTo(el, 0);
      setPlaying(false);
    } else {
      mutedByUserRef.current = false;
      await playTrack(trackIdxRef.current);
    }
  };

  const skipTrack = async (e) => {
    e.stopPropagation();
    mutedByUserRef.current = false;
    await playTrack(trackIdxRef.current + 1);
  };

  return (
    <div className="audio-pill-group">
      <button
        type="button"
        className={playing ? 'audio-pill is-playing' : 'audio-pill'}
        onClick={toggleAudio}
        aria-pressed={playing}
        title={playing ? 'Mute soundtrack' : 'Play soundtrack'}
      >
        {playing ? (
          <span className="eq-bars" aria-hidden="true"><i /><i /><i /><i /></span>
        ) : (
          <VolumeX size={14} />
        )}
        <span>{playing ? `TRK ${PLAYLIST[trackIdx].label}` : 'SOUND OFF'}</span>
      </button>
      <button
        type="button"
        className="audio-skip-btn"
        onClick={skipTrack}
        title="Next track"
        aria-label="Next track"
      >
        <SkipForward size={13} />
      </button>
    </div>
  );
}
