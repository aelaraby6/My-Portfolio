import React, { useState } from 'react';
import { VolumeX } from 'lucide-react';
import { spaceMusic } from '../utils/spaceMusic';

export default function MusicToggle() {
  const [isPlaying, setIsPlaying] = useState(false);

  const handleToggle = async () => {
    try {
      const nextState = await spaceMusic.toggle();
      setIsPlaying(nextState);
    } catch {
      setIsPlaying(false);
    }
  };

  return (
    <button
      onClick={handleToggle}
      type="button"
      aria-pressed={isPlaying}
      aria-label={isPlaying ? 'Mute ambient music' : 'Play ambient music'}
      title={isPlaying ? 'Mute ambient music' : 'Play ambient music'}
      className={`relative flex items-center justify-center w-7 h-7 min-[360px]:w-8 min-[360px]:h-8 sm:w-9 sm:h-9 rounded-full border transition-all duration-200 focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none cursor-pointer ${
        isPlaying
          ? 'text-cyan-600 dark:text-cyan-300 bg-cyan-500/15 dark:bg-cyan-950/90 border-cyan-400/50 dark:border-cyan-500/50 shadow-[0_0_12px_rgba(56,189,248,0.28)]'
          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-cyan-300 bg-slate-200/60 dark:bg-slate-900/80 hover:bg-slate-300/70 dark:hover:bg-slate-800/90 border-slate-300/50 dark:border-slate-800/80'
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
        <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform duration-200" />
      )}
    </button>
  );
}
