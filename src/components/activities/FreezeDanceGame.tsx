import { useCallback, useEffect, useRef, useState } from 'react';
import freezeDanceBg from '../../assets/images/activity_freeze_dance.jpg';
import heroCharacterImg from '../../assets/images/hero_character.jpg';
import { music } from '../../game/music';
import { sound } from '../../game/sound';
import type { ActivityResult } from '../ActivityShell';
import { FestivalParticlesCanvas } from '../FestivalParticlesCanvas';
import { TransparentSprite } from '../TransparentSprite';

interface FreezeDanceGameProps {
  paused: boolean;
  runId: number;
  onFinish: (result: ActivityResult) => void;
}

type StagePhase = 'dance' | 'warning' | 'freeze' | 'colour-tag';

interface ColourPad {
  id: 'red' | 'yellow' | 'green' | 'blue';
  label: string;
  symbol: string;
  hex: string;
  dark: string;
}

const COLOUR_PADS: ColourPad[] = [
  { id: 'red', label: 'Red', symbol: '◆', hex: '#e53935', dark: '#a31c19' },
  { id: 'yellow', label: 'Yellow', symbol: '★', hex: '#f4b400', dark: '#9c6e00' },
  { id: 'green', label: 'Green', symbol: '●', hex: '#2e9e5b', dark: '#1b6b3b' },
  { id: 'blue', label: 'Blue', symbol: '▲', hex: '#1e88e5', dark: '#125699' },
];

const TOTAL_SECONDS = 50;

export function FreezeDanceGame({ paused, runId, onFinish }: FreezeDanceGameProps) {
  const [timeLeft, setTimeLeft] = useState(TOTAL_SECONDS);
  const [stagePhase, setStagePhase] = useState<StagePhase>('dance');
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [tagsHit, setTagsHit] = useState(0);
  const [freezeFails, setFreezeFails] = useState(0);
  const [targetPad, setTargetPad] = useState<ColourPad>(COLOUR_PADS[0]);
  const [playerDancing, setPlayerDancing] = useState(false);
  const [feedback, setFeedback] = useState('Tap DANCE or press Space while music plays!');
  const [flashErr, setFlashErr] = useState(false);
  const [burstKey, setBurstKey] = useState(0);

  const phaseTimerRef = useRef(3.2);
  const timeLeftRef = useRef(TOTAL_SECONDS);
  const finishedRef = useRef(false);
  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const bestComboRef = useRef(0);
  const tagsHitRef = useRef(0);
  const freezeFailsRef = useRef(0);
  const stagePhaseRef = useRef<StagePhase>('dance');

  scoreRef.current = score;
  comboRef.current = combo;
  bestComboRef.current = bestCombo;
  tagsHitRef.current = tagsHit;
  freezeFailsRef.current = freezeFails;
  stagePhaseRef.current = stagePhase;

  useEffect(() => {
    finishedRef.current = false;
    timeLeftRef.current = TOTAL_SECONDS;
    setTimeLeft(TOTAL_SECONDS);
    setStagePhase('dance');
    setScore(0);
    setCombo(0);
    setBestCombo(0);
    setTagsHit(0);
    setFreezeFails(0);
    setPlayerDancing(false);
    setFeedback('Tap DANCE or press Space while music plays!');
    phaseTimerRef.current = 3.2;
    music.setFreezePaused(false);
    return () => {
      music.setFreezePaused(false);
    };
  }, [runId]);

  const registerDanceBeat = useCallback(() => {
    if (paused || finishedRef.current) return;
    const phase = stagePhaseRef.current;

    if (phase === 'freeze') {
      setCombo(0);
      setFreezeFails((n) => n + 1);
      setFlashErr(true);
      setFeedback('Oops! You moved during FREEZE! Hold still!');
      sound.decoyBuzz();
      window.setTimeout(() => setFlashErr(false), 320);
      return;
    }

    if (phase === 'dance' || phase === 'warning') {
      setPlayerDancing(true);
      const nextCombo = comboRef.current + 1;
      setCombo(nextCombo);
      setBestCombo((b) => Math.max(b, nextCombo));
      const gained = 6 + Math.min(8, Math.floor(nextCombo / 3) * 2);
      setScore((s) => s + gained);
      setFeedback(`Grooving! +${gained} (${nextCombo}x combo)`);
      sound.danceTap(nextCombo);
      window.setTimeout(() => setPlayerDancing(false), 300);
    }
  }, [paused]);

  const handleTagTap = useCallback(
    (pad: ColourPad) => {
      if (paused || finishedRef.current || stagePhaseRef.current !== 'colour-tag') return;
      if (pad.id === targetPad.id) {
        setTagsHit((n) => n + 1);
        const nextCombo = comboRef.current + 2;
        setCombo(nextCombo);
        setBestCombo((b) => Math.max(b, nextCombo));
        setScore((s) => s + 32);
        setBurstKey((k) => k + 1);
        sound.goldenSplash();
        setFeedback(`Colour Tag matched (${pad.label} ${pad.symbol})! +32`);
        setStagePhase('dance');
        phaseTimerRef.current = 3.4 + Math.random() * 1.4;
        music.setFreezePaused(false);
      } else {
        setCombo(0);
        setFlashErr(true);
        sound.wrong();
        setFeedback(`Try ${targetPad.label} ${targetPad.symbol}!`);
        window.setTimeout(() => setFlashErr(false), 260);
      }
    },
    [paused, targetPad]
  );

  useEffect(() => {
    if (paused) {
      music.setFreezePaused(true);
      return;
    }
    music.setFreezePaused(stagePhaseRef.current === 'freeze');

    let rafId = 0;
    let last = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.08, (now - last) / 1000);
      last = now;

      if (!finishedRef.current) {
        const nextTime = Math.max(0, timeLeftRef.current - dt);
        timeLeftRef.current = nextTime;
        setTimeLeft(nextTime);

        if (nextTime <= 0 && !finishedRef.current) {
          finishedRef.current = true;
          music.setFreezePaused(false);
          const finalPoints = Math.max(45, scoreRef.current);
          onFinish({
            pointsEarned: finalPoints,
            headline: finalPoints >= 200 ? 'Dance Floor Legend!' : 'Awesome Freeze Moves!',
            summary:
              freezeFailsRef.current === 0
                ? 'Zero freeze slips — incredible rhythm and focus!'
                : 'Great dancing! Watch the big STOP banner to nail every freeze.',
            stats: [
              { label: 'Best Combo', value: `${bestComboRef.current}x` },
              { label: 'Colour Tags', value: `${tagsHitRef.current}` },
              { label: 'Freeze Slips', value: `${freezeFailsRef.current}` },
            ],
          });
          return;
        }

        phaseTimerRef.current -= dt;
        if (phaseTimerRef.current <= 0) {
          const cur = stagePhaseRef.current;
          if (cur === 'dance') {
            setStagePhase('warning');
            phaseTimerRef.current = 0.85;
            setFeedback('Get ready to FREEZE…');
          } else if (cur === 'warning') {
            setStagePhase('freeze');
            phaseTimerRef.current = 2.0 + Math.random() * 0.9;
            music.setFreezePaused(true);
            sound.freezeStop();
            setFeedback('FREEZE! Hands off Dance until music returns!');
          } else if (cur === 'freeze') {
            if (Math.random() < 0.58) {
              const pick = COLOUR_PADS[Math.floor(Math.random() * COLOUR_PADS.length)];
              setTargetPad(pick);
              setStagePhase('colour-tag');
              phaseTimerRef.current = 4.2;
              music.setFreezePaused(false);
              setFeedback(`COLOUR TAG! Tap ${pick.label} ${pick.symbol}!`);
            } else {
              setStagePhase('dance');
              phaseTimerRef.current = 3.0 + Math.random() * 1.6;
              music.setFreezePaused(false);
              setFeedback('MUSIC ON! Tap DANCE to the beat!');
            }
          } else {
            setStagePhase('dance');
            phaseTimerRef.current = 3.2;
            music.setFreezePaused(false);
            setFeedback('Back to dancing!');
          }
        }
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [paused, onFinish]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (paused || finishedRef.current) return;
      if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        if (!e.repeat) registerDanceBeat();
      } else if (stagePhaseRef.current === 'colour-tag') {
        const keyMap: Record<string, number> = { '1': 0, '2': 1, '3': 2, '4': 3 };
        const idx = keyMap[e.key];
        if (idx !== undefined) handleTagTap(COLOUR_PADS[idx]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [paused, registerDanceBeat, handleTagTap]);

  const isFrozen = stagePhase === 'freeze';
  const isTag = stagePhase === 'colour-tag';
  const isWarn = stagePhase === 'warning';

  const bannerStyle = isFrozen
    ? { bg: '#1e1826', text: '#ffffff', label: 'FREEZE! STOP!' }
    : isTag
      ? {
          bg: targetPad.hex,
          text: '#ffffff',
          label: `TAG: ${targetPad.label.toUpperCase()} ${targetPad.symbol}`,
        }
      : isWarn
        ? { bg: '#fb8c00', text: '#ffffff', label: 'READY… FREEZE SOON!' }
        : { bg: '#2e9e5b', text: '#ffffff', label: 'DANCE! TAP THE BEAT!' };

  return (
    <div className={`flex flex-col select-none ${flashErr ? 'animate-shake-light' : ''}`}>
      {/* Top Status Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#1e1826]/15 bg-white px-4 py-2 text-xs sm:text-sm font-extrabold tabular-nums">
        <div className="flex items-center gap-4">
          <span className="text-[#1e1826]">Time: {Math.ceil(timeLeft)}s</span>
          <span className="text-[#e53935]">Score: {score}</span>
          <span className="text-[#3949ab]">Combo: {combo}x</span>
        </div>
        <div className="text-[11px] font-bold text-[#564c64]">
          {isFrozen ? 'Music Paused' : 'Music Playing'} · Visual cues work muted too
        </div>
      </div>

      {/* Rich 2.5D Illustrated Festival Dance Stage */}
      <div className="relative w-full aspect-[16/9] min-h-[300px] overflow-hidden">
        <img
          src={freezeDanceBg}
          alt="Illustrated Indian Holi festival wooden dance stage with glowing lanterns"
          className={`absolute inset-0 w-full h-full object-cover transition-all duration-300 ${
            isFrozen ? 'grayscale contrast-110 brightness-90' : ''
          }`}
        />

        {/* Ambient gulal particles & bursts */}
        <FestivalParticlesCanvas
          restoredColours={isFrozen ? [] : ['red', 'orange', 'yellow', 'blue', 'violet']}
          burstKey={burstKey}
          burstColour={targetPad.id === 'red' ? 'red' : targetPad.id === 'yellow' ? 'yellow' : targetPad.id === 'green' ? 'green' : 'blue'}
          showBirds={false}
        />

        {/* Top Cue Banner */}
        <div className="relative z-20 flex justify-center pt-3 px-3">
          <div
            className="px-6 py-2 rounded-2xl border-[3px] border-[#1e1826] font-display text-lg sm:text-2xl font-bold tracking-wide shadow-[0_8px_20px_rgba(0,0,0,0.35)] transition-colors duration-200"
            style={{ backgroundColor: bannerStyle.bg, color: bannerStyle.text }}
            role="status"
            aria-live="polite"
          >
            {bannerStyle.label}
          </div>
        </div>

        {/* Expressive 2.5D Hero Dancer on the Wooden Stage Floor */}
        <div className="absolute inset-x-0 bottom-[13%] z-10 flex items-end justify-center pointer-events-none">
          <div
            className={`relative flex flex-col items-center transition-transform duration-150 ${
              !isFrozen && (playerDancing || stagePhase === 'dance')
                ? 'animate-dance-bounce'
                : ''
            }`}
          >
            {/* Stage contact shadow */}
            <div
              className="absolute bottom-1 w-28 sm:w-36 h-5 rounded-full bg-black/35 blur-sm"
              aria-hidden="true"
            />
            <div
              className={`relative w-32 h-40 sm:w-44 sm:h-56 drop-shadow-[0_12px_20px_rgba(0,0,0,0.42)] transition-all duration-200 ${
                isFrozen ? 'grayscale contrast-110' : ''
              }`}
            >
              <TransparentSprite
                src={heroCharacterImg}
                alt="Hero dancing on the Holi stage"
                forceFullColour={!isFrozen}
                restoredColours={isFrozen ? [] : undefined}
                className="w-full h-full"
              />
            </div>
          </div>
        </div>

        {/* Feedback caption */}
        <div className="absolute inset-x-0 bottom-2 z-20 flex justify-center px-3">
          <span className="rounded-xl border-2 border-[#1e1826] bg-[#fffaf4]/92 px-3.5 py-1 text-xs sm:text-sm font-extrabold text-[#1e1826] shadow-md backdrop-blur-sm">
            {feedback}
          </span>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-[#fffaf4] border-t-2 border-[#1e1826]/15 px-4 py-3.5 flex justify-center">
        {isTag ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full max-w-xl">
            {COLOUR_PADS.map((pad, idx) => (
              <button
                key={pad.id}
                type="button"
                onClick={() => handleTagTap(pad)}
                className="storybook-btn rounded-2xl border-[3px] border-[#1e1826] py-3.5 px-3 text-white font-display text-lg font-bold cursor-pointer flex flex-col items-center gap-0.5"
                style={{ backgroundColor: pad.hex }}
              >
                <span className="text-2xl leading-none">{pad.symbol}</span>
                <span className="text-sm font-extrabold">
                  {pad.label} ({idx + 1})
                </span>
              </button>
            ))}
          </div>
        ) : (
          <button
            type="button"
            onClick={registerDanceBeat}
            className="storybook-btn w-full max-w-sm rounded-3xl border-[4px] border-[#1e1826] py-4 px-8 font-display text-xl sm:text-2xl font-bold text-white cursor-pointer game-touch-surface"
            style={{
              backgroundColor: isFrozen ? '#4b4554' : isWarn ? '#fb8c00' : '#e53935',
            }}
          >
            {isFrozen ? 'HOLD STILL!' : 'TAP TO DANCE (SPACE)'}
          </button>
        )}
      </div>
    </div>
  );
}
