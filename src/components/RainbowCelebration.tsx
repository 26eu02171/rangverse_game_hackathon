import { BookOpen, Sparkles } from 'lucide-react';
import welcomeHeroBg from '../assets/images/welcome_hero_bg.jpg';
import { RAINBOW_MILESTONES, TOTAL_CHAPTERS, TOTAL_GAMES } from '../game/config';
import type { RangProgress } from '../game/types';
import { HeroMascot, RainbowSwatch, ShadowCharacter } from './Artwork';
import { FestivalParticlesCanvas } from './FestivalParticlesCanvas';

interface RainbowCelebrationProps {
  progress: RangProgress;
  onKeepPlaying: () => void;
  onOpenStorybook: () => void;
}

export function RainbowCelebration({
  progress,
  onKeepPlaying,
  onOpenStorybook,
}: RainbowCelebrationProps) {
  return (
    <div className="relative min-h-screen w-full overflow-hidden flex flex-col items-center justify-center p-4 sm:p-8 bg-[#1f182a]">
      <img
        src={welcomeHeroBg}
        alt="Fully restored vibrant Indian Holi festival street"
        className="pointer-events-none fixed inset-0 w-full h-full object-cover"
      />
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(255,248,225,0.22) 0%, rgba(30,18,44,0.46) 100%)',
        }}
      />

      <FestivalParticlesCanvas
        restoredColours={RAINBOW_MILESTONES.map((m) => m.id)}
        burstKey={1}
        burstColour="rainbow"
        density="high"
        className="fixed inset-0 z-[1]"
        showBirds
      />

      <div className="relative z-10 w-full max-w-3xl rounded-[2rem] border-[4px] border-[#1e1826] bg-[#fffaf4]/92 p-6 sm:p-9 text-center shadow-[0_24px_60px_rgba(0,0,0,0.45)] backdrop-blur-md animate-pop-in">
        <div
          className="mx-auto mb-3 inline-flex items-center gap-2 rounded-full border-2 border-[#1e1826] px-4 py-1 text-xs font-extrabold uppercase tracking-[0.16em] text-white"
          style={{
            background:
              'linear-gradient(90deg, #e53935, #fb8c00, #f4b400, #2e9e5b, #1e88e5, #3949ab, #8e24aa)',
          }}
        >
          <Sparkles className="w-4 h-4" />
          All 7 Levels &amp; 7 Chapters Complete
        </div>

        <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#1e1826] leading-tight">
          YOU BROUGHT BACK THE RAINBOW!
        </h1>
        <p className="mt-2 font-display text-base sm:text-xl font-semibold text-[#5c1470]">
          SEVEN GAMES. SEVEN COLOURS. ONE CELEBRATION.
        </p>

        {/* Celebrating Hero + Radiant Rainbow Spirit (Colourless Shadow has vanished!) */}
        <div className="mt-5 flex items-end justify-center gap-4 sm:gap-10">
          <div className="animate-dance-bounce">
            <HeroMascot
              restoredColours={RAINBOW_MILESTONES.map((m) => m.id)}
              size={168}
              cheering
            />
          </div>
          <div className="animate-float-gentle" style={{ animationDelay: '0.5s' }}>
            <ShadowCharacter transformed size={172} />
          </div>
        </div>

        <p className="mt-3 max-w-xl mx-auto text-sm sm:text-base font-semibold text-[#1e1826]">
          “Every colour has a story. Every tradition has a meaning. Together, they make Holi a celebration of life.”
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
          {RAINBOW_MILESTONES.map((m) => (
            <RainbowSwatch key={m.id} colourId={m.id} unlocked showLabel size="md" />
          ))}
        </div>

        <div className="mt-5 grid grid-cols-3 gap-2.5 max-w-md mx-auto">
          <div className="rounded-2xl border-2 border-[#1e1826]/15 bg-white p-2.5">
            <div className="text-[10px] font-bold uppercase text-[#564c64]">Levels</div>
            <div className="text-lg font-extrabold text-[#1e1826] tabular-nums">
              {progress.completedActivities.length}/{TOTAL_GAMES}
            </div>
          </div>
          <div className="rounded-2xl border-2 border-[#1e1826]/15 bg-white p-2.5">
            <div className="text-[10px] font-bold uppercase text-[#564c64]">Colours</div>
            <div className="text-lg font-extrabold text-[#1e1826] tabular-nums">
              {progress.restoredColours.length}/7
            </div>
          </div>
          <div className="rounded-2xl border-2 border-[#1e1826]/15 bg-white p-2.5">
            <div className="text-[10px] font-bold uppercase text-[#564c64]">Chapters</div>
            <div className="text-lg font-extrabold text-[#1e1826] tabular-nums">
              {progress.completedChapters.length}/{TOTAL_CHAPTERS}
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onKeepPlaying}
            className="storybook-btn rounded-2xl border-[3px] border-[#1e1826] px-6 py-3.5 text-sm sm:text-base font-extrabold text-white cursor-pointer"
            style={{
              background:
                'linear-gradient(90deg, #e53935, #fb8c00, #2e9e5b, #1e88e5, #8e24aa)',
            }}
          >
            Revisit Village Map
          </button>
          <button
            type="button"
            onClick={onOpenStorybook}
            className="storybook-btn inline-flex items-center gap-1.5 rounded-2xl border-[3px] border-[#1e1826] bg-white px-6 py-3.5 text-sm sm:text-base font-extrabold text-[#1e1826] cursor-pointer"
          >
            <BookOpen className="w-4.5 h-4.5" />
            <span>Read Storybook</span>
          </button>
        </div>
      </div>
    </div>
  );
}
