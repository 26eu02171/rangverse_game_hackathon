import { useCallback, useEffect, useRef, useState } from 'react';
import waterBalloonBg from '../../assets/images/activity_water_balloon.jpg';
import { sound } from '../../game/sound';
import type { ActivityResult } from '../ActivityShell';

interface WaterBalloonGameProps {
  paused: boolean;
  runId: number;
  onFinish: (result: ActivityResult) => void;
}

type TargetKind = 'ring' | 'cart' | 'golden' | 'villager';

interface Target {
  id: number;
  kind: TargetKind;
  x: number;
  y: number;
  radius: number;
  vx: number;
  hitFlash: number;
  respawnTimer: number;
  baseY: number;
  phase: number;
}

interface Balloon {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  active: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
  life: number;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

const LOGICAL_W = 900;
const LOGICAL_H = 520;
const LAUNCH_X = 118;
const LAUNCH_Y = 415;
const GRAVITY = 560;
const BALLOON_COLOURS = ['#e53935', '#fb8c00', '#f4b400', '#2e9e5b', '#1e88e5', '#8e24aa'];
const STARTING_BALLOONS = 14;

function createTargets(difficulty: number): Target[] {
  const speedScale = 1 + difficulty * 0.14;
  return [
    {
      id: 1,
      kind: 'ring',
      x: 560,
      y: 260,
      baseY: 260,
      radius: 34,
      vx: 0,
      hitFlash: 0,
      respawnTimer: 0,
      phase: 0,
    },
    {
      id: 2,
      kind: 'cart',
      x: 700,
      y: 385,
      baseY: 385,
      radius: 36,
      vx: -95 * speedScale,
      hitFlash: 0,
      respawnTimer: 0,
      phase: 1.2,
    },
    {
      id: 3,
      kind: 'golden',
      x: 760,
      y: 165,
      baseY: 165,
      radius: 28,
      vx: -62 * speedScale,
      hitFlash: 0,
      respawnTimer: 0,
      phase: 2.1,
    },
    {
      id: 4,
      kind: 'villager',
      x: 470,
      y: 392,
      baseY: 392,
      radius: 30,
      vx: 64 * speedScale,
      hitFlash: 0,
      respawnTimer: 0,
      phase: 0.4,
    },
  ];
}

export function WaterBalloonGame({ paused, runId, onFinish }: WaterBalloonGameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bgImageRef = useRef<HTMLImageElement | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    const img = new Image();
    img.src = waterBalloonBg;
    bgImageRef.current = img;
  }, []);

  const [hud, setHud] = useState({
    balloonsLeft: STARTING_BALLOONS,
    score: 0,
    hits: 0,
    throws: 0,
    goldenHits: 0,
  });

  const finishedRef = useRef(false);
  const stateRef = useRef({
    balloonsLeft: STARTING_BALLOONS,
    score: 0,
    hits: 0,
    throws: 0,
    goldenHits: 0,
    villagerHits: 0,
    difficulty: 0,
    aimX: 540,
    aimY: 220,
    dragging: false,
    targets: createTargets(0),
    balloon: null as Balloon | null,
    particles: [] as Particle[],
    texts: [] as FloatingText[],
    colorIdx: 0,
    endDelay: 0,
  });

  useEffect(() => {
    finishedRef.current = false;
    stateRef.current = {
      balloonsLeft: STARTING_BALLOONS,
      score: 0,
      hits: 0,
      throws: 0,
      goldenHits: 0,
      villagerHits: 0,
      difficulty: 0,
      aimX: 540,
      aimY: 220,
      dragging: false,
      targets: createTargets(0),
      balloon: null,
      particles: [],
      texts: [],
      colorIdx: 0,
      endDelay: 0,
    };
    setHud({
      balloonsLeft: STARTING_BALLOONS,
      score: 0,
      hits: 0,
      throws: 0,
      goldenHits: 0,
    });
  }, [runId]);

  const computeVelocity = (tx: number, ty: number) => {
    const dx = Math.max(110, tx - LAUNCH_X);
    const dy = ty - LAUNCH_Y;
    const flightTime = Math.max(0.55, Math.min(1.05, dx / 680));
    const vx = dx / flightTime;
    const vy = (dy - 0.5 * GRAVITY * flightTime * flightTime) / flightTime;
    return {
      vx: Math.max(240, Math.min(920, vx)),
      vy: Math.max(-880, Math.min(-180, vy)),
    };
  };

  const throwAt = useCallback((tx: number, ty: number) => {
    const st = stateRef.current;
    if (pausedRef.current || finishedRef.current) return;
    if (st.balloon && st.balloon.active) return;
    if (st.balloonsLeft <= 0) return;

    const vel = computeVelocity(tx, ty);
    const color = BALLOON_COLOURS[st.colorIdx % BALLOON_COLOURS.length];
    st.colorIdx += 1;
    st.balloonsLeft -= 1;
    st.throws += 1;
    st.balloon = {
      x: LAUNCH_X,
      y: LAUNCH_Y - 12,
      vx: vel.vx,
      vy: vel.vy,
      color,
      active: true,
    };
    sound.throwBalloon();
    setHud({
      balloonsLeft: st.balloonsLeft,
      score: st.score,
      hits: st.hits,
      throws: st.throws,
      goldenHits: st.goldenHits,
    });
  }, []);

  const toLogicalPoint = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 540, y: 220 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * LOGICAL_W,
      y: ((clientY - rect.top) / rect.height) * LOGICAL_H,
    };
  };

  const spawnSplash = (x: number, y: number, color: string, count = 18) => {
    const st = stateRef.current;
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 70 + Math.random() * 190;
      st.particles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 60,
        r: 4 + Math.random() * 6,
        color,
        life: 0.65 + Math.random() * 0.35,
      });
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = LOGICAL_W * dpr;
    canvas.height = LOGICAL_H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let rafId = 0;
    let lastTime = performance.now();

    const drawTarget = (t: Target) => {
      if (t.respawnTimer > 0) return;
      ctx.save();
      ctx.translate(t.x, t.y);

      if (t.kind === 'ring') {
        // Stationary painted clay ring post
        ctx.fillStyle = '#795548';
        ctx.strokeStyle = '#1e1826';
        ctx.lineWidth = 3;
        ctx.fillRect(-6, t.radius - 4, 12, LOGICAL_H - t.y);
        ctx.strokeRect(-6, t.radius - 4, 12, LOGICAL_H - t.y);

        const rings = [
          { r: t.radius, c: '#ffffff' },
          { r: t.radius * 0.72, c: '#1e88e5' },
          { r: t.radius * 0.45, c: '#e53935' },
          { r: t.radius * 0.2, c: '#f4b400' },
        ];
        rings.forEach((rg) => {
          ctx.beginPath();
          ctx.arc(0, 0, rg.r, 0, Math.PI * 2);
          ctx.fillStyle = rg.c;
          ctx.fill();
          ctx.lineWidth = 2.5;
          ctx.strokeStyle = '#1e1826';
          ctx.stroke();
        });
      } else if (t.kind === 'cart') {
        // Moving bamboo cart with target board
        ctx.fillStyle = '#fb8c00';
        ctx.strokeStyle = '#1e1826';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(-42, 4, 84, 30, 8);
        ctx.fill();
        ctx.stroke();
        // Wheels
        [-24, 24].forEach((wx) => {
          ctx.beginPath();
          ctx.arc(wx, 40, 12, 0, Math.PI * 2);
          ctx.fillStyle = '#5d4037';
          ctx.fill();
          ctx.stroke();
        });
        // Target disc on cart
        ctx.beginPath();
        ctx.arc(0, -14, 28, 0, Math.PI * 2);
        ctx.fillStyle = '#fffaf4';
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, -14, 17, 0, Math.PI * 2);
        ctx.fillStyle = '#2e9e5b';
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 13px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('35', 0, -9);
      } else if (t.kind === 'golden') {
        // Golden splash star (+45 & +1 balloon!)
        ctx.fillStyle = '#f4b400';
        ctx.strokeStyle = '#1e1826';
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let i = 0; i < 10; i += 1) {
          const rad = i % 2 === 0 ? t.radius + 4 : t.radius * 0.5;
          const a = (Math.PI * i) / 5 - Math.PI / 2 + t.phase * 0.3;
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
        ctx.fillText('+1', 0, 5);
      } else if (t.kind === 'villager') {
        // Friendly villager to avoid
        ctx.fillStyle = '#8e24aa';
        ctx.strokeStyle = '#1e1826';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(-20, -4, 40, 42, 12);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, -18, 17, 0, Math.PI * 2);
        ctx.fillStyle = '#e3b28c';
        ctx.fill();
        ctx.stroke();
        // Eyes + wave smile
        ctx.fillStyle = '#1e1826';
        ctx.beginPath();
        ctx.arc(-5, -20, 2.5, 0, Math.PI * 2);
        ctx.arc(5, -20, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, -15, 6, 0.1 * Math.PI, 0.9 * Math.PI);
        ctx.stroke();
        // "AVOID" badge above head
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#e53935';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-30, -56, 60, 18, 9);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#a31c19';
        ctx.font = '900 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('AVOID', 0, -43);
      }

      ctx.restore();
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const st = stateRef.current;

      if (!pausedRef.current && !finishedRef.current) {
        // Update targets
        for (const t of st.targets) {
          t.phase += dt * 2.2;
          if (t.respawnTimer > 0) {
            t.respawnTimer -= dt;
            if (t.respawnTimer <= 0 && t.kind === 'ring') {
              t.x = 420 + Math.random() * 380;
              t.y = 140 + Math.random() * 190;
              t.baseY = t.y;
            }
            continue;
          }
          if (t.kind === 'cart' || t.kind === 'villager') {
            t.x += t.vx * dt;
            if (t.x < 340) {
              t.x = 340;
              t.vx = Math.abs(t.vx);
            } else if (t.x > LOGICAL_W - 65) {
              t.x = LOGICAL_W - 65;
              t.vx = -Math.abs(t.vx);
            }
          } else if (t.kind === 'golden') {
            t.x += t.vx * dt;
            t.y = t.baseY + Math.sin(t.phase) * 38;
            if (t.x < 390) {
              t.x = 390;
              t.vx = Math.abs(t.vx);
            } else if (t.x > LOGICAL_W - 60) {
              t.x = LOGICAL_W - 60;
              t.vx = -Math.abs(t.vx);
            }
          }
        }

        // Update balloon flight & collisions
        if (st.balloon && st.balloon.active) {
          const b = st.balloon;
          b.vy += GRAVITY * dt;
          b.x += b.vx * dt;
          b.y += b.vy * dt;

          let hitSomething = false;
          for (const t of st.targets) {
            if (t.respawnTimer > 0) continue;
            const ty = t.kind === 'cart' ? t.y - 14 : t.y;
            const dist = Math.hypot(b.x - t.x, b.y - ty);
            if (dist <= t.radius + 16) {
              hitSomething = true;
              b.active = false;
              if (t.kind === 'ring') {
                st.score += 20;
                st.hits += 1;
                t.respawnTimer = 0.85;
                spawnSplash(b.x, b.y, b.color, 20);
                st.texts.push({ x: b.x, y: b.y - 10, text: '+20!', color: '#125699', life: 0.9 });
                sound.splash();
              } else if (t.kind === 'cart') {
                st.score += 35;
                st.hits += 1;
                st.difficulty = Math.min(4, st.difficulty + 0.35);
                t.vx *= 1.07;
                t.respawnTimer = 0.9;
                spawnSplash(b.x, b.y, '#2e9e5b', 22);
                st.texts.push({ x: b.x, y: b.y - 14, text: '+35!', color: '#1b6b3b', life: 0.9 });
                sound.splash();
              } else if (t.kind === 'golden') {
                st.score += 45;
                st.hits += 1;
                st.goldenHits += 1;
                st.balloonsLeft += 1;
                t.respawnTimer = 1.6;
                spawnSplash(b.x, b.y, '#f4b400', 28);
                st.texts.push({ x: b.x, y: b.y - 14, text: '+45 & +1 Balloon!', color: '#9c6e00', life: 1.1 });
                sound.goldenSplash();
              } else if (t.kind === 'villager') {
                st.score = Math.max(0, st.score - 15);
                st.villagerHits += 1;
                spawnSplash(b.x, b.y, '#8e24aa', 14);
                st.texts.push({ x: b.x, y: b.y - 26, text: 'Oops! -15', color: '#a31c19', life: 1.0 });
                sound.decoyBuzz();
              }
              setHud({
                balloonsLeft: st.balloonsLeft,
                score: st.score,
                hits: st.hits,
                throws: st.throws,
                goldenHits: st.goldenHits,
              });
              break;
            }
          }

          if (!hitSomething && (b.x > LOGICAL_W + 40 || b.y > LOGICAL_H - 42)) {
            b.active = false;
            spawnSplash(Math.min(b.x, LOGICAL_W - 20), Math.min(b.y, LOGICAL_H - 46), b.color, 12);
            sound.splash();
          }
        }

        // Update particles
        st.particles = st.particles.filter((p) => {
          p.life -= dt;
          p.vy += 360 * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          return p.life > 0;
        });

        // Floating texts
        st.texts = st.texts.filter((ft) => {
          ft.life -= dt;
          ft.y -= 36 * dt;
          return ft.life > 0;
        });

        // Finish check once all balloons thrown and resolved
        if (st.balloonsLeft <= 0 && (!st.balloon || !st.balloon.active)) {
          st.endDelay += dt;
          if (st.endDelay > 0.7 && !finishedRef.current) {
            finishedRef.current = true;
            const accuracy =
              st.throws > 0 ? Math.round((st.hits / st.throws) * 100) : 0;
            const bonus = accuracy >= 60 ? 30 : 0;
            const total = Math.max(40, st.score + bonus);
            onFinish({
              pointsEarned: total,
              headline: total >= 220 ? 'Splash Champion!' : 'Great Splash Round!',
              summary:
                bonus > 0
                  ? `Sharp aiming earned a +${bonus} accuracy bonus!`
                  : 'Keep aiming slightly ahead of moving targets to earn even more Rang Points.',
              stats: [
                { label: 'Hits', value: `${st.hits}/${st.throws}` },
                { label: 'Accuracy', value: `${accuracy}%` },
                { label: 'Golden Stars', value: `${st.goldenHits}` },
              ],
            });
          }
        }
      }

      // Draw Illustrated 2.5D Village Courtyard Backdrop
      const bgImg = bgImageRef.current;
      if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
        ctx.drawImage(bgImg, 0, 0, LOGICAL_W, LOGICAL_H);
        // Subtle sunlit floor readability wash so flying balloons & trajectory dots pop cleanly
        const depthGrad = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
        depthGrad.addColorStop(0, 'rgba(255,250,240,0.08)');
        depthGrad.addColorStop(0.7, 'rgba(255,248,232,0.04)');
        depthGrad.addColorStop(1, 'rgba(30,24,38,0.16)');
        ctx.fillStyle = depthGrad;
        ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
      } else {
        const skyGrad = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
        skyGrad.addColorStop(0, '#c8e6ff');
        skyGrad.addColorStop(1, '#fff5dc');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
      }

      // Grounded shadow & illustrated water-balloon launch bucket
      ctx.fillStyle = 'rgba(24, 16, 30, 0.28)';
      ctx.beginPath();
      ctx.ellipse(LAUNCH_X - 28, 452, 46, 11, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#d96b27';
      ctx.strokeStyle = '#1e1826';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(LAUNCH_X - 62, 408, 52, 42, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffd54f';
      ctx.fillRect(LAUNCH_X - 62, 420, 52, 6);
      // Stacked colourful balloons in bucket
      [
        { x: -46, y: 403, c: '#e53935' },
        { x: -24, y: 402, c: '#f4b400' },
        { x: -35, y: 392, c: '#1e88e5' },
      ].forEach((bl) => {
        ctx.fillStyle = bl.c;
        ctx.beginPath();
        ctx.arc(LAUNCH_X + bl.x, bl.y, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });

      // Launcher sling badge
      ctx.fillStyle = '#fffaf4';
      ctx.strokeStyle = '#1e1826';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(LAUNCH_X, LAUNCH_Y - 12, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1e88e5';
      ctx.beginPath();
      ctx.arc(LAUNCH_X, LAUNCH_Y - 12, 8, 0, Math.PI * 2);
      ctx.fill();

      // Aim trajectory preview when ready to throw
      if (!st.balloon?.active && st.balloonsLeft > 0) {
        const vel = computeVelocity(st.aimX, st.aimY);
        ctx.fillStyle = 'rgba(30, 24, 38, 0.35)';
        for (let step = 1; step <= 11; step += 1) {
          const t = step * 0.068;
          const px = LAUNCH_X + vel.vx * t;
          const py = LAUNCH_Y - 12 + vel.vy * t + 0.5 * GRAVITY * t * t;
          if (py > LOGICAL_H - 42) break;
          ctx.beginPath();
          ctx.arc(px, py, Math.max(3, 6.5 - step * 0.3), 0, Math.PI * 2);
          ctx.fill();
        }
        // Crosshair ring
        ctx.strokeStyle = '#1e88e5';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(st.aimX, st.aimY, 16, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Draw targets
      st.targets.forEach(drawTarget);

      // Draw flying balloon
      if (st.balloon && st.balloon.active) {
        const b = st.balloon;
        ctx.fillStyle = b.color;
        ctx.strokeStyle = '#1e1826';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(b.x, b.y, 16, 19, Math.atan2(b.vy, b.vx) * 0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.beginPath();
        ctx.arc(b.x - 5, b.y - 6, 4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw splash particles
      for (const p of st.particles) {
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Floating texts
      ctx.textAlign = 'center';
      ctx.font = '900 20px sans-serif';
      for (const ft of st.texts) {
        ctx.globalAlpha = Math.max(0, ft.life);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4;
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

  return (
    <div className="flex flex-col bg-[#eef7ff]">
      {/* Compact Top Activity HUD */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#1e1826]/15 bg-white px-4 py-2 text-xs sm:text-sm font-extrabold">
        <div className="flex items-center gap-4 tabular-nums">
          <span className="text-[#125699]">Balloons: {hud.balloonsLeft}</span>
          <span className="text-[#1e1826]">Score: {hud.score}</span>
          <span className="text-[#564c64]">
            Hits: {hud.hits}/{hud.throws}
          </span>
        </div>
        <div className="text-[11px] sm:text-xs font-bold text-[#564c64]">
          Ring +20 · Moving Cart +35 · Golden Star +45 (+1 Balloon) · Avoid Villager
        </div>
      </div>

      <canvas
        ref={canvasRef}
        className="w-full h-auto block cursor-crosshair game-touch-surface"
        onPointerMove={(e) => {
          const pt = toLogicalPoint(e.clientX, e.clientY);
          stateRef.current.aimX = Math.max(240, Math.min(LOGICAL_W - 25, pt.x));
          stateRef.current.aimY = Math.max(60, Math.min(LOGICAL_H - 65, pt.y));
        }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture?.(e.pointerId);
          const pt = toLogicalPoint(e.clientX, e.clientY);
          stateRef.current.aimX = Math.max(240, Math.min(LOGICAL_W - 25, pt.x));
          stateRef.current.aimY = Math.max(60, Math.min(LOGICAL_H - 65, pt.y));
          stateRef.current.dragging = true;
        }}
        onPointerUp={(e) => {
          const pt = toLogicalPoint(e.clientX, e.clientY);
          stateRef.current.dragging = false;
          throwAt(
            Math.max(240, Math.min(LOGICAL_W - 25, pt.x)),
            Math.max(60, Math.min(LOGICAL_H - 65, pt.y))
          );
        }}
        aria-label="Water Balloon Challenge canvas. Aim and tap to throw water balloons."
      />
    </div>
  );
}
