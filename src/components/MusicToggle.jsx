import React, { useState, useRef, useEffect } from 'react';
import { VolumeX } from 'lucide-react';
import { assetUrl } from '../utils/assetUrl';

const TARGET_VOLUME = 0.35;
const FADE_DURATION_MS = 450;

export default function MusicToggle() {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef(null);
  const fadeTimerRef = useRef(null);

  const clearFade = () => {
    if (fadeTimerRef.current) {
      clearInterval(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
  };

  const getAudio = () => {
    if (!audioRef.current) {
      const audio = new Audio(assetUrl('audio/bg-music.mp3'));
      audio.loop = true;
      audio.preload = 'none';
      audio.volume = 0;
      audioRef.current = audio;
    }
    return audioRef.current;
  };

  const fadeTo = (audio, target, onComplete) => {
    clearFade();
    const start = audio.volume;
    const diff = target - start;
    const steps = 18;
    const stepTime = FADE_DURATION_MS / steps;
    let currentStep = 0;

    fadeTimerRef.current = setInterval(() => {
      currentStep += 1;
      const progress = Math.min(1, currentStep / steps);
      audio.volume = Math.max(0, Math.min(1, start + diff * progress));

      if (progress >= 1) {
        clearFade();
        onComplete?.();
      }
    }, stepTime);
  };

  useEffect(() => {
    return () => {
      clearFade();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
        audioRef.current = null;
      }
    };
  }, []);

  const handleToggle = async () => {
    const audio = getAudio();

    if (isPlaying) {
      setIsPlaying(false);
      fadeTo(audio, 0, () => {
        audio.pause();
      });
      return;
    }

    try {
      await audio.play();
      setIsPlaying(true);
      fadeTo(audio, TARGET_VOLUME);
    } catch {
      setIsPlaying(false);
    }
  };

  return (
    <button
      onClick={handleToggle}
      type="button"
      aria-pressed={isPlaying}
      aria-label={isPlaying ? 'Mute music' : 'Play music'}
      title={isPlaying ? 'Mute music' : 'Play music'}
      className={`relative flex items-center justify-center w-7 h-7 min-[360px]:w-8 min-[360px]:h-8 sm:w-9 sm:h-9 rounded-full border transition-all duration-200 focus-visible:ring-2 focus-visible:ring-[#5674a8] focus-visible:outline-none cursor-pointer ${
        isPlaying
          ? 'text-[#162238] dark:text-[#eaeef3] bg-[#e8eef7] dark:bg-[#203252] border-[#c4d1e5] dark:border-[#3c547d] shadow-sm'
          : 'text-slate-600 dark:text-[#b2bfd4] hover:text-[#162238] dark:hover:text-[#eaeef3] bg-white/90 dark:bg-[#172035]/90 hover:bg-[#e8eef7] dark:hover:bg-[#203252]/80 border-slate-200/90 dark:border-[#2e3d59]/85 hover:border-[#cfd9e8] dark:hover:border-[#40567d]'
      }`}
    >
      {isPlaying ? (
        <span
          className="flex items-end justify-center gap-[2px] h-3.5 sm:h-4"
          aria-hidden="true"
        >
          <span className="w-[2px] rounded-full bg-current animate-eq-1" />
          <span className="w-[2px] rounded-full bg-current animate-eq-2" />
          <span className="w-[2px] rounded-full bg-current animate-eq-3" />
        </span>
      ) : (
        <VolumeX strokeWidth={1.65} className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform duration-200" />
      )}
    </button>
  );
}
