import { useEffect, useRef, useState } from 'react';
import { Music, SlidersHorizontal, Volume2, VolumeX } from 'lucide-react';

interface AudioControlsProps {
  musicEnabled: boolean;
  soundEnabled: boolean;
  musicVolume?: number;
  soundVolume?: number;
  onToggleMusic: () => void;
  onToggleSound: () => void;
  onChangeMusicVolume?: (vol: number) => void;
  onChangeSoundVolume?: (vol: number) => void;
  compact?: boolean;
}

export function AudioControls({
  musicEnabled,
  soundEnabled,
  musicVolume = 0.75,
  soundVolume = 0.85,
  onToggleMusic,
  onToggleSound,
  onChangeMusicVolume,
  onChangeSoundVolume,
  compact = false,
}: AudioControlsProps) {
  const [mixerOpen, setMixerOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!mixerOpen) return;
    const handleOutside = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setMixerOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMixerOpen(false);
    };
    window.addEventListener('pointerdown', handleOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      window.removeEventListener('pointerdown', handleOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [mixerOpen]);

  const musicPct = Math.round((musicEnabled ? musicVolume : 0) * 100);
  const sfxPct = Math.round((soundEnabled ? soundVolume : 0) * 100);

  return (
    <div ref={rootRef} className="relative flex items-center gap-1.5 sm:gap-2">
      <button
        type="button"
        onClick={onToggleMusic}
        aria-label={musicEnabled ? 'Mute background music' : 'Unmute background music'}
        aria-pressed={musicEnabled}
        className="storybook-btn flex items-center gap-1.5 rounded-xl border-[2.5px] border-[#241935] bg-[#fff9f2] px-2.5 sm:px-3 py-2 text-xs sm:text-sm font-bold text-[#241935] cursor-pointer whitespace-nowrap min-h-[44px]"
      >
        <Music
          className={`w-4 h-4 ${musicEnabled ? 'text-[#e53935]' : 'text-[#8b8299]'}`}
        />
        <span className={compact ? 'hidden md:inline' : ''}>
          {musicEnabled ? 'Music On' : 'Music Off'}
        </span>
      </button>

      <button
        type="button"
        onClick={onToggleSound}
        aria-label={soundEnabled ? 'Mute sound effects' : 'Unmute sound effects'}
        aria-pressed={soundEnabled}
        className="storybook-btn flex items-center gap-1.5 rounded-xl border-[2.5px] border-[#241935] bg-[#fff9f2] px-2.5 sm:px-3 py-2 text-xs sm:text-sm font-bold text-[#241935] cursor-pointer whitespace-nowrap min-h-[44px]"
      >
        {soundEnabled ? (
          <Volume2 className="w-4 h-4 text-[#1e88e5]" />
        ) : (
          <VolumeX className="w-4 h-4 text-[#8b8299]" />
        )}
        <span className={compact ? 'hidden md:inline' : ''}>
          {soundEnabled ? 'SFX On' : 'SFX Off'}
        </span>
      </button>

      {(onChangeMusicVolume || onChangeSoundVolume) && (
        <button
          type="button"
          onClick={() => setMixerOpen((v) => !v)}
          aria-label="Open audio volume controls"
          aria-expanded={mixerOpen}
          className="storybook-btn flex items-center justify-center rounded-xl border-[2.5px] border-[#241935] bg-[#fff9f2] px-2.5 py-2 text-[#241935] cursor-pointer min-h-[44px] min-w-[44px]"
          title="Audio Mixer"
        >
          <SlidersHorizontal className="w-4 h-4" />
        </button>
      )}

      {mixerOpen && (
        <div
          className="absolute right-0 top-[calc(100%+8px)] z-50 w-64 rounded-2xl border-[3px] border-[#1e1826] bg-[#fffaf4]/98 p-4 shadow-[0_14px_30px_rgba(0,0,0,0.3)] backdrop-blur-md animate-pop-in"
          role="dialog"
          aria-label="Audio Volume Controls"
        >
          <div className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#564c64] mb-3">
            Audio Mixer
          </div>

          {onChangeMusicVolume && (
            <div className="mb-3.5">
              <div className="flex items-center justify-between text-xs font-extrabold text-[#1e1826] mb-1.5">
                <span className="inline-flex items-center gap-1.5">
                  <Music className="w-3.5 h-3.5 text-[#e53935]" />
                  Music
                </span>
                <span className="tabular-nums text-[#564c64]">{musicPct}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={Math.round(musicVolume * 100)}
                onChange={(e) => onChangeMusicVolume(Number(e.target.value) / 100)}
                aria-label="Background music volume"
                className="w-full accent-[#e53935] cursor-pointer"
              />
            </div>
          )}

          {onChangeSoundVolume && (
            <div>
              <div className="flex items-center justify-between text-xs font-extrabold text-[#1e1826] mb-1.5">
                <span className="inline-flex items-center gap-1.5">
                  <Volume2 className="w-3.5 h-3.5 text-[#1e88e5]" />
                  Sound Effects
                </span>
                <span className="tabular-nums text-[#564c64]">{sfxPct}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={Math.round(soundVolume * 100)}
                onChange={(e) => onChangeSoundVolume(Number(e.target.value) / 100)}
                aria-label="Sound effects volume"
                className="w-full accent-[#1e88e5] cursor-pointer"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
