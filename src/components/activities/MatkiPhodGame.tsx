import { useCallback, useEffect, useRef, useState } from 'react';
import matkiPhodBg from '../../assets/images/activity_matki_phod.jpg';
import { sound } from '../../game/sound';
import type { ActivityResult } from '../ActivityShell';
import { FestivalParticlesCanvas } from '../FestivalParticlesCanvas';

interface MatkiPhodGameProps {
  paused: boolean;
  runId: number;
  onFinish: (result: ActivityResult) => void;
}

type PatternId = 'zigzag' | 'dots' | 'stripes' | 'star';

interface PotSpec {
  id: number;
  colourName: string;
  bodyHex: string;
  accentHex: string;
  pattern: PatternId;
  patternLabel: string;
  isReward: boolean;
  swayDuration: number;
  swayDelay: number;
  ropeLen: number;
  state: 'hanging' | 'broken' | 'wobble';
}

const PALETTES: Array<{ name: string; body: string; accent: string }> = [
  { name: 'Orange', body: '#fb8c00', accent: '#fff3c4' },
  { name: 'Red', body: '#e53935', accent: '#ffd6d6' },
  { name: 'Blue', body: '#1e88e5', accent: '#d6ecff' },
  { name: 'Green', body: '#2e9e5b', accent: '#d5f2df' },
  { name: 'Violet', body: '#8e24aa', accent: '#f1daf7' },
];

const PATTERNS: Array<{ id: PatternId; label: string; symbol: string }> = [
  { id: 'star', label: 'Star Emblem', symbol: '★' },
  { id: 'zigzag', label: 'Zigzag Band', symbol: '〰' },
  { id: 'dots', label: 'Polka Dots', symbol: '● ●' },
  { id: 'stripes', label: 'Wave Stripes', symbol: '≡' },
];

const ROUND_TIME = 45;

function generateRound(roundNum: number): { pots: PotSpec[]; clueText: string } {
  const count = Math.min(5, 3 + Math.floor((roundNum - 1) / 2));
  const usedKeys = new Set<string>();
  const pots: PotSpec[] = [];

  for (let i = 0; i < count; i += 1) {
    let pal = PALETTES[(i + roundNum) % PALETTES.length];
    let pat = PATTERNS[(i * 2 + roundNum) % PATTERNS.length];
    let guard = 0;
    while (usedKeys.has(`${pal.name}-${pat.id}`) && guard < 20) {
      pal = PALETTES[Math.floor(Math.random() * PALETTES.length)];
      pat = PATTERNS[Math.floor(Math.random() * PATTERNS.length)];
      guard += 1;
    }
    usedKeys.add(`${pal.name}-${pat.id}`);
    pots.push({
      id: roundNum * 10 + i,
      colourName: pal.name,
      bodyHex: pal.body,
      accentHex: pal.accent,
      pattern: pat.id,
      patternLabel: pat.label,
      isReward: false,
      swayDuration: Math.max(1.7, 3.1 - roundNum * 0.14) + Math.random() * 0.5,
      swayDelay: -Math.random() * 2.5,
      ropeLen: 52 + (i % 2) * 34,
      state: 'hanging',
    });
  }

  const rewardIdx = Math.floor(Math.random() * pots.length);
  pots[rewardIdx].isReward = true;
  const target = pots[rewardIdx];
  const patMeta = PATTERNS.find((p) => p.id === target.pattern)!;

  return {
    pots,
    clueText: `${target.colourName} pot with ${patMeta.label} (${patMeta.symbol})`,
  };
}

function PotPatternSVG({ pattern, accent }: { pattern: PatternId; accent: string }) {
  if (pattern === 'star') {
    return (
      <path
        d="M50 38 L54 49 L66 49 L56 56 L60 67 L50 60 L40 67 L44 56 L34 49 L46 49 Z"
        fill={accent}
        stroke="#1e1826"
        strokeWidth="2"
      />
    );
  }
  if (pattern === 'zigzag') {
    return (
      <path
        d="M22 52 L32 42 L42 52 L52 42 L62 52 L72 42 L80 52"
        fill="none"
        stroke={accent}
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    );
  }
  if (pattern === 'dots') {
    return (
      <g fill={accent}>
        <circle cx="32" cy="52" r="5.5" />
        <circle cx="50" cy="46" r="5.5" />
        <circle cx="68" cy="52" r="5.5" />
        <circle cx="41" cy="64" r="4.5" />
        <circle cx="59" cy="64" r="4.5" />
      </g>
    );
  }
  return (
    <g stroke={accent} strokeWidth="4.5" strokeLinecap="round">
      <line x1="22" y1="45" x2="78" y2="45" />
      <line x1="20" y1="56" x2="80" y2="56" />
      <line x1="26" y1="67" x2="74" y2="67" />
    </g>
  );
}

export function MatkiPhodGame({ paused, runId, onFinish }: MatkiPhodGameProps) {
  const [timeLeft, setTimeLeft] = useState(ROUND_TIME);
  const [roundNum, setRoundNum] = useState(1);
  const [score, setScore] = useState(0);
  const [smashed, setSmashed] = useState(0);
  const [decoysHit, setDecoysHit] = useState(0);
  const [roundData, setRoundData] = useState(() => generateRound(1));
  const [feedback, setFeedback] = useState('Follow the clue and smash the reward matki!');
  const [burst, setBurst] = useState<{ key: number; idx: number; total: number; color: string } | null>(null);
  const [ballAnim, setBallAnim] = useState<{ key: number; toPct: number; color: string } | null>(null);

  const finishedRef = useRef(false);
  const timeLeftRef = useRef(ROUND_TIME);
  const animSeqRef = useRef(1);
  const scoreRef = useRef(0);
  const smashedRef = useRef(0);
  const decoysRef = useRef(0);
  scoreRef.current = score;
  smashedRef.current = smashed;
  decoysRef.current = decoysHit;

  useEffect(() => {
    finishedRef.current = false;
    timeLeftRef.current = ROUND_TIME;
    setTimeLeft(ROUND_TIME);
    setRoundNum(1);
    setScore(0);
    setSmashed(0);
    setDecoysHit(0);
    setRoundData(generateRound(1));
    setFeedback('Follow the clue and smash the reward matki!');
    setBurst(null);
    setBallAnim(null);
  }, [runId]);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => {
      if (finishedRef.current) return;
      const nextTime = Math.max(0, timeLeftRef.current - 0.1);
      timeLeftRef.current = nextTime;
      setTimeLeft(nextTime);
      if (nextTime <= 0 && !finishedRef.current) {
        finishedRef.current = true;
        window.clearInterval(id);
        const totalPts = Math.max(40, scoreRef.current);
        onFinish({
          pointsEarned: totalPts,
          headline: smashedRef.current >= 6 ? 'Matki Phod Master!' : 'Great Pot Aiming!',
          summary:
            decoysRef.current === 0
              ? 'Sharp eyes! Every single smash hit the right reward pot.'
              : 'Double-check both colour and pattern symbols to skip decoy pots!',
          stats: [
            { label: 'Pots Smashed', value: `${smashedRef.current}` },
            { label: 'Decoys Hit', value: `${decoysRef.current}` },
            { label: 'Round Reached', value: `${roundNum}` },
          ],
        });
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [paused, onFinish, roundNum]);

  const handleThrowAtPot = useCallback(
    (pot: PotSpec, idx: number) => {
      if (paused || finishedRef.current || pot.state === 'broken') return;
      const toPct = ((idx + 0.5) / roundData.pots.length) * 100;
      const ballKey = animSeqRef.current++;
      setBallAnim({ key: ballKey, toPct, color: pot.bodyHex });

      if (pot.isReward) {
        sound.potBreak();
        const gained = 35 + Math.min(20, roundNum * 3);
        setScore((s) => s + gained);
        setSmashed((n) => n + 1);
        setFeedback(`SMASH! Reward matki burst! +${gained} Rang Points!`);
        const burstKey = animSeqRef.current++;
        setBurst({ key: burstKey, idx, total: roundData.pots.length, color: pot.bodyHex });
        setRoundData((prev) => ({
          ...prev,
          pots: prev.pots.map((p) => (p.id === pot.id ? { ...p, state: 'broken' } : p)),
        }));

        window.setTimeout(() => {
          if (finishedRef.current) return;
          const nextRound = roundNum + 1;
          setRoundNum(nextRound);
          setRoundData(generateRound(nextRound));
          setBurst(null);
        }, 560);
      } else {
        sound.decoyBuzz();
        setDecoysHit((n) => n + 1);
        setScore((s) => Math.max(0, s - 10));
        setFeedback('Decoy pot! Look closely at the colour & pattern clue (-10).');
        setRoundData((prev) => ({
          ...prev,
          pots: prev.pots.map((p) => (p.id === pot.id ? { ...p, state: 'wobble' } : p)),
        }));
        window.setTimeout(() => {
          setRoundData((prev) => ({
            ...prev,
            pots: prev.pots.map((p) => (p.id === pot.id && p.state === 'wobble' ? { ...p, state: 'hanging' } : p)),
          }));
        }, 380);
      }
    },
    [paused, roundData.pots.length, roundNum]
  );

  return (
    <div className="flex flex-col bg-gradient-to-b from-[#fff1dc] via-[#fffaf2] to-[#f4dfb7] select-none">
      {/* Top Status Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#1e1826]/15 bg-white px-4 py-2 text-xs sm:text-sm font-extrabold tabular-nums">
        <div className="flex items-center gap-4">
          <span className="text-[#1e1826]">Time: {Math.ceil(timeLeft)}s</span>
          <span className="text-[#b35900]">Score: {score}</span>
          <span className="text-[#564c64]">Smashed: {smashed}</span>
        </div>
        <span className="text-xs font-extrabold text-[#1e1826]">
          Tap the matching pot!
        </span>
      </div>

      {/* Prominent Clue Banner */}
      <div className="mx-4 mt-4 rounded-2xl border-[3px] border-[#1e1826] bg-[#fffaf4] px-4 py-3 text-center shadow-sm">
        <div className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#564c64]">
          Reward Pot Clue
        </div>
        <div className="mt-0.5 font-display text-xl sm:text-2xl font-bold text-[#1e1826]">
          {roundData.clueText}
        </div>
      </div>

      {/* Hanging Rope & Swaying Clay Pots Arena over Illustrated 2.5D Haveli Archway */}
      <div className="relative mt-3 mx-4 mb-3 rounded-3xl border-[3px] border-[#1e1826] min-h-[320px] sm:min-h-[360px] overflow-hidden game-touch-surface shadow-inner">
        <img
          src={matkiPhodBg}
          alt="Sunlit Indian haveli courtyard archway for Matki Phod"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(255,248,232,0.08) 0%, rgba(255,248,232,0.0) 65%, rgba(30,24,38,0.18) 100%)',
          }}
        />
        <FestivalParticlesCanvas
          restoredColours={['red', 'orange', 'yellow', 'violet']}
          burstKey={burst?.key ?? 0}
          burstColour="orange"
          showBirds={false}
        />
        {/* Wooden rope beam anchored directly along top arch edge */}
        <div className="absolute inset-x-0 top-0 h-4 bg-[#6d3e1e]/90 border-b-[3px] border-[#1e1826]" />

        {/* Pots row */}
        <div className="relative z-10 flex items-start justify-around px-4 pt-3 h-full">
          {roundData.pots.map((pot, idx) => (
            <button
              key={pot.id}
              type="button"
              disabled={pot.state === 'broken'}
              onClick={() => handleThrowAtPot(pot, idx)}
              className={`group flex flex-col items-center cursor-pointer focus:outline-none disabled:cursor-default ${
                pot.state === 'wobble' ? 'animate-shake-light' : 'animate-sway-rope'
              }`}
              style={{
                animationDuration: `${pot.swayDuration}s`,
                animationDelay: `${pot.swayDelay}s`,
              }}
              aria-label={`${pot.colourName} pot with ${pot.patternLabel}`}
            >
              {/* Hanging Rope */}
              <span
                className="block w-[4px] bg-[#5d4037] border-x border-[#1e1826]/40"
                style={{ height: `${pot.ropeLen}px` }}
              />

              {/* Matki clay pot SVG */}
              {pot.state === 'broken' ? (
                <div className="w-[82px] h-[78px] flex items-center justify-center">
                  <svg width="78" height="72" viewBox="0 0 80 72">
                    <path d="M12 46 L30 34 L36 52 Z" fill={pot.bodyHex} stroke="#1e1826" strokeWidth="2.5" />
                    <path d="M46 28 L66 38 L52 54 Z" fill={pot.bodyHex} stroke="#1e1826" strokeWidth="2.5" />
                    <path d="M26 56 L42 46 L48 64 Z" fill={pot.accentHex} stroke="#1e1826" strokeWidth="2" />
                  </svg>
                </div>
              ) : (
                <div className="transition-transform group-hover:scale-105 group-active:scale-95">
                  <svg width="92" height="86" viewBox="0 0 100 92">
                    {/* Neck */}
                    <rect
                      x="32"
                      y="6"
                      width="36"
                      height="13"
                      rx="6"
                      fill={pot.bodyHex}
                      stroke="#1e1826"
                      strokeWidth="3.2"
                    />
                    {/* Pot belly */}
                    <ellipse
                      cx="50"
                      cy="52"
                      rx="38"
                      ry="33"
                      fill={pot.bodyHex}
                      stroke="#1e1826"
                      strokeWidth="3.5"
                    />
                    <PotPatternSVG pattern={pot.pattern} accent={pot.accentHex} />
                    {/* Shine */}
                    <ellipse cx="32" cy="36" rx="6" ry="11" fill="#ffffff" opacity="0.28" transform="rotate(-18 32 36)" />
                  </svg>
                  <div className="mt-0.5 rounded-full bg-white/90 border border-[#1e1826]/30 px-2 py-0.5 text-[10px] font-extrabold text-[#1e1826]">
                    {pot.colourName}
                  </div>
                </div>
              )}
            </button>
          ))}
        </div>

        {/* Gulal Burst Particles on Smash */}
        {burst && (
          <div
            key={`burst-${burst.key}`}
            className="pointer-events-none absolute top-[45%] z-20"
            style={{ left: `${((burst.idx + 0.5) / burst.total) * 100}%` }}
          >
            {Array.from({ length: 12 }).map((_, i) => {
              const ang = (Math.PI * 2 * i) / 12;
              const dist = 58 + (i % 3) * 28;
              return (
                <span
                  key={i}
                  className="absolute h-5 w-5 rounded-full"
                  style={{
                    backgroundColor: i % 2 === 0 ? burst.color : '#f4b400',
                    animation: 'gulalBurst 520ms ease-out forwards',
                    ['--bx' as string]: `${Math.cos(ang) * dist}px`,
                    ['--by' as string]: `${Math.sin(ang) * dist}px`,
                  }}
                />
              );
            })}
          </div>
        )}

        {/* Quick virtual colour ball indicator */}
        {ballAnim && (
          <div
            key={`ball-${ballAnim.key}`}
            className="pointer-events-none absolute bottom-3 w-7 h-7 rounded-full border-[3px] border-[#1e1826] transition-all duration-200 animate-pop-in"
            style={{
              left: `calc(${ballAnim.toPct}% - 14px)`,
              backgroundColor: ballAnim.color,
            }}
          />
        )}
      </div>

      <p className="px-4 pb-4 text-center text-xs sm:text-sm font-bold text-[#1e1826]">
        {feedback}
      </p>
    </div>
  );
}
