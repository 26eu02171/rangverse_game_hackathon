import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import welcomeHeroBg from '../assets/images/welcome_hero_bg.jpg';
import {
  RAINBOW_MILESTONES,
  TOTAL_GAMES,
  computeEarnedColours,
} from '../game/config';
import type { RangProgress } from '../game/types';
import { HeroMascot, RainbowSwatch, RangverseLogo, ShadowCharacter } from './Artwork';
import { AudioControls } from './AudioControls';
import { FestivalParticlesCanvas } from './FestivalParticlesCanvas';
import { RainbowWorldCanvas } from './RainbowWorldCanvas';

interface WelcomeScreenProps {
  progress: RangProgress;
  onEnterWorld: () => void;
  onToggleMusic: () => void;
  onToggleSound: () => void;
  onChangeMusicVolume?: (vol: number) => void;
  onChangeSoundVolume?: (vol: number) => void;
}

export function WelcomeScreen({
  progress,
  onEnterWorld,
  onToggleMusic,
  onToggleSound,
  onChangeMusicVolume,
  onChangeSoundVolume,
}: WelcomeScreenProps) {
  const allRestored = progress.completedActivities.length === TOTAL_GAMES;
  const earnedSet = new Set(computeEarnedColours(progress.completedActivities));
  const revealedSet = new Set(progress.restoredColours);
  const isReturning = progress.completedActivities.length > 0;
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onEnterWorld();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onEnterWorld]);

  return (
    <div
      className="relative min-h-screen w-full overflow-hidden flex flex-col bg-[#221d29]"
      onPointerMove={(e) => {
        const nx = (e.clientX / window.innerWidth - 0.5) * -14;
        const ny = (e.clientY / window.innerHeight - 0.5) * -10;
        setParallax({ x: nx, y: ny });
      }}
    >
      <div className="fixed inset-0 z-0 overflow-hidden">
        <RainbowWorldCanvas
          src={welcomeHeroBg}
          restoredColours={progress.restoredColours}
          parallaxOffset={parallax}
          alt="Illustrated Indian Holi festival street transforming from rich monochrome into vibrant rainbow colours"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              progress.restoredColours.length > 0
                ? 'radial-gradient(circle at 50% 42%, rgba(255,250,244,0.2) 0%, rgba(24,18,32,0.44) 100%)'
                : 'radial-gradient(circle at 50% 42%, rgba(245,243,247,0.16) 0%, rgba(22,19,28,0.52) 100%)',
          }}
        />
      </div>

      <FestivalParticlesCanvas
        restoredColours={progress.restoredColours}
        className="fixed inset-0 z-[1]"
        showBirds
      />

      <header className="relative z-10 flex items-center justify-between px-4 sm:px-8 pt-4 sm:pt-5">
        <div className="flex items-center gap-2 rounded-full bg-[#fffaf4]/92 px-4 py-1.5 border-2 border-[#1e1826] shadow-md backdrop-blur-md">
          <span className="text-xs font-extrabold tracking-wide uppercase text-[#1e1826] tabular-nums">
            Level {Math.min(TOTAL_GAMES, progress.completedActivities.length + 1)}/{TOTAL_GAMES} · {progress.completedChapters.length}/7 Chapters
          </span>
        </div>
        <AudioControls
          musicEnabled={progress.musicEnabled}
          soundEnabled={progress.soundEnabled}
          musicVolume={progress.musicVolume}
          soundVolume={progress.soundVolume}
          onToggleMusic={onToggleMusic}
          onToggleSound={onToggleSound}
          onChangeMusicVolume={onChangeMusicVolume}
          onChangeSoundVolume={onChangeSoundVolume}
        />
      </header>

      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-6 sm:py-8">
        <div className="w-full max-w-5xl flex flex-col items-center text-center">
          <div className="rounded-3xl bg-[#fffaf4]/88 border-[3px] border-[#1e1826]/90 px-6 sm:px-10 py-3.5 shadow-[0_14px_34px_rgba(0,0,0,0.28)] backdrop-blur-md">
            <RangverseLogo restoredColours={progress.restoredColours} />
            <p className="mt-1 font-display text-base sm:text-xl font-semibold text-[#1e1826]">
              Seven Levels. Seven Colours. Seven Chapters of Holi.
            </p>
          </div>

          <div className="mt-5 w-full grid grid-cols-1 lg:grid-cols-[200px_1fr_200px] items-center gap-4">
            <div className="hidden lg:flex justify-center animate-float-gentle">
              <HeroMascot
                restoredColours={progress.restoredColours}
                size={186}
                cheering={allRestored}
              />
            </div>

            <div className="rounded-3xl bg-[#fffaf4]/94 border-[3.5px] border-[#1e1826] p-5 sm:p-6 shadow-[0_18px_40px_rgba(0,0,0,0.34)] backdrop-blur-md">
              <div className="text-xs font-extrabold tracking-[0.16em] uppercase text-[#564c64]">
                {allRestored ? 'Rainbow Restored!' : 'A 7-Level Cultural Adventure'}
              </div>
              <p className="mt-2 text-sm sm:text-base font-semibold leading-relaxed text-[#1e1826]">
                {allRestored
                  ? 'You completed all seven levels, read every storybook chapter, and banished the Colourless Shadow! Replay any level or revisit the illustrated Holi storybook.'
                  : 'The Colourless Shadow drained every colour from the village. Complete each level in order from Level 1 to Level 7 — every victory restores a rainbow colour and unlocks a new illustrated storybook chapter!'}
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
                {RAINBOW_MILESTONES.map((m) => {
                  const revealed = revealedSet.has(m.id);
                  const earnedOnly = !revealed && earnedSet.has(m.id);
                  return (
                    <div key={m.id} className="relative flex flex-col items-center">
                      <RainbowSwatch
                        colourId={m.id}
                        unlocked={revealed}
                        showLabel
                        size="md"
                      />
                      {earnedOnly && (
                        <span
                          className="absolute -top-1 -right-1 h-3 w-3 rounded-full border border-[#1e1826]"
                          style={{ backgroundColor: m.hex }}
                          title={`${m.name} earned — waiting for earlier colour(s)`}
                        />
                      )}
                    </div>
                  );
                })}
              </div>

              {isReturning && (
                <div className="mt-3 text-xs font-extrabold text-[#564c64] tabular-nums">
                  Progress: {progress.completedActivities.length} of {TOTAL_GAMES} levels · {progress.completedChapters.length} of 7 story chapters read
                </div>
              )}

              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={onEnterWorld}
                  className="storybook-btn inline-flex items-center gap-2 rounded-2xl border-[3px] border-[#1e1826] bg-[#1e1826] px-7 py-3.5 text-base font-extrabold text-white cursor-pointer"
                  style={
                    allRestored
                      ? {
                          background:
                            'linear-gradient(90deg, #e53935, #fb8c00, #2e9e5b, #1e88e5, #8e24aa)',
                        }
                      : progress.restoredColours.includes('red')
                        ? { backgroundColor: '#e53935' }
                        : undefined
                  }
                >
                  <span>{isReturning ? 'Return to Festival World' : 'Enter Festival World'}</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div
              className="hidden lg:flex justify-center animate-float-gentle"
              style={{ animationDelay: '0.8s' }}
            >
              <ShadowCharacter transformed={allRestored} size={186} />
            </div>

            <div className="flex lg:hidden items-end justify-center gap-4 pt-1">
              <HeroMascot
                restoredColours={progress.restoredColours}
                size={122}
                cheering={allRestored}
              />
              <ShadowCharacter transformed={allRestored} size={122} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
