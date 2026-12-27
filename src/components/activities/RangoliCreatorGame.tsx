import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import rangoliBg from '../../assets/images/activity_rangoli_creator.jpg';
import { sound } from '../../game/sound';
import type { ActivityResult } from '../ActivityShell';
import { FestivalParticlesCanvas } from '../FestivalParticlesCanvas';

interface RangoliCreatorGameProps {
  paused: boolean;
  runId: number;
  onFinish: (result: ActivityResult) => void;
}

type RangoliColourKey = 'indigo' | 'blue' | 'violet' | 'yellow' | 'orange' | 'red';

interface ColourBowl {
  key: RangoliColourKey;
  label: string;
  symbol: string;
  hex: string;
}

const BOWLS: ColourBowl[] = [
  { key: 'indigo', label: 'Indigo', symbol: '◆', hex: '#3949ab' },
  { key: 'blue', label: 'Blue', symbol: '●', hex: '#1e88e5' },
  { key: 'violet', label: 'Violet', symbol: '▲', hex: '#8e24aa' },
  { key: 'yellow', label: 'Yellow', symbol: '★', hex: '#f4b400' },
  { key: 'orange', label: 'Orange', symbol: '⬟', hex: '#fb8c00' },
  { key: 'red', label: 'Red', symbol: '♥', hex: '#e53935' },
];

const BOWL_MAP: Record<RangoliColourKey, ColourBowl> = BOWLS.reduce(
  (acc, b) => {
    acc[b.key] = b;
    return acc;
  },
  {} as Record<RangoliColourKey, ColourBowl>
);

interface PetalSlot {
  id: string;
  ring: 'center' | 'inner' | 'outer';
  idx: number;
  target: RangoliColourKey;
}

interface PatternSpec {
  name: string;
  slots: PetalSlot[];
}

const PATTERNS: PatternSpec[] = [
  {
    name: 'Lotus Ring',
    slots: [
      { id: 'c', ring: 'center', idx: 0, target: 'yellow' },
      ...Array.from({ length: 8 }).map((_, i) => ({
        id: `in-${i}`,
        ring: 'inner' as const,
        idx: i,
        target: (i % 2 === 0 ? 'indigo' : 'blue') as RangoliColourKey,
      })),
    ],
  },
  {
    name: 'Festive Sunburst',
    slots: [
      { id: 'c', ring: 'center', idx: 0, target: 'orange' },
      ...Array.from({ length: 8 }).map((_, i) => ({
        id: `in-${i}`,
        ring: 'inner' as const,
        idx: i,
        target: (i % 2 === 0 ? 'red' : 'yellow') as RangoliColourKey,
      })),
      ...Array.from({ length: 8 }).map((_, i) => ({
        id: `out-${i}`,
        ring: 'outer' as const,
        idx: i,
        target: (i % 2 === 0 ? 'indigo' : 'violet') as RangoliColourKey,
      })),
    ],
  },
];

export function RangoliCreatorGame({ paused, runId, onFinish }: RangoliCreatorGameProps) {
  const [patternIdx, setPatternIdx] = useState(0);
  const [selected, setSelected] = useState<RangoliColourKey>('indigo');
  const [filled, setFilled] = useState<Record<string, RangoliColourKey>>({});
  const [mistakes, setMistakes] = useState(0);
  const [score, setScore] = useState(0);
  const [burstKey, setBurstKey] = useState(0);
  const [feedback, setFeedback] = useState(
    'Select a coloured powder bowl and tap the matching petals!'
  );

  useEffect(() => {
    setPatternIdx(0);
    setSelected('indigo');
    setFilled({});
    setMistakes(0);
    setScore(0);
    setBurstKey(0);
    setFeedback('Select a coloured powder bowl and tap the matching petals!');
  }, [runId]);

  const pattern = PATTERNS[patternIdx];
  const completedInPattern = pattern.slots.filter((s) => filled[s.id] === s.target).length;
  const totalInPattern = pattern.slots.length;

  const handleSlotClick = (slot: PetalSlot) => {
    if (paused || filled[slot.id] === slot.target) return;
    if (selected === slot.target) {
      sound.danceTap(completedInPattern);
      const nextFilled = { ...filled, [slot.id]: selected };
      setFilled(nextFilled);
      setScore((s) => s + 20);
      setFeedback(`Beautiful! ${BOWL_MAP[selected].label} powder filled!`);

      const doneNow = pattern.slots.every((sl) => nextFilled[sl.id] === sl.target);
      if (doneNow) {
        setBurstKey((k) => k + 1);
        sound.goldenSplash();
        if (patternIdx < PATTERNS.length - 1) {
          setFeedback(`${pattern.name} complete! Starting ${PATTERNS[patternIdx + 1].name}…`);
          window.setTimeout(() => {
            setPatternIdx((p) => p + 1);
            setFilled({});
          }, 950);
        } else {
          const bonus = mistakes === 0 ? 50 : 20;
          window.setTimeout(() => {
            onFinish({
              completed: true,
              pointsEarned: score + 20 + bonus,
              headline: 'Rangoli Artist!',
              summary: `Both festive rangolis completed cleanly! Indigo energy fills the courtyard.`,
              stats: [
                { label: 'Patterns', value: `${PATTERNS.length}/${PATTERNS.length}` },
                { label: 'Misplaced', value: `${mistakes}` },
                { label: 'Bonus', value: `+${bonus}` },
              ],
            });
          }, 850);
        }
      }
    } else {
      sound.wrong();
      setMistakes((m) => m + 1);
      setFeedback(
        `This petal needs ${BOWL_MAP[slot.target].label} (${BOWL_MAP[slot.target].symbol}) powder!`
      );
    }
  };

  const handleHint = () => {
    const nextMissing = pattern.slots.find((s) => filled[s.id] !== s.target);
    if (!nextMissing) return;
    setSelected(nextMissing.target);
    setFeedback(
      `Hint: Switch to ${BOWL_MAP[nextMissing.target].label} ${BOWL_MAP[nextMissing.target].symbol} and tap the glowing petal!`
    );
    sound.click();
  };

  return (
    <div className="flex flex-col bg-[#eceff8] select-none">
      {/* Status Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#1e1826]/15 bg-white px-4 py-2 text-xs sm:text-sm font-extrabold tabular-nums">
        <div className="flex items-center gap-4">
          <span className="text-[#232e73]">
            Pattern {patternIdx + 1}/{PATTERNS.length}: {pattern.name}
          </span>
          <span className="text-[#1e1826]">
            Filled: {completedInPattern}/{totalInPattern}
          </span>
          <span className="text-[#564c64]">Score: {score}</span>
        </div>
        <button
          type="button"
          onClick={handleHint}
          className="inline-flex items-center gap-1 rounded-lg border-2 border-[#3949ab] bg-[#e8eaf6] px-2.5 py-1 text-xs font-extrabold text-[#232e73] hover:bg-[#d5dbf5] cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          Hint
        </button>
      </div>

      {/* Illustrated 2.5D Rangoli Courtyard Plaza */}
      <div className="relative w-full aspect-[16/9] min-h-[320px] overflow-hidden flex items-center justify-center">
        <img
          src={rangoliBg}
          alt="Top-down sunlit Indian village circular courtyard plaza surrounded by rainbow powder bowls and diyas"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover"
        />

        <FestivalParticlesCanvas
          restoredColours={['indigo', 'blue', 'violet', 'yellow', 'orange']}
          burstKey={burstKey}
          burstColour="indigo"
          showBirds={false}
        />

        {/* Interactive Mandala SVG perfectly centered over the etched plaza guide circle */}
        <svg
          viewBox="-180 -180 360 360"
          className="relative z-10 w-[56%] max-w-[380px] h-auto drop-shadow-[0_6px_16px_rgba(30,24,38,0.28)]"
          role="group"
          aria-label={`Interactive rangoli pattern ${pattern.name}`}
        >
          {/* Outer petals */}
          {pattern.slots
            .filter((s) => s.ring === 'outer')
            .map((slot) => {
              const ang = (slot.idx * 360) / 8;
              const isDone = filled[slot.id] === slot.target;
              const targetMeta = BOWL_MAP[slot.target];
              return (
                <g
                  key={slot.id}
                  transform={`rotate(${ang})`}
                  onClick={() => handleSlotClick(slot)}
                  className="cursor-pointer"
                >
                  <path
                    d="M0 -148 C28 -122, 26 -88, 0 -76 C-26 -88, -28 -122, 0 -148 Z"
                    fill={isDone ? targetMeta.hex : 'rgba(255,250,244,0.88)'}
                    stroke={isDone ? '#1e1826' : targetMeta.hex}
                    strokeWidth={isDone ? 3 : 3.5}
                    className="transition-colors duration-300"
                  />
                  {!isDone && (
                    <text
                      x="0"
                      y="-108"
                      textAnchor="middle"
                      fontSize="16"
                      fontWeight="900"
                      fill={targetMeta.hex}
                    >
                      {targetMeta.symbol}
                    </text>
                  )}
                </g>
              );
            })}

          {/* Inner petals */}
          {pattern.slots
            .filter((s) => s.ring === 'inner')
            .map((slot) => {
              const ang = (slot.idx * 360) / 8 + 22.5;
              const isDone = filled[slot.id] === slot.target;
              const targetMeta = BOWL_MAP[slot.target];
              return (
                <g
                  key={slot.id}
                  transform={`rotate(${ang})`}
                  onClick={() => handleSlotClick(slot)}
                  className="cursor-pointer"
                >
                  <path
                    d="M0 -98 C24 -76, 22 -46, 0 -36 C-22 -46, -24 -76, 0 -98 Z"
                    fill={isDone ? targetMeta.hex : 'rgba(255,250,244,0.9)'}
                    stroke={isDone ? '#1e1826' : targetMeta.hex}
                    strokeWidth={isDone ? 3 : 3.5}
                    className="transition-colors duration-300"
                  />
                  {!isDone && (
                    <text
                      x="0"
                      y="-62"
                      textAnchor="middle"
                      fontSize="15"
                      fontWeight="900"
                      fill={targetMeta.hex}
                    >
                      {targetMeta.symbol}
                    </text>
                  )}
                </g>
              );
            })}

          {/* Center jewel */}
          {pattern.slots
            .filter((s) => s.ring === 'center')
            .map((slot) => {
              const isDone = filled[slot.id] === slot.target;
              const targetMeta = BOWL_MAP[slot.target];
              return (
                <g
                  key={slot.id}
                  onClick={() => handleSlotClick(slot)}
                  className="cursor-pointer"
                >
                  <circle
                    cx="0"
                    cy="0"
                    r="34"
                    fill={isDone ? targetMeta.hex : 'rgba(255,250,244,0.95)'}
                    stroke={isDone ? '#1e1826' : targetMeta.hex}
                    strokeWidth="3.5"
                    className="transition-colors duration-300"
                  />
                  {!isDone && (
                    <text
                      x="0"
                      y="7"
                      textAnchor="middle"
                      fontSize="20"
                      fontWeight="900"
                      fill={targetMeta.hex}
                    >
                      {targetMeta.symbol}
                    </text>
                  )}
                </g>
              );
            })}
        </svg>

        <div className="absolute inset-x-0 bottom-2 z-20 flex justify-center px-3">
          <span className="rounded-xl border-2 border-[#1e1826] bg-[#fffaf4]/94 px-3.5 py-1 text-xs sm:text-sm font-extrabold text-[#1e1826] shadow-md">
            {feedback}
          </span>
        </div>
      </div>

      {/* Powder Bowl Palette */}
      <div className="bg-[#fffaf4] border-t-2 border-[#1e1826]/15 px-3 py-3 flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
        {BOWLS.map((bowl) => {
          const isActive = selected === bowl.key;
          return (
            <button
              key={bowl.key}
              type="button"
              onClick={() => {
                setSelected(bowl.key);
                sound.click();
              }}
              className={`storybook-btn inline-flex items-center gap-1.5 rounded-2xl border-[3px] px-3.5 py-2 text-xs sm:text-sm font-extrabold text-white cursor-pointer transition-transform ${
                isActive ? 'scale-105 border-[#1e1826] ring-2 ring-[#3949ab]/50' : 'border-[#1e1826]/60 opacity-85'
              }`}
              style={{ backgroundColor: bowl.hex }}
            >
              <span className="text-base leading-none">{bowl.symbol}</span>
              <span>{bowl.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
