import { useEffect, useState } from 'react';
import {
  BookText,
  CheckCircle2,
  Compass,
  Droplets,
  Flag,
  Hammer,
  Lock,
  Menu,
  Music,
  Palette,
  RotateCcw,
  Sparkles,
  Wind,
  X,
} from 'lucide-react';
import festivalWorldBg from '../assets/images/festival_world_bg.jpg';
import {
  ACTIVITIES,
  ACTIVITY_ORDER,
  RAINBOW_MAP,
  RAINBOW_MILESTONES,
  TOTAL_CHAPTERS,
  TOTAL_GAMES,
  computeUnlockedActivities,
  getChapterIdForActivity,
  getCompletionPercentage,
  getCurrentPlayableActivity,
  getPendingChapter,
  isGrandFinaleUnlocked,
} from '../game/config';
import { STORYBOOK_CHAPTERS } from '../game/storybook';
import type {
  ActivityId,
  RainbowColourId,
  RangProgress,
  StorybookChapterId,
} from '../game/types';
import { RainbowSwatch, RangverseLogo } from './Artwork';
import { AudioControls } from './AudioControls';
import { FestivalParticlesCanvas } from './FestivalParticlesCanvas';
import { RainbowWorldCanvas } from './RainbowWorldCanvas';

interface FestivalWorldProps {
  progress: RangProgress;
  activeWaveColour: RainbowColourId | null;
  activeWaveChapterId: StorybookChapterId | null;
  onDismissWave: () => void;
  onStartActivity: (activityId: ActivityId) => void;
  onOpenStorybook: (chapterId?: StorybookChapterId) => void;
  onOpenCelebration: () => void;
  onBackHome: () => void;
  onResetProgress: () => void;
  onToggleMusic: () => void;
  onToggleSound: () => void;
  onChangeMusicVolume?: (vol: number) => void;
  onChangeSoundVolume?: (vol: number) => void;
}

const ACTIVITY_ICONS: Record<ActivityId, typeof Droplets> = {
  'water-balloon': Droplets,
  'freeze-dance': Music,
  'matki-phod': Hammer,
  'treasure-hunt': Compass,
  'gulal-splash': Wind,
  'rangoli-creator': Palette,
  'festival-parade': Flag,
};

interface WorldHotspot {
  id: ActivityId;
  levelNumber: number;
  label: string;
  sublabel: string;
  leftPct: number;
  topPct: number;
  accentHex: string;
  icon: typeof Droplets;
  state: 'completed' | 'current' | 'locked';
  lockReason?: string;
}

export function FestivalWorld({
  progress,
  activeWaveColour,
  activeWaveChapterId,
  onDismissWave,
  onStartActivity,
  onOpenStorybook,
  onOpenCelebration,
  onBackHome,
  onResetProgress,
  onToggleMusic,
  onToggleSound,
  onChangeMusicVolume,
  onChangeSoundVolume,
}: FestivalWorldProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [lockNotice, setLockNotice] = useState<string | null>(null);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [burstKey, setBurstKey] = useState(0);

  const completedSet = new Set<ActivityId>(progress.completedActivities);
  const unlockedList = computeUnlockedActivities(
    progress.completedActivities,
    progress.completedChapters
  );
  const unlockedSet = new Set<ActivityId>(unlockedList);
  const revealedSet = new Set<RainbowColourId>(progress.restoredColours);
  const currentActivity = getCurrentPlayableActivity(
    progress.completedActivities,
    progress.completedChapters
  );
  const pendingChapter = getPendingChapter(
    progress.completedActivities,
    progress.completedChapters
  );
  const pct = getCompletionPercentage(progress.completedActivities);
  const allComplete = isGrandFinaleUnlocked(
    progress.completedActivities,
    progress.completedChapters
  );
  const waveMeta = activeWaveColour ? RAINBOW_MAP[activeWaveColour] : null;
  const waveChapter = activeWaveChapterId
    ? STORYBOOK_CHAPTERS[activeWaveChapterId]
    : null;

  useEffect(() => {
    if (activeWaveColour) {
      setBurstKey((k) => k + 1);
    }
  }, [activeWaveColour]);

  useEffect(() => {
    if (!lockNotice) return;
    const t = window.setTimeout(() => setLockNotice(null), 3200);
    return () => window.clearTimeout(t);
  }, [lockNotice]);

  const showLockedMessage = (id: ActivityId) => {
    const act = ACTIVITIES[id];
    const prevNum = act.orderNumber - 1;
    const prevAct = ACTIVITY_ORDER[prevNum - 1];
    const prevDone = prevAct ? completedSet.has(prevAct) : true;
    if (!prevDone) {
      setLockNotice(
        `Level ${act.orderNumber} is locked. Complete Level ${prevNum} and read Chapter ${prevNum} first!`
      );
    } else {
      setLockNotice(
        `Read Story Chapter ${prevNum} and press Continue to unlock Level ${act.orderNumber}!`
      );
    }
  };

  const handleTryStart = (id: ActivityId) => {
    if (!unlockedSet.has(id)) {
      showLockedMessage(id);
      return;
    }
    setLockNotice(null);
    onStartActivity(id);
  };

  const makeSpot = (
    id: ActivityId,
    leftPct: number,
    topPct: number
  ): WorldHotspot => {
    const meta = ACTIVITIES[id];
    const colourMeta = RAINBOW_MAP[meta.colourId];
    const done = completedSet.has(id);
    const unlocked = unlockedSet.has(id);
    const isCurrent = unlocked && !done && currentActivity === id;
    const state: WorldHotspot['state'] = done
      ? 'completed'
      : isCurrent
        ? 'current'
        : 'locked';

    return {
      id,
      levelNumber: meta.orderNumber,
      label: meta.shortZoneLabel,
      sublabel: done
        ? `${colourMeta.name} Restored`
        : isCurrent
          ? `Play · ${colourMeta.name}`
          : `Locked · ${colourMeta.name}`,
      leftPct,
      topPct,
      accentHex: meta.accentHex,
      icon: ACTIVITY_ICONS[id],
      state,
      lockReason:
        state === 'locked'
          ? `Complete Level ${meta.orderNumber - 1} & Chapter ${meta.orderNumber - 1} first`
          : undefined,
    };
  };

  // Spatial layout preserves the village arrangement with all 7 sequential level markers.
  const hotspots: WorldHotspot[] = [
    makeSpot('water-balloon', 19, 76), // LEVEL 1 — RED
    makeSpot('freeze-dance', 74, 38), // LEVEL 2 — ORANGE
    makeSpot('matki-phod', 40, 52), // LEVEL 3 — YELLOW
    makeSpot('treasure-hunt', 85, 78), // LEVEL 4 — GREEN
    makeSpot('gulal-splash', 56, 26), // LEVEL 5 — BLUE
    makeSpot('rangoli-creator', 55, 70), // LEVEL 6 — INDIGO
    makeSpot('festival-parade', 86, 56), // LEVEL 7 — VIOLET
  ];

  const currentMeta = currentActivity ? ACTIVITIES[currentActivity] : null;

  return (
    <div className="relative min-h-screen w-full flex flex-col bg-[#1b1622] overflow-hidden">
      {/* Compact Top 7-Level / 7-Colour Progress HUD */}
      <header className="relative z-30 border-b-[3px] border-[#1e1826] bg-[#fffaf4]/95 px-3 sm:px-5 py-2 backdrop-blur-md">
        <div className="mx-auto max-w-[1440px] flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBackHome}
            className="rounded-xl p-1 hover:bg-black/5 transition cursor-pointer shrink-0"
            title="Back to Welcome Screen"
          >
            <RangverseLogo restoredColours={progress.restoredColours} compact />
          </button>

          {/* Seven-Colour Sequence Progress Strip */}
          <div className="order-3 xl:order-2 w-full xl:w-auto xl:flex-1 max-w-xl flex flex-col gap-1">
            <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
              <span className="text-[#1e1826] tabular-nums">
                {progress.completedActivities.length}/{TOTAL_GAMES} Levels ·{' '}
                {progress.completedChapters.length}/{TOTAL_CHAPTERS} Chapters ({pct}%)
              </span>
              <span className="text-[#564c64] truncate">
                {pendingChapter ? (
                  <span className="text-[#b35900]">
                    Read Story Ch. {pendingChapter}!
                  </span>
                ) : currentMeta ? (
                  <>
                    Current:{' '}
                    <span className="text-[#1e1826]">
                      Level {currentMeta.orderNumber}
                    </span>
                  </>
                ) : (
                  <span className="text-[#5c1470]">All 7 Restored!</span>
                )}
              </span>
            </div>

            <div className="grid grid-cols-7 gap-1 h-2.5">
              {RAINBOW_MILESTONES.map((m) => {
                const revealed = revealedSet.has(m.id);
                return (
                  <div
                    key={m.id}
                    className="relative h-full rounded-full overflow-hidden border border-[#1e1826]/40 bg-[#e2dfe6]"
                    title={
                      revealed
                        ? `Level ${m.orderIndex + 1} (${m.name}): Restored`
                        : `Level ${m.orderIndex + 1} (${m.name}): ${
                            unlockedSet.has(m.activityId) ? 'Unlocked' : 'Locked'
                          }`
                    }
                  >
                    <div
                      className="h-full transition-all duration-700"
                      style={{
                        width: revealed ? '100%' : '0%',
                        backgroundColor: m.hex,
                      }}
                    />
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between px-0.5">
              {RAINBOW_MILESTONES.map((m) => {
                const revealed = revealedSet.has(m.id);
                return (
                  <div key={m.id} className="relative flex items-center gap-1">
                    <RainbowSwatch colourId={m.id} unlocked={revealed} size="sm" />
                    <span className="hidden sm:inline text-[11px] font-bold text-[#1e1826]/85">
                      {m.name}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Navigation Controls */}
          <div className="order-2 xl:order-3 flex items-center gap-1.5 sm:gap-2">
            {allComplete && (
              <button
                type="button"
                onClick={onOpenCelebration}
                className="storybook-btn inline-flex items-center gap-1.5 rounded-xl border-2 border-[#1e1826] px-3 py-2 text-xs font-extrabold text-white cursor-pointer"
                style={{
                  background:
                    'linear-gradient(90deg, #e53935, #fb8c00, #2e9e5b, #1e88e5, #8e24aa)',
                }}
              >
                <Sparkles className="w-4 h-4" />
                <span className="hidden sm:inline">Celebrate</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (progress.completedActivities.length === 0) {
                  setLockNotice('Complete Level 1 (Water Balloons) to unlock Story Chapter 1!');
                  return;
                }
                onOpenStorybook(pendingChapter ?? undefined);
              }}
              className={`storybook-btn inline-flex items-center gap-1.5 rounded-xl border-2 border-[#1e1826] px-2.5 sm:px-3 py-2 text-xs font-extrabold cursor-pointer ${
                pendingChapter
                  ? 'bg-[#fb8c00] text-white animate-pulse'
                  : 'bg-[#fff3dc] text-[#1e1826]'
              }`}
              title="Open Holi Cultural Storybook"
            >
              <BookText className="w-4 h-4" />
              <span className="hidden sm:inline">
                Story ({progress.completedChapters.length}/7)
              </span>
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="storybook-btn inline-flex items-center gap-1.5 rounded-xl border-2 border-[#1e1826] bg-[#1e1826] px-3 py-2 text-xs font-extrabold text-white cursor-pointer"
            >
              {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              <span className="hidden md:inline">7 Levels</span>
            </button>
            <AudioControls
              musicEnabled={progress.musicEnabled}
              soundEnabled={progress.soundEnabled}
              musicVolume={progress.musicVolume}
              soundVolume={progress.soundVolume}
              onToggleMusic={onToggleMusic}
              onToggleSound={onToggleSound}
              onChangeMusicVolume={onChangeMusicVolume}
              onChangeSoundVolume={onChangeSoundVolume}
              compact
            />
          </div>
        </div>
      </header>

      {/* Main 2.5D Open Illustrated Festival World */}
      <main
        className="relative flex-1 w-full flex flex-col items-center justify-center bg-[#1b1622] overflow-hidden"
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const nx = ((e.clientX - rect.left) / rect.width - 0.5) * -12;
          const ny = ((e.clientY - rect.top) / rect.height - 0.5) * -8;
          setParallax({ x: nx, y: ny });
        }}
      >
        <div className="relative w-full max-w-[1680px] aspect-[16/9] max-h-[calc(100vh-112px)] overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.5)]">
          <RainbowWorldCanvas
            src={festivalWorldBg}
            restoredColours={progress.restoredColours}
            waveTriggerColour={activeWaveColour}
            parallaxOffset={parallax}
            alt="Detailed 2.5D Indian Holi festival village street transforming from monochrome into all seven rainbow colours as levels are completed"
          />

          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 50%, transparent 56%, rgba(20,14,28,0.34) 100%)',
            }}
          />

          <FestivalParticlesCanvas
            restoredColours={progress.restoredColours}
            burstKey={burstKey}
            burstColour={allComplete && activeWaveColour === 'violet' ? 'rainbow' : activeWaveColour}
            showBirds
          />

          {/* Interactive Village Map Markers for Levels 1–7 + Discoveries */}
          {hotspots.map((spot) => {
            const Icon = spot.icon;
            const isLocked = spot.state === 'locked';
            const isCurrent = spot.state === 'current';
            const isDone = spot.state === 'completed';

            const badgeBg = isLocked
              ? '#3f3a47'
              : isDone || isCurrent
                ? spot.accentHex
                : '#2a2530';

            return (
              <button
                key={spot.id}
                type="button"
                aria-disabled={isLocked}
                data-level-id={spot.id}
                data-level-state={spot.state}
                onClick={() => handleTryStart(spot.id)}
                style={{
                  left: `${spot.leftPct}%`,
                  top: `${spot.topPct}%`,
                  transform: `translate(-50%, -50%) translate3d(${parallax.x * 0.22}px, ${parallax.y * 0.22}px, 0)`,
                }}
                className={`group absolute z-20 flex flex-col items-center focus:outline-none ${
                  isLocked
                    ? 'cursor-not-allowed opacity-78 saturate-[0.35]'
                    : 'cursor-pointer'
                }`}
                aria-label={
                  spot.levelNumber
                    ? `Level ${spot.levelNumber}: ${spot.label} — ${spot.sublabel}`
                    : `${spot.label} — ${spot.sublabel}`
                }
                title={spot.lockReason}
              >
                {/* Animated pulsing beacon ONLY on the current active playable level */}
                {isCurrent && (
                  <span
                    className="pointer-events-none absolute -top-1 h-12 w-12 sm:h-14 sm:w-14 rounded-full opacity-65 animate-ping"
                    style={{ backgroundColor: spot.accentHex, animationDuration: '2s' }}
                    aria-hidden="true"
                  />
                )}

                <span
                  className={`relative flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full border-[3px] text-white shadow-[0_8px_18px_rgba(0,0,0,0.45)] transition-transform duration-150 ${
                    isCurrent
                      ? 'border-[#fff7c2] ring-4 ring-white/50 scale-105 group-hover:scale-115'
                      : isLocked
                        ? 'border-[#b9b2c4]'
                        : 'border-white group-hover:scale-112 group-active:scale-95'
                  }`}
                  style={{ backgroundColor: badgeBg }}
                >
                  {isDone ? (
                    <CheckCircle2 className="h-5 w-5 sm:h-6 sm:w-6" />
                  ) : isLocked ? (
                    <Lock className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
                  ) : (
                    <Icon className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
                  )}

                  {/* Visible Level Number Badge (L1 – L7) */}
                  {spot.levelNumber && (
                    <span
                      className={`absolute -top-2 -left-2 flex h-5 min-w-[20px] items-center justify-center rounded-full border-2 px-1 text-[10px] font-black leading-none shadow-md ${
                        isLocked
                          ? 'border-[#b9b2c4] bg-[#2a2533] text-[#d5cedf]'
                          : 'border-white bg-[#1e1826] text-white'
                      }`}
                    >
                      {spot.levelNumber}
                    </span>
                  )}
                </span>

                <span
                  className={`mt-1 rounded-xl border-2 px-2 py-0.5 text-center shadow-[0_4px_12px_rgba(0,0,0,0.32)] transition-transform duration-150 backdrop-blur-sm whitespace-nowrap ${
                    isLocked
                      ? 'border-[#5c5468] bg-[#e9e5ee]/90 text-[#494254]'
                      : isCurrent
                        ? 'border-[#1e1826] bg-[#fffaf4] text-[#1e1826] ring-2 ring-[#f4b400]/70 group-hover:-translate-y-0.5'
                        : 'border-[#1e1826] bg-[#fffaf4]/95 text-[#1e1826] group-hover:-translate-y-0.5'
                  }`}
                >
                  <span className="block text-[10px] sm:text-xs font-extrabold leading-tight">
                    {spot.levelNumber ? `L${spot.levelNumber} · ${spot.label}` : spot.label}
                  </span>
                  <span
                    className={`hidden sm:block text-[9.5px] font-bold leading-tight ${
                      isLocked
                        ? 'text-[#5b5368]'
                        : isCurrent
                          ? 'text-[#b35900]'
                          : 'text-[#564c64]'
                    }`}
                  >
                    {spot.sublabel}
                  </span>
                </span>
              </button>
            );
          })}

          {/* Friendly Locked-Level Notice Toast */}
          {lockNotice && (
            <div className="pointer-events-none absolute inset-x-0 top-4 z-40 flex justify-center px-4">
              <div
                className="inline-flex items-center gap-2 rounded-2xl border-[3px] border-[#1e1826] bg-[#2a2136]/96 px-4 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-xl animate-pop-in"
                role="status"
                aria-live="polite"
              >
                <Lock className="w-4 h-4 text-[#f4b400] shrink-0" />
                <span>{lockNotice}</span>
              </div>
            </div>
          )}

          {/* Subtle Bottom Hint Bar */}
          <div className="pointer-events-none absolute inset-x-0 bottom-3 z-20 hidden sm:flex justify-center px-3">
            <div className="pointer-events-auto flex items-center gap-2.5 rounded-2xl border-2 border-[#1e1826] bg-[#fffaf4]/92 px-4 py-1.5 text-xs font-bold text-[#1e1826] shadow-lg backdrop-blur-md">
              {pendingChapter ? (
                <>
                  <span>
                    Story Chapter {pendingChapter} is ready! Finish reading it to unlock{' '}
                    {pendingChapter < 7 ? `Level ${pendingChapter + 1}` : 'the Grand Celebration'}.
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenStorybook(pendingChapter)}
                    className="inline-flex items-center gap-1 rounded-lg border-2 border-[#1e1826] bg-[#fb8c00] px-2.5 py-1 text-[11px] font-extrabold text-white cursor-pointer"
                  >
                    <BookText className="w-3.5 h-3.5" />
                    Read Ch. {pendingChapter}
                  </button>
                </>
              ) : (
                <span>
                  {allComplete
                    ? 'All 7 levels & story chapters complete — the full rainbow shines across the village!'
                    : `Play Level ${currentMeta?.orderNumber ?? 1} (${currentMeta?.shortZoneLabel ?? 'Water Balloons'}) to restore the next colour & unlock its story chapter.`}
                </span>
              )}
              <button
                type="button"
                onClick={() => setConfirmResetOpen(true)}
                className="inline-flex items-center gap-1 rounded-lg border border-[#1e1826]/25 bg-white px-2.5 py-1 text-[11px] font-extrabold text-[#564c64] hover:bg-black/5 hover:text-[#1e1826] cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            </div>
          </div>

          {/* Slide-out 7 Levels & Chapters Drawer */}
          {menuOpen && (
            <div className="absolute right-3 top-3 z-40 w-[min(370px,calc(100vw-24px))] max-h-[86%] overflow-y-auto rounded-3xl border-[3px] border-[#1e1826] bg-[#fffaf4]/98 p-4 storybook-shadow animate-pop-in backdrop-blur-md">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-display text-lg font-bold text-[#1e1826]">
                  All 7 Levels &amp; Chapters
                </h2>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-xl p-1.5 hover:bg-black/5 cursor-pointer"
                  aria-label="Close levels menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-2">
                {ACTIVITY_ORDER.map((id) => {
                  const act = ACTIVITIES[id];
                  const Icon = ACTIVITY_ICONS[id];
                  const done = completedSet.has(id);
                  const unlocked = unlockedSet.has(id);
                  const colourMeta = RAINBOW_MAP[act.colourId];
                  const chapterId = getChapterIdForActivity(id);
                  const chapterDone = progress.completedChapters.includes(chapterId);
                  const best = progress.activityBestScores[id];

                  return (
                    <div
                      key={id}
                      className={`rounded-2xl border-2 p-2.5 transition ${
                        unlocked
                          ? 'border-[#1e1826] bg-white'
                          : 'border-[#1e1826]/20 bg-[#ebe7f0] opacity-80'
                      }`}
                    >
                      <button
                        type="button"
                        aria-disabled={!unlocked}
                        onClick={() => {
                          if (!unlocked) {
                            showLockedMessage(id);
                            return;
                          }
                          setMenuOpen(false);
                          onStartActivity(id);
                        }}
                        className={`w-full flex items-center gap-3 text-left ${
                          unlocked ? 'cursor-pointer' : 'cursor-not-allowed'
                        }`}
                      >
                        <div
                          className="relative shrink-0 w-10 h-10 rounded-xl border-2 border-[#1e1826] flex items-center justify-center text-white"
                          style={{
                            backgroundColor: unlocked ? act.accentHex : '#575061',
                          }}
                        >
                          {done ? (
                            <CheckCircle2 className="w-5 h-5" />
                          ) : unlocked ? (
                            <Icon className="w-5 h-5" />
                          ) : (
                            <Lock className="w-4.5 h-4.5" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs sm:text-sm font-extrabold text-[#1e1826] truncate">
                            Level {act.orderNumber}: {act.name}
                          </div>
                          <div className="text-[11px] font-bold text-[#564c64] tabular-nums">
                            {done
                              ? `${colourMeta.name} Restored${best > 0 ? ` · Best ${best}` : ''}`
                              : unlocked
                                ? `Play now · Unlocks ${colourMeta.name} & Ch. ${chapterId}`
                                : `Locked · Finish Level ${act.orderNumber - 1} & Ch. ${act.orderNumber - 1}`}
                          </div>
                        </div>
                      </button>

                      {/* Quick Storybook Chapter Link once level is completed */}
                      {done && (
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpen(false);
                            onOpenStorybook(chapterId);
                          }}
                          className={`mt-2 w-full inline-flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-extrabold cursor-pointer ${
                            chapterDone
                              ? 'border-[#1e1826]/20 bg-[#fff8ec] text-[#5c4328] hover:bg-[#f7ebd4]'
                              : 'border-[#1e1826] bg-[#fb8c00] text-white'
                          }`}
                        >
                          <BookText className="w-3.5 h-3.5" />
                          <span>
                            {chapterDone
                              ? `Re-read Chapter ${chapterId}`
                              : `Read Chapter ${chapterId} to Unlock Next Level!`}
                          </span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setConfirmResetOpen(true);
                }}
                className="mt-3 w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#1e1826]/25 bg-white py-2 text-xs font-extrabold text-[#564c64] hover:bg-black/5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Progress to Monochrome
              </button>
            </div>
          )}

          {/* Colour-Reveal Gulal Wave Overlay → Leads Directly Into That Level's Storybook Chapter */}
          {waveMeta && (
            <div className="absolute inset-0 z-50 flex items-center justify-center pointer-events-auto">
              <div
                className="pointer-events-none absolute left-1/2 top-1/2 h-[74vmax] w-[74vmax] rounded-full animate-wave-expand"
                style={{
                  background: `radial-gradient(circle, ${waveMeta.hex}d9 0%, ${waveMeta.lightHex}99 44%, transparent 72%)`,
                }}
              />
              <div className="relative z-10 max-w-md mx-4 rounded-3xl border-[4px] border-[#1e1826] bg-[#fffaf4]/96 p-6 text-center shadow-[0_22px_50px_rgba(0,0,0,0.45)] backdrop-blur-md animate-pop-in">
                <div className="flex justify-center mb-2">
                  <RainbowSwatch colourId={waveMeta.id} unlocked size="lg" />
                </div>
                <div className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#564c64]">
                  Level {waveMeta.orderIndex + 1} Complete · {progress.restoredColours.length} of 7 Colours Restored
                </div>
                <h2
                  className="mt-1 font-display text-2xl sm:text-3xl font-bold"
                  style={{ color: waveMeta.darkHex }}
                >
                  {waveMeta.name.toUpperCase()} HAS RETURNED TO RANGVERSE!
                </h2>
                <p className="mt-2 text-sm font-semibold text-[#1e1826]">
                  Look across the festival village — {waveMeta.worldElementsLabel.toLowerCase()} are blooming into colour!
                  {waveChapter ? ` Open Storybook Chapter ${waveChapter.id} next.` : ''}
                </p>
                <button
                  type="button"
                  onClick={onDismissWave}
                  className="storybook-btn mt-5 inline-flex items-center justify-center gap-2 rounded-2xl border-[3px] border-[#1e1826] px-6 py-3 text-sm font-extrabold text-white cursor-pointer"
                  style={{ backgroundColor: waveMeta.hex }}
                >
                  <BookText className="w-4.5 h-4.5" />
                  <span>
                    {waveChapter
                      ? `Read Chapter ${waveChapter.id}: ${waveChapter.title}`
                      : 'Continue'}
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* Reset Confirmation Modal */}
          {confirmResetOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm">
              <div className="w-full max-w-sm rounded-3xl border-[3px] border-[#1e1826] bg-[#fffaf4] p-6 text-center storybook-shadow animate-pop-in">
                <h3 className="font-display text-2xl font-bold text-[#1e1826]">
                  Reset All Progress?
                </h3>
                <p className="mt-2 text-sm font-semibold text-[#564c64]">
                  This resets all 7 levels, storybook chapters, restored colours, best scores, and quiz records back to Level 1 in monochrome.
                </p>
                <div className="mt-5 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setConfirmResetOpen(false)}
                    className="storybook-btn rounded-xl border-2 border-[#1e1826] bg-white px-4 py-2.5 text-sm font-extrabold text-[#1e1826] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmResetOpen(false);
                      onResetProgress();
                    }}
                    className="storybook-btn rounded-xl border-2 border-[#1e1826] bg-[#e53935] px-4 py-2.5 text-sm font-extrabold text-white cursor-pointer"
                  >
                    Reset to Level 1
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Mobile Quick Level Strip */}
        <nav
          className="relative z-20 md:hidden w-full flex gap-2 overflow-x-auto border-t-[3px] border-[#1e1826] bg-[#fffaf4] p-2.5"
          aria-label="Seven festival levels quick bar"
        >
          {ACTIVITY_ORDER.map((id) => {
            const act = ACTIVITIES[id];
            const Icon = ACTIVITY_ICONS[id];
            const done = completedSet.has(id);
            const unlocked = unlockedSet.has(id);
            return (
              <button
                key={id}
                type="button"
                aria-disabled={!unlocked}
                onClick={() => handleTryStart(id)}
                className={`shrink-0 flex items-center gap-2 rounded-xl border-2 px-3 py-2 text-left text-xs font-extrabold ${
                  unlocked
                    ? 'border-[#1e1826] bg-white text-[#1e1826] active:translate-y-0.5 cursor-pointer'
                    : 'border-[#1e1826]/20 bg-[#ebe7f0] text-[#6d6578] cursor-not-allowed opacity-75'
                }`}
              >
                <span
                  className="w-7 h-7 rounded-lg border border-[#1e1826] flex items-center justify-center text-white shrink-0"
                  style={{ backgroundColor: unlocked ? act.accentHex : '#575061' }}
                >
                  {done ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : unlocked ? (
                    <Icon className="w-4 h-4" />
                  ) : (
                    <Lock className="w-3.5 h-3.5" />
                  )}
                </span>
                <span>L{act.orderNumber} · {act.shortZoneLabel}</span>
              </button>
            );
          })}
        </nav>
      </main>
    </div>
  );
}
