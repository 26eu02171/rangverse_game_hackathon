import { useCallback, useEffect, useState, type ReactNode } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { RAINBOW_MAP } from '../game/config';
import type { ActivityMeta, RainbowColourId } from '../game/types';
import { RainbowSwatch } from './Artwork';
import { AudioControls } from './AudioControls';

export interface ActivityResult {
  pointsEarned: number;
  headline: string;
  summary: string;
  stats: Array<{ label: string; value: string }>;
  completed?: boolean;
}

export interface ActivityCompletionOutcome {
  newlyRevealedColours: RainbowColourId[];
  earnedWaitingColour: RainbowColourId | null;
  alreadyCompleted: boolean;
}

interface ActivityShellProps {
  activity: ActivityMeta;
  isAlreadyCompleted: boolean;
  bestScore: number;
  musicEnabled: boolean;
  soundEnabled: boolean;
  musicVolume?: number;
  soundVolume?: number;
  onToggleMusic: () => void;
  onToggleSound: () => void;
  onChangeMusicVolume?: (vol: number) => void;
  onChangeSoundVolume?: (vol: number) => void;
  onBackToWorld: () => void;
  onComplete: (result: ActivityResult) => ActivityCompletionOutcome;
  children: (ctx: {
    paused: boolean;
    runId: number;
    finish: (result: ActivityResult) => void;
  }) => ReactNode;
}

export function ActivityShell({
  activity,
  isAlreadyCompleted,
  bestScore,
  musicEnabled,
  soundEnabled,
  musicVolume,
  soundVolume,
  onToggleMusic,
  onToggleSound,
  onChangeMusicVolume,
  onChangeSoundVolume,
  onBackToWorld,
  onComplete,
  children,
}: ActivityShellProps) {
  const [phase, setPhase] = useState<'intro' | 'playing' | 'paused' | 'result'>('intro');
  const [runId, setRunId] = useState(1);
  const [result, setResult] = useState<ActivityResult | null>(null);
  const [outcome, setOutcome] = useState<ActivityCompletionOutcome | null>(null);

  const colourMeta = RAINBOW_MAP[activity.colourId];

  const handleFinish = useCallback(
    (activityResult: ActivityResult) => {
      const compOutcome = onComplete(activityResult);
      setResult(activityResult);
      setOutcome(compOutcome);
      setPhase('result');
    },
    [onComplete]
  );

  const handleRestart = useCallback(() => {
    setResult(null);
    setOutcome(null);
    setRunId((n) => n + 1);
    setPhase('playing');
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key.toLowerCase() === 'p') {
        setPhase((prev) => {
          if (prev === 'playing') return 'paused';
          if (prev === 'paused') return 'playing';
          return prev;
        });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div
      className="min-h-screen w-full flex flex-col"
      style={{
        background: `linear-gradient(180deg, ${activity.softHex} 0%, #f7f4f8 100%)`,
      }}
    >
      {/* Top Activity Header */}
      <header className="relative z-20 border-b-[3px] border-[#1e1826] bg-[#fffaf4]/95 px-3 sm:px-5 py-2.5 backdrop-blur-sm">
        <div className="mx-auto max-w-6xl flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onBackToWorld}
              className="storybook-btn inline-flex items-center gap-1.5 rounded-xl border-2 border-[#1e1826] bg-white px-3 py-2 text-xs font-extrabold text-[#1e1826] cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Festival World</span>
            </button>
            <div className="min-w-0 pl-1">
              <div className="flex items-center gap-2">
                <h1 className="font-display text-base sm:text-xl font-bold text-[#1e1826] truncate">
                  {activity.name}
                </h1>
                <span
                  className="hidden sm:inline-flex items-center gap-1 rounded-full border border-[#1e1826]/25 px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-white shrink-0"
                  style={{ backgroundColor: colourMeta.hex }}
                >
                  {isAlreadyCompleted ? 'Completed' : colourMeta.name}
                </span>
              </div>
              <div className="text-[11px] font-bold text-[#564c64] hidden sm:block">
                {activity.controlsSummary}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {(phase === 'playing' || phase === 'paused') && (
              <>
                <button
                  type="button"
                  onClick={() => setPhase((p) => (p === 'paused' ? 'playing' : 'paused'))}
                  className="storybook-btn inline-flex items-center gap-1 rounded-xl border-2 border-[#1e1826] bg-white px-3 py-2 text-xs font-extrabold text-[#1e1826] cursor-pointer"
                  aria-label={phase === 'paused' ? 'Resume activity' : 'Pause activity'}
                >
                  {phase === 'paused' ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                  <span className="hidden sm:inline">{phase === 'paused' ? 'Resume' : 'Pause'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleRestart}
                  className="storybook-btn inline-flex items-center gap-1 rounded-xl border-2 border-[#1e1826] bg-white px-2.5 py-2 text-xs font-extrabold text-[#1e1826] cursor-pointer"
                  aria-label="Restart activity"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </>
            )}
            <AudioControls
              musicEnabled={musicEnabled}
              soundEnabled={soundEnabled}
              musicVolume={musicVolume}
              soundVolume={soundVolume}
              onToggleMusic={onToggleMusic}
              onToggleSound={onToggleSound}
              onChangeMusicVolume={onChangeMusicVolume}
              onChangeSoundVolume={onChangeSoundVolume}
              compact
            />
          </div>
        </div>
      </header>

      {/* Main Playfield Region */}
      <main className="relative flex-1 flex items-center justify-center p-3 sm:p-5">
        <div className="relative w-full max-w-5xl rounded-3xl border-[3px] border-[#1e1826] bg-white overflow-hidden storybook-shadow">
          {phase === 'intro' ? (
            <div className="p-6 sm:p-10 flex flex-col items-center text-center bg-[#fffaf4]">
              <div className="mb-3 flex items-center gap-2">
                <RainbowSwatch colourId={activity.colourId} unlocked size="lg" />
                <span
                  className="rounded-full border-2 border-[#1e1826] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-white"
                  style={{ backgroundColor: colourMeta.hex }}
                >
                  Level {activity.orderNumber} of 7 · Restores {colourMeta.name}
                </span>
              </div>

              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1e1826]">
                {activity.name}
              </h2>
              <p className="mt-2 max-w-xl text-sm sm:text-base font-semibold text-[#564c64]">
                {activity.description}
              </p>

              <div className="mt-5 rounded-2xl border-2 border-[#1e1826]/15 bg-white px-4 py-3 text-xs sm:text-sm font-bold text-[#1e1826]">
                Controls: {activity.controlsSummary}
              </div>

              {isAlreadyCompleted && (
                <div className="mt-3 inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1b6b3b]">
                  <CheckCircle2 className="w-4 h-4" />
                  Already completed — replay for fun or to beat your best score ({bestScore} pts)!
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setPhase('playing')}
                  className="storybook-btn inline-flex items-center gap-2 rounded-2xl border-[3px] border-[#1e1826] px-7 py-3.5 text-base font-extrabold text-white cursor-pointer"
                  style={{ backgroundColor: activity.accentHex }}
                >
                  <Play className="w-5 h-5 fill-current" />
                  {isAlreadyCompleted ? 'Replay Activity' : 'Start Playing'}
                </button>
                <button
                  type="button"
                  onClick={onBackToWorld}
                  className="storybook-btn rounded-2xl border-[3px] border-[#1e1826] bg-white px-5 py-3.5 text-sm font-extrabold text-[#1e1826] cursor-pointer"
                >
                  Choose Another Game
                </button>
              </div>
            </div>
          ) : (
            <div className="relative">
              {children({
                paused: phase === 'paused' || phase === 'result',
                runId,
                finish: handleFinish,
              })}

              {/* Pause Overlay */}
              {phase === 'paused' && (
                <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-4">
                  <div className="w-full max-w-xs rounded-3xl border-[3px] border-[#1e1826] bg-[#fffaf4] p-6 text-center storybook-shadow animate-pop-in">
                    <h3 className="font-display text-2xl font-bold text-[#1e1826]">Paused</h3>
                    <p className="mt-1 text-sm font-semibold text-[#564c64]">
                      Take a breather — your progress is waiting.
                    </p>
                    <div className="mt-5 flex flex-col gap-2.5">
                      <button
                        type="button"
                        onClick={() => setPhase('playing')}
                        className="storybook-btn w-full rounded-xl border-2 border-[#1e1826] py-2.5 text-sm font-extrabold text-white cursor-pointer"
                        style={{ backgroundColor: activity.accentHex }}
                      >
                        Resume
                      </button>
                      <button
                        type="button"
                        onClick={handleRestart}
                        className="storybook-btn w-full rounded-xl border-2 border-[#1e1826] bg-white py-2.5 text-sm font-extrabold text-[#1e1826] cursor-pointer"
                      >
                        Restart Game
                      </button>
                      <button
                        type="button"
                        onClick={onBackToWorld}
                        className="storybook-btn w-full rounded-xl border-2 border-[#1e1826]/30 bg-white py-2 text-xs font-extrabold text-[#564c64] cursor-pointer"
                      >
                        Return to Festival World
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* End of Activity Result Overlay */}
              {phase === 'result' && result && outcome && (
                <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#1e1826]/60 backdrop-blur-[3px] p-4 overflow-y-auto">
                  <div className="w-full max-w-md rounded-3xl border-[4px] border-[#1e1826] bg-[#fffaf4] p-6 text-center storybook-shadow animate-pop-in my-auto">
                    <div className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#564c64]">
                      Level {activity.orderNumber}: {activity.name}
                    </div>
                    <h3 className="mt-1 font-display text-3xl font-bold text-[#1e1826]">
                      {result.headline}
                    </h3>
                    <p className="mt-1.5 text-sm font-semibold text-[#564c64]">
                      {result.summary}
                    </p>

                    {/* Colour Outcome Banner (Strictly 7-Game Sequence Based) */}
                    {outcome.newlyRevealedColours.length > 0 ? (
                      <div className="mt-4 rounded-2xl border-[3px] border-[#1e1826] bg-white p-3.5">
                        <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#1e1826] mb-2">
                          <Sparkles className="w-4 h-4" style={{ color: colourMeta.hex }} />
                          Colour Revealed in Rangverse!
                        </div>
                        <div className="flex items-center justify-center gap-3 flex-wrap">
                          {outcome.newlyRevealedColours.map((cId) => (
                            <div key={cId} className="inline-flex items-center gap-1.5">
                              <RainbowSwatch colourId={cId} unlocked size="md" />
                              <span
                                className="font-display text-lg font-bold"
                                style={{ color: RAINBOW_MAP[cId].darkHex }}
                              >
                                {RAINBOW_MAP[cId].name.toUpperCase()}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : outcome.earnedWaitingColour ? (
                      <div className="mt-4 rounded-2xl border-2 border-[#1e1826]/30 bg-white p-3.5">
                        <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1e1826]">
                          <Clock className="w-4 h-4" style={{ color: colourMeta.hex }} />
                          {RAINBOW_MAP[outcome.earnedWaitingColour].name.toUpperCase()} Earned &amp; Saved!
                        </div>
                        <p className="mt-1 text-xs font-semibold text-[#564c64]">
                          Colours reveal strictly from Red → Violet. Complete the earlier missing game(s) to watch {RAINBOW_MAP[outcome.earnedWaitingColour].name} bloom across the village!
                        </p>
                      </div>
                    ) : (
                      <div className="mt-4 rounded-2xl border-2 border-[#1e1826]/15 bg-white p-3 text-xs font-extrabold text-[#564c64]">
                        Already completed — replaying never duplicates colour or level rewards!
                      </div>
                    )}

                    {/* Optional Score Stats */}
                    {result.stats.length > 0 && (
                      <div className="mt-4 grid grid-cols-3 gap-2">
                        {result.stats.map((st) => (
                          <div
                            key={st.label}
                            className="rounded-xl border-2 border-[#1e1826]/15 bg-white px-2.5 py-2"
                          >
                            <div className="text-[10px] font-bold uppercase text-[#564c64]">
                              {st.label}
                            </div>
                            <div className="text-sm font-extrabold text-[#1e1826] tabular-nums">
                              {st.value}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="mt-5 flex flex-col gap-2.5">
                      <button
                        type="button"
                        onClick={onBackToWorld}
                        className="storybook-btn w-full rounded-2xl border-[3px] border-[#1e1826] py-3 text-sm font-extrabold text-white cursor-pointer"
                        style={{ backgroundColor: activity.accentHex }}
                      >
                        {outcome.newlyRevealedColours.length > 0
                          ? `Reveal ${colourMeta.name} & Read Chapter ${activity.orderNumber}`
                          : 'Return to Festival Village'}
                      </button>
                      <button
                        type="button"
                        onClick={handleRestart}
                        className="storybook-btn w-full rounded-xl border-2 border-[#1e1826] bg-white py-2.5 text-xs sm:text-sm font-extrabold text-[#1e1826] cursor-pointer"
                      >
                        Play Again
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
