import React, { useEffect, useRef, useState } from 'react';
import { SkipForward, VolumeX } from 'lucide-react';

const PLAYLIST = [
  { src: '/audio/aerovex-theme.mp3', label: '01' },
  { src: '/audio/aerovex-track2.mp3', label: '02' },
  { src: '/audio/aerovex-track3.mp3', label: '03' },
];

export default function AudioToggle() {
  const [playing, setPlaying] = useState(false);
  const [trackIdx, setTrackIdx] = useState(0);
  const audioRef = useRef(null);
  const trackIdxRef = useRef(0);
  const requestRef = useRef(0);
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
    const request = ++requestRef.current;
    clearInterval(el._fadeTimer);
    const next = (index + PLAYLIST.length) % PLAYLIST.length;
    trackIdxRef.current = next;
    setTrackIdx(next);
    if (!el.src.endsWith(PLAYLIST[next].src)) {
      el.src = PLAYLIST[next].src;
      el.load();
    }
    try {
      await el.play();
      if (request !== requestRef.current || audioRef.current !== el) return false;
      fadeTo(el, 0.35);
      setPlaying(true);
      return true;
    } catch {
      if (request === requestRef.current) setPlaying(false);
      return false;
    }
  };

  useEffect(() => {
    const el = new Audio(PLAYLIST[0].src);
    el.volume = 0;
    el.preload = 'auto';
    audioRef.current = el;

    const onEnded = () => {
      if (!mutedByUserRef.current) playTrack(trackIdxRef.current + 1);
    };
    el.addEventListener('ended', onEnded);

    const cleanupTriggers = () => {
      window.removeEventListener('click', onTrigger, true);
      window.removeEventListener('pointerdown', onTrigger, true);
      window.removeEventListener('touchstart', onTrigger, true);
      window.removeEventListener('scroll', onTrigger);
      window.removeEventListener('keydown', onTrigger);
    };

    const onTrigger = async (event) => {
      // The corresponding React click handler owns playback for this gesture.
      if (event.target?.closest?.('.audio-pill-group')) {
        cleanupTriggers();
        return;
      }
      if (mutedByUserRef.current || !el.paused) return;
      const ok = await playTrack(trackIdxRef.current);
      if (ok) cleanupTriggers();
    };

    // Try immediate autoplay on page open; if blocked by browser policy, start on first click/tap/scroll
    playTrack(0).then((ok) => {
      if (!ok && audioRef.current === el && !mutedByUserRef.current) {
        window.addEventListener('click', onTrigger, { capture: true, passive: true });
        window.addEventListener('pointerdown', onTrigger, { capture: true, passive: true });
        window.addEventListener('touchstart', onTrigger, { capture: true, passive: true });
        window.addEventListener('scroll', onTrigger, { passive: true });
        window.addEventListener('keydown', onTrigger, { passive: true });
      }
    });

    return () => {
      requestRef.current += 1;
      audioRef.current = null;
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
      requestRef.current += 1;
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
        aria-label="Soundtrack"
        aria-pressed={playing}
        title={playing ? 'Mute soundtrack' : 'Play soundtrack'}
      >
        {playing ? (
          <span className="eq-bars" aria-hidden="true"><i /><i /><i /><i /></span>
        ) : (
          <VolumeX size={14} />
        )}
        <span>{playing ? `TRK ${PLAYLIST[trackIdx].label}/03` : 'SOUND OFF'}</span>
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
