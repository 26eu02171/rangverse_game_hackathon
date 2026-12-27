import { useCallback, useEffect, useRef, useState } from 'react';
import paradeBg from '../../assets/images/activity_festival_parade.jpg';
import heroCharacterImg from '../../assets/images/hero_character.jpg';
import { sound } from '../../game/sound';
import type { ActivityResult } from '../ActivityShell';
import { FestivalParticlesCanvas } from '../FestivalParticlesCanvas';
import { TransparentSprite } from '../TransparentSprite';

interface FestivalParadeGameProps {
  paused: boolean;
  runId: number;
  onFinish: (result: ActivityResult) => void;
}

type ParadeAction = 'dhol' | 'petals' | 'cheer';

interface ParadeCue {
  id: number;
  action: ParadeAction;
  xPct: number; // starts at 96%, moves toward target zone ~18%
  resolved: boolean;
  floatTitle: string;
}

const ACTION_META: Record<
  ParadeAction,
  { label: string; key: string; symbol: string; hex: string; dark: string }
> = {
  dhol: { label: 'Beat Dhol', key: '1', symbol: '🥁', hex: '#fb8c00', dark: '#b35900' },
  petals: { label: 'Toss Petals', key: '2', symbol: '✿', hex: '#e53935', dark: '#a31c19' },
  cheer: { label: 'Cheer Float', key: '3', symbol: '★', hex: '#8e24aa', dark: '#5c1470' },
};

const FLOAT_NAMES = [
  'Lotus Float',
  'Royal Dhol Cart',
  'Marigold Chariot',
  'Rainbow Arch Float',
];

const PARADE_DURATION = 38;

export function FestivalParadeGame({ paused, runId, onFinish }: FestivalParadeGameProps) {
  const [timeLeft, setTimeLeft] = useState(PARADE_DURATION);
  const [score, setScore] = useState(0);
  const [cheers, setCheers] = useState(0);
  const [combo, setCombo] = useState(0);
  const [cues, setCues] = useState<ParadeCue[]>([]);
  const [floatOffset, setFloatOffset] = useState(0);
  const [burstKey, setBurstKey] = useState(0);
  const [burstColour, setBurstColour] = useState<'violet' | 'rainbow' | 'orange'>('violet');
  const [feedback, setFeedback] = useState('Press 1 / 2 / 3 or tap the matching action as floats arrive!');

  const finishedRef = useRef(false);
  const timeLeftRef = useRef(PARADE_DURATION);
  const cueIdRef = useRef(1);
  const spawnTimerRef = useRef(0.6);
  const scoreRef = useRef(0);
  const cheersRef = useRef(0);
  const comboRef = useRef(0);
  const cuesRef = useRef<ParadeCue[]>([]);
  scoreRef.current = score;
  cheersRef.current = cheers;
  comboRef.current = combo;
  cuesRef.current = cues;

  useEffect(() => {
    finishedRef.current = false;
    timeLeftRef.current = PARADE_DURATION;
    cueIdRef.current = 1;
    spawnTimerRef.current = 0.5;
    setTimeLeft(PARADE_DURATION);
    setScore(0);
    setCheers(0);
    setCombo(0);
    setCues([]);
    setFloatOffset(0);
    setFeedback('Lead the grand Holi parade! Tap actions as decorated floats reach the gold ring.');
  }, [runId]);

  const triggerAction = useCallback(
    (action: ParadeAction) => {
      if (paused || finishedRef.current) return;
      const list = cuesRef.current;
      const candidate = list.find(
        (c) => !c.resolved && c.action === action && c.xPct >= 4 && c.xPct <= 38
      );

      if (candidate) {
        const nextCombo = comboRef.current + 1;
        setCombo(nextCombo);
        const perfect = Math.abs(candidate.xPct - 18) < 8;
        const gained = (perfect ? 40 : 28) + Math.min(18, (nextCombo - 1) * 3);
        setScore((s) => s + gained);
        setCheers((n) => n + 1);
        setBurstColour(action === 'dhol' ? 'orange' : action === 'cheer' ? 'rainbow' : 'violet');
        setBurstKey((k) => k + 1);
        if (action === 'cheer') sound.goldenSplash();
        else sound.danceTap(nextCombo);
        setFeedback(
          `${perfect ? 'PERFECT! ' : ''}${candidate.floatTitle} cheered! +${gained}`
        );
        setCues((prev) =>
          prev.map((c) => (c.id === candidate.id ? { ...c, resolved: true } : c))
        );
      } else {
        setCombo(0);
        sound.click();
        setFeedback('Wait until the float marker enters the glowing gold ring!');
      }
    },
    [paused]
  );

  useEffect(() => {
    if (paused) return;
    let rafId = 0;
    let last = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (!finishedRef.current) {
        setFloatOffset((prev) => (prev + dt * 62) % 140);

        const nextTime = Math.max(0, timeLeftRef.current - dt);
        timeLeftRef.current = nextTime;
        setTimeLeft(nextTime);

        if (nextTime <= 0 && !finishedRef.current) {
          finishedRef.current = true;
          onFinish({
            completed: true,
            pointsEarned: Math.max(60, scoreRef.current),
            headline: 'Grand Parade Leader!',
            summary: `The village cheered ${cheersRef.current} parade moments — Violet illuminates the sky!`,
            stats: [
              { label: 'Parade Cheers', value: `${cheersRef.current}` },
              { label: 'Score', value: `${scoreRef.current}` },
              { label: 'Best Finale', value: 'Complete!' },
            ],
          });
          return;
        }

        spawnTimerRef.current -= dt;
        if (spawnTimerRef.current <= 0) {
          spawnTimerRef.current = 1.65 + Math.random() * 0.65;
          const actions: ParadeAction[] = ['dhol', 'petals', 'cheer'];
          const action = actions[cueIdRef.current % actions.length];
          const floatTitle = FLOAT_NAMES[cueIdRef.current % FLOAT_NAMES.length];
          setCues((prev) => [
            ...prev.filter((c) => c.xPct > -12 && !c.resolved),
            {
              id: cueIdRef.current++,
              action,
              xPct: 96,
              resolved: false,
              floatTitle,
            },
          ]);
        }

        setCues((prev) =>
          prev
            .map((c) => ({ ...c, xPct: c.xPct - dt * 26 }))
            .filter((c) => c.xPct > -10 && !c.resolved)
        );
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [paused, onFinish]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (paused || finishedRef.current) return;
      if (e.key === '1') triggerAction('dhol');
      else if (e.key === '2') triggerAction('petals');
      else if (e.key === '3' || e.key === ' ') {
        e.preventDefault();
        triggerAction('cheer');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [paused, triggerAction]);

  return (
    <div className="flex flex-col bg-[#f3e5f5] select-none">
      {/* Status Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#1e1826]/15 bg-white px-4 py-2 text-xs sm:text-sm font-extrabold tabular-nums">
        <div className="flex items-center gap-4">
          <span className="text-[#5c1470]">Time: {Math.ceil(timeLeft)}s</span>
          <span className="text-[#1e1826]">Score: {score}</span>
          <span className="text-[#8e24aa]">Combo: {combo}x</span>
        </div>
        <span className="text-[11px] font-bold text-[#564c64]">
          Grand Finale · Press 1, 2, 3 or tap buttons
        </span>
      </div>

      {/* Illustrated 2.5D Parade Boulevard */}
      <div className="relative w-full aspect-[16/9] min-h-[300px] overflow-hidden">
        <img
          src={paradeBg}
          alt="Sunlit Indian Holi festival parade boulevard with lanterns and cheering crowds"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover"
        />

        <FestivalParticlesCanvas
          restoredColours={['red', 'orange', 'yellow', 'green', 'blue', 'indigo', 'violet']}
          burstKey={burstKey}
          burstColour={burstColour}
          density="high"
          showBirds
        />

        {/* Parade Hero Leading on the Left */}
        <div
          className="pointer-events-none absolute left-[4%] bottom-[16%] z-10 w-24 h-32 sm:w-32 sm:h-40 animate-dance-bounce drop-shadow-[0_12px_20px_rgba(0,0,0,0.4)]"
        >
          <TransparentSprite
            src={heroCharacterImg}
            alt="Parade leader cheering"
            forceFullColour
            className="w-full h-full"
          />
        </div>

        {/* Parade Float Rhythm Lane */}
        <div className="absolute inset-x-0 bottom-[22%] z-20 h-24 px-2">
          {/* Hit Zone Ring */}
          <div
            className="absolute left-[18%] top-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 sm:w-24 sm:h-24 rounded-full border-[5px] border-[#f4b400] bg-[#fff3c4]/30 shadow-[0_0_24px_rgba(244,180,0,0.65)]"
            aria-hidden="true"
          />

          {/* Scrolling Decorated Float Badges */}
          {cues.map((cue) => {
            const meta = ACTION_META[cue.action];
            return (
              <button
                key={cue.id}
                type="button"
                onClick={() => triggerAction(cue.action)}
                style={{
                  left: `${cue.xPct}%`,
                  transform: `translate(-50%, -50%) translateY(${Math.sin((floatOffset + cue.id * 30) * 0.08) * 6}px)`,
                  backgroundColor: meta.hex,
                }}
                className="absolute top-1/2 flex flex-col items-center justify-center rounded-2xl border-[3px] border-white px-3.5 py-2 text-white shadow-[0_8px_18px_rgba(0,0,0,0.38)] cursor-pointer active:scale-95"
                aria-label={`${cue.floatTitle} — press ${meta.key} to ${meta.label}`}
              >
                <span className="text-xl leading-none font-bold">{meta.symbol}</span>
                <span className="text-[10px] font-extrabold whitespace-nowrap mt-0.5">
                  {meta.label}
                </span>
              </button>
            );
          })}
        </div>

        <div className="absolute inset-x-0 bottom-2 z-20 flex justify-center px-3">
          <span className="rounded-xl border-2 border-[#1e1826] bg-[#fffaf4]/92 px-3.5 py-1 text-xs sm:text-sm font-extrabold text-[#1e1826] shadow-md">
            {feedback}
          </span>
        </div>
      </div>

      {/* Three Tactile Parade Action Buttons */}
      <div className="bg-[#fffaf4] border-t-2 border-[#1e1826]/15 p-3 grid grid-cols-3 gap-2.5">
        {(['dhol', 'petals', 'cheer'] as ParadeAction[]).map((action) => {
          const meta = ACTION_META[action];
          return (
            <button
              key={action}
              type="button"
              onClick={() => triggerAction(action)}
              className="storybook-btn rounded-2xl border-[3px] border-[#1e1826] py-3 px-2 text-white font-display text-sm sm:text-lg font-bold cursor-pointer flex flex-col items-center justify-center gap-0.5"
              style={{ backgroundColor: meta.hex }}
            >
              <span className="text-xl leading-none">{meta.symbol}</span>
              <span>
                {meta.label} ({meta.key})
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
