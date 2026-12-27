import { useCallback, useEffect, useRef, useState } from 'react';
import gulalSplashBg from '../../assets/images/activity_gulal_splash.jpg';
import { sound } from '../../game/sound';
import type { ActivityResult } from '../ActivityShell';

interface GulalSplashGameProps {
  paused: boolean;
  runId: number;
  onFinish: (result: ActivityResult) => void;
}

type SplashTargetKind = 'banner' | 'kite' | 'cloud-star';

interface SplashTarget {
  id: number;
  kind: SplashTargetKind;
  x: number;
  y: number;
  baseY: number;
  vx: number;
  radius: number;
  color: string;
  phase: number;
  ttl: number;
}

interface PowderPuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
  life: number;
  maxLife: number;
}

interface PopText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

const W = 900;
const H = 506;
const ROUND_SECONDS = 36;
const GULAL_COLOURS = ['#1e88e5', '#e53935', '#f4b400', '#fb8c00', '#8e24aa', '#2e9e5b'];

export function GulalSplashGame({ paused, runId, onFinish }: GulalSplashGameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bgRef = useRef<HTMLImageElement | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  const [activeColour, setActiveColour] = useState('#1e88e5');
  const activeColourRef = useRef('#1e88e5');
  activeColourRef.current = activeColour;

  const [hud, setHud] = useState({
    timeLeft: ROUND_SECONDS,
    score: 0,
    hits: 0,
    throws: 0,
    combo: 0,
  });

  const finishedRef = useRef(false);
  const stRef = useRef({
    timeLeft: ROUND_SECONDS,
    score: 0,
    hits: 0,
    throws: 0,
    combo: 0,
    nextId: 1,
    spawnTimer: 0.25,
    targets: [] as SplashTarget[],
    puffs: [] as PowderPuff[],
    texts: [] as PopText[],
  });

  useEffect(() => {
    const img = new Image();
    img.src = gulalSplashBg;
    bgRef.current = img;
  }, []);

  useEffect(() => {
    finishedRef.current = false;
    stRef.current = {
      timeLeft: ROUND_SECONDS,
      score: 0,
      hits: 0,
      throws: 0,
      combo: 0,
      nextId: 1,
      spawnTimer: 0.2,
      targets: [
        {
          id: 1,
          kind: 'banner',
          x: 240,
          y: 230,
          baseY: 230,
          vx: 110,
          radius: 40,
          color: '#1e88e5',
          phase: 0,
          ttl: 8,
        },
        {
          id: 2,
          kind: 'kite',
          x: 680,
          y: 150,
          baseY: 150,
          vx: -135,
          radius: 34,
          color: '#e53935',
          phase: 1.4,
          ttl: 7,
        },
      ],
      puffs: [],
      texts: [],
    };
    setHud({ timeLeft: ROUND_SECONDS, score: 0, hits: 0, throws: 0, combo: 0 });
  }, [runId]);

  const spawnGulalBurst = (x: number, y: number, color: string, count = 26) => {
    const st = stRef.current;
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 45 + Math.random() * 210;
      const maxLife = 0.65 + Math.random() * 0.55;
      st.puffs.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        r: 8 + Math.random() * 20,
        color: i % 4 === 0 ? '#ffffff' : color,
        life: maxLife,
        maxLife,
      });
    }
  };

  const handleCanvasPointerDown = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || pausedRef.current || finishedRef.current) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * W;
    const y = ((e.clientY - rect.top) / rect.height) * H;
    const st = stRef.current;
    st.throws += 1;

    let hitIdx = -1;
    let bestDist = Infinity;
    for (let i = 0; i < st.targets.length; i++) {
      const t = st.targets[i];
      const d = Math.hypot(x - t.x, y - t.y);
      if (d <= t.radius + 18 && d < bestDist) {
        bestDist = d;
        hitIdx = i;
      }
    }

    const throwColour = activeColourRef.current;
    if (hitIdx >= 0) {
      const hit = st.targets[hitIdx];
      st.targets.splice(hitIdx, 1);
      st.hits += 1;
      st.combo += 1;
      const basePts = hit.kind === 'cloud-star' ? 50 : hit.kind === 'kite' ? 35 : 25;
      const gained = basePts + Math.min(20, (st.combo - 1) * 4);
      st.score += gained;
      spawnGulalBurst(hit.x, hit.y, throwColour, hit.kind === 'cloud-star' ? 38 : 26);
      st.texts.push({
        x: hit.x,
        y: hit.y - 12,
        text: `+${gained}${st.combo >= 3 ? ` (${st.combo}x)` : ''}`,
        color: throwColour,
        life: 0.95,
      });
      if (hit.kind === 'cloud-star') sound.goldenSplash();
      else sound.splash();
    } else {
      st.combo = 0;
      spawnGulalBurst(x, y, throwColour, 14);
      sound.throwBalloon();
    }

    setHud({
      timeLeft: st.timeLeft,
      score: st.score,
      hits: st.hits,
      throws: st.throws,
      combo: st.combo,
    });
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let rafId = 0;
    let last = performance.now();
    let hudAccum = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const st = stRef.current;

      if (!pausedRef.current && !finishedRef.current) {
        st.timeLeft = Math.max(0, st.timeLeft - dt);
        st.spawnTimer -= dt;

        if (st.spawnTimer <= 0 && st.targets.length < 5) {
          st.spawnTimer = 0.85 + Math.random() * 0.55;
          const r = Math.random();
          const kind: SplashTargetKind =
            r > 0.8 ? 'cloud-star' : r > 0.4 ? 'kite' : 'banner';
          const fromLeft = Math.random() > 0.5;
          const baseY =
            kind === 'kite'
              ? 110 + Math.random() * 140
              : 185 + Math.random() * 185;
          const speed = kind === 'cloud-star' ? 190 : kind === 'kite' ? 155 : 115;
          st.targets.push({
            id: ++st.nextId,
            kind,
            x: fromLeft ? -40 : W + 40,
            y: baseY,
            baseY,
            vx: fromLeft ? speed : -speed,
            radius: kind === 'cloud-star' ? 32 : kind === 'kite' ? 34 : 40,
            color: GULAL_COLOURS[st.nextId % GULAL_COLOURS.length],
            phase: Math.random() * Math.PI * 2,
            ttl: 9,
          });
        }

        st.targets = st.targets.filter((t) => {
          t.phase += dt * 3;
          t.x += t.vx * dt;
          t.y =
            t.kind === 'banner'
              ? t.baseY + Math.sin(t.phase * 0.7) * 14
              : t.baseY + Math.sin(t.phase) * 30;
          t.ttl -= dt;
          return t.ttl > 0 && t.x > -80 && t.x < W + 80;
        });

        st.puffs = st.puffs.filter((p) => {
          p.life -= dt;
          p.vx *= 0.95;
          p.vy = p.vy * 0.95 + 45 * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          return p.life > 0;
        });

        st.texts = st.texts.filter((ft) => {
          ft.life -= dt;
          ft.y -= 34 * dt;
          return ft.life > 0;
        });

        hudAccum += dt;
        if (hudAccum >= 0.12) {
          hudAccum = 0;
          setHud({
            timeLeft: st.timeLeft,
            score: st.score,
            hits: st.hits,
            throws: st.throws,
            combo: st.combo,
          });
        }

        if (st.timeLeft <= 0 && !finishedRef.current) {
          finishedRef.current = true;
          const acc = st.throws > 0 ? Math.round((st.hits / st.throws) * 100) : 0;
          onFinish({
            completed: true,
            pointsEarned: Math.max(40, st.score),
            headline: st.hits >= 12 ? 'Gulal Master!' : 'Vibrant Splash Round!',
            summary: `You splashed ${st.hits} moving festival targets with ${acc}% accuracy!`,
            stats: [
              { label: 'Hits', value: `${st.hits}/${st.throws}` },
              { label: 'Accuracy', value: `${acc}%` },
              { label: 'Score', value: `${st.score}` },
            ],
          });
        }
      }

      // Draw illustrated 2.5D bazaar street
      if (bgRef.current && bgRef.current.complete && bgRef.current.naturalWidth > 0) {
        ctx.drawImage(bgRef.current, 0, 0, W, H);
      } else {
        ctx.fillStyle = '#ffe5b8';
        ctx.fillRect(0, 0, W, H);
      }

      // Subtle atmospheric scrim for bright target clarity
      ctx.fillStyle = 'rgba(255, 250, 240, 0.08)';
      ctx.fillRect(0, 0, W, H);

      // Draw billowing gulal powder puffs behind/around targets
      for (const p of st.puffs) {
        const ratio = p.life / p.maxLife;
        ctx.globalAlpha = ratio * 0.72;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * (0.75 + (1 - ratio) * 0.9), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Draw targets
      for (const t of st.targets) {
        ctx.save();
        ctx.translate(t.x, t.y);
        if (t.kind === 'banner') {
          ctx.fillStyle = '#fffaf4';
          ctx.strokeStyle = '#1e1826';
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.arc(0, 0, t.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = t.color;
          ctx.beginPath();
          ctx.arc(0, 0, t.radius * 0.65, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(0, 0, t.radius * 0.28, 0, Math.PI * 2);
          ctx.fill();
        } else if (t.kind === 'kite') {
          ctx.rotate(Math.sin(t.phase) * 0.16);
          // Kite tail
          ctx.strokeStyle = '#1e1826';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(0, t.radius);
          ctx.quadraticCurveTo(-16, t.radius + 20, 6, t.radius + 36);
          ctx.stroke();
          // Diamond kite
          ctx.fillStyle = t.color;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(0, -t.radius);
          ctx.lineTo(t.radius * 0.85, 0);
          ctx.lineTo(0, t.radius);
          ctx.lineTo(-t.radius * 0.85, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.strokeStyle = 'rgba(255,255,255,0.75)';
          ctx.beginPath();
          ctx.moveTo(0, -t.radius);
          ctx.lineTo(0, t.radius);
          ctx.moveTo(-t.radius * 0.85, 0);
          ctx.lineTo(t.radius * 0.85, 0);
          ctx.stroke();
        } else {
          // Glowing bonus star cloud (+50)
          ctx.fillStyle = '#f4b400';
          ctx.strokeStyle = '#1e1826';
          ctx.lineWidth = 3;
          ctx.beginPath();
          for (let i = 0; i < 10; i++) {
            const rad = i % 2 === 0 ? t.radius + 5 : t.radius * 0.5;
            const a = (Math.PI * i) / 5 - Math.PI / 2 + t.phase * 0.4;
            const px = Math.cos(a) * rad;
            const py = Math.sin(a) * rad;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#1e1826';
          ctx.font = '900 12px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('50', 0, 5);
        }
        ctx.restore();
      }

      // Floating score texts
      ctx.font = '900 22px sans-serif';
      ctx.textAlign = 'center';
      for (const ft of st.texts) {
        ctx.globalAlpha = Math.max(0, ft.life);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4.5;
        ctx.strokeText(ft.text, ft.x, ft.y);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y);
      }
      ctx.globalAlpha = 1;

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [onFinish]);

  const acc = hud.throws > 0 ? Math.round((hud.hits / hud.throws) * 100) : 0;

  return (
    <div className="flex flex-col bg-[#e3f2fd] select-none">
      {/* Status Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#1e1826]/15 bg-white px-4 py-2 text-xs sm:text-sm font-extrabold tabular-nums">
        <div className="flex items-center gap-4">
          <span className="text-[#125699]">Time: {Math.ceil(hud.timeLeft)}s</span>
          <span className="text-[#1e1826]">Score: {hud.score}</span>
          <span className="text-[#564c64]">
            Hits: {hud.hits} ({acc}%)
          </span>
        </div>
        {/* Powder Bowl Picker */}
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-bold text-[#564c64] mr-1">Gulal:</span>
          {GULAL_COLOURS.map((hex) => (
            <button
              key={hex}
              type="button"
              onClick={() => setActiveColour(hex)}
              className={`h-6 w-6 rounded-full border-2 cursor-pointer transition-transform ${
                activeColour === hex ? 'scale-120 border-[#1e1826] ring-2 ring-white' : 'border-black/30'
              }`}
              style={{ backgroundColor: hex }}
              aria-label={`Choose gulal colour ${hex}`}
            />
          ))}
        </div>
      </div>

      <canvas
        ref={canvasRef}
        onPointerDown={handleCanvasPointerDown}
        className="w-full h-auto block cursor-crosshair game-touch-surface"
        aria-label="Gulal Splash Challenge canvas. Click or tap moving targets to throw vibrant powder clouds."
      />
    </div>
  );
}
