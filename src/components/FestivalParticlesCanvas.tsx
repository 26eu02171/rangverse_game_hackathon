import { useEffect, useRef } from 'react';
import { RAINBOW_MAP } from '../game/config';
import type { RainbowColourId } from '../game/types';

interface Cloud {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  color: string;
  alpha: number;
}

interface Petal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  angle: number;
  spin: number;
  wobble: number;
  color: string;
}

interface Mote {
  x: number;
  y: number;
  vy: number;
  r: number;
  phase: number;
  color: string;
}

interface Bird {
  x: number;
  y: number;
  vx: number;
  scale: number;
  phase: number;
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
  life: number;
  maxLife: number;
}

const MONO_PALETTE = ['#e5e2e9', '#cac5d1', '#b4aebd', '#f0edf4'];

interface FestivalParticlesCanvasProps {
  restoredColours: RainbowColourId[];
  burstKey?: number;
  burstColour?: RainbowColourId | 'rainbow' | null;
  className?: string;
  showBirds?: boolean;
  density?: 'normal' | 'high';
}

export function FestivalParticlesCanvas({
  restoredColours,
  burstKey = 0,
  burstColour = null,
  className = '',
  showBirds = true,
  density = 'normal',
}: FestivalParticlesCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const coloursRef = useRef<string[]>(MONO_PALETTE);
  const burstQueueRef = useRef<BurstParticle[]>([]);

  coloursRef.current =
    restoredColours.length > 0
      ? restoredColours.map((id) => RAINBOW_MAP[id].hex)
      : MONO_PALETTE;

  // Trigger dramatic layered gulal explosion when a colour unlocks or celebration fires
  useEffect(() => {
    if (!burstKey || !burstColour) return;
    const canvas = canvasRef.current;
    const w = canvas ? canvas.clientWidth || 1200 : 1200;
    const h = canvas ? canvas.clientHeight || 700 : 700;
    const palette =
      burstColour === 'rainbow'
        ? ['#e53935', '#fb8c00', '#f4b400', '#2e9e5b', '#1e88e5', '#3949ab', '#8e24aa']
        : [RAINBOW_MAP[burstColour].hex, RAINBOW_MAP[burstColour].lightHex, '#ffffff'];

    const count = burstColour === 'rainbow' ? 180 : 110;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 90 + Math.random() * 440;
      const maxLife = 1.1 + Math.random() * 1.1;
      burstQueueRef.current.push({
        x: w * 0.5 + (Math.random() - 0.5) * 80,
        y: h * 0.5 + (Math.random() - 0.5) * 60,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 60,
        r: 4 + Math.random() * 18,
        color: palette[i % palette.length],
        life: maxLife,
        maxLife,
      });
    }
  }, [burstKey, burstColour]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const w0 = canvas.clientWidth || 1200;
    const h0 = canvas.clientHeight || 700;
    const mult = density === 'high' ? 1.65 : 1;

    // 1. Soft billowing gulal clouds
    const clouds: Cloud[] = Array.from({ length: Math.round(12 * mult) }).map((_, i) => ({
      x: Math.random() * w0,
      y: Math.random() * h0 * 0.72,
      r: 55 + Math.random() * 95,
      vx: (Math.random() > 0.5 ? 1 : -1) * (8 + Math.random() * 14),
      vy: -3 + Math.random() * 6,
      color: coloursRef.current[i % coloursRef.current.length],
      alpha: 0.08 + Math.random() * 0.1,
    }));

    // 2. Tumbling flower petals & powder specks
    const petals: Petal[] = Array.from({ length: Math.round(48 * mult) }).map((_, i) => ({
      x: Math.random() * w0,
      y: Math.random() * h0,
      vx: -14 + Math.random() * 34,
      vy: 18 + Math.random() * 32,
      size: 4 + Math.random() * 7,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 3.2,
      wobble: Math.random() * Math.PI * 2,
      color: coloursRef.current[i % coloursRef.current.length],
    }));

    // 3. Soft glowing sunlit motes
    const motes: Mote[] = Array.from({ length: Math.round(160 * mult) }).map((_, i) => ({
      x: Math.random() * w0,
      y: Math.random() * h0,
      vy: -6 - Math.random() * 16,
      r: 1.2 + Math.random() * 3.2,
      phase: Math.random() * Math.PI * 2,
      color: coloursRef.current[i % coloursRef.current.length],
    }));

    // 4. Stylized soaring village birds
    const birds: Bird[] = showBirds
      ? Array.from({ length: 4 }).map((_, i) => ({
          x: Math.random() * w0,
          y: 48 + i * 32 + Math.random() * 30,
          vx: 24 + Math.random() * 20,
          scale: 0.65 + Math.random() * 0.5,
          phase: Math.random() * Math.PI * 2,
        }))
      : [];

    let rafId = 0;
    let last = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const w = canvas.clientWidth || 1200;
      const h = canvas.clientHeight || 700;
      const pal = coloursRef.current;

      ctx.clearRect(0, 0, w, h);

      // Update & draw gulal clouds
      for (let i = 0; i < clouds.length; i++) {
        const cl = clouds[i];
        cl.x += cl.vx * dt;
        cl.y += cl.vy * dt;
        if (cl.x < -cl.r) cl.x = w + cl.r;
        if (cl.x > w + cl.r) cl.x = -cl.r;
        if (cl.y < -cl.r) cl.y = h * 0.65;
        if (cl.y > h * 0.8) cl.y = -cl.r * 0.4;
        const col = pal[i % pal.length];
        const grad = ctx.createRadialGradient(cl.x, cl.y, 4, cl.x, cl.y, cl.r);
        grad.addColorStop(0, col);
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.globalAlpha = pal === MONO_PALETTE ? cl.alpha * 0.65 : cl.alpha * 1.15;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cl.x, cl.y, cl.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Soaring birds
      if (birds.length > 0) {
        ctx.globalAlpha = 0.72;
        ctx.strokeStyle = pal === MONO_PALETTE ? '#38343f' : '#2a2234';
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';
        for (const b of birds) {
          b.x += b.vx * dt;
          b.phase += dt * 7;
          if (b.x > w + 40) b.x = -40;
          const flap = Math.sin(b.phase) * 7 * b.scale;
          const span = 12 * b.scale;
          ctx.beginPath();
          ctx.moveTo(b.x - span, b.y + flap);
          ctx.quadraticCurveTo(b.x - span * 0.4, b.y - 5 * b.scale, b.x, b.y);
          ctx.quadraticCurveTo(b.x + span * 0.4, b.y - 5 * b.scale, b.x + span, b.y + flap);
          ctx.stroke();
        }
      }

      // Tumbling flower petals
      for (let i = 0; i < petals.length; i++) {
        const pt = petals[i];
        pt.wobble += dt * 2.4;
        pt.x += (pt.vx + Math.sin(pt.wobble) * 18) * dt;
        pt.y += pt.vy * dt;
        pt.angle += pt.spin * dt;
        if (pt.y > h + 20) {
          pt.y = -18;
          pt.x = Math.random() * w;
        }
        if (pt.x > w + 20) pt.x = -16;
        if (pt.x < -20) pt.x = w + 16;

        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.rotate(pt.angle);
        ctx.globalAlpha = 0.84;
        ctx.fillStyle = pal[i % pal.length];
        ctx.beginPath();
        ctx.ellipse(0, 0, pt.size, pt.size * 0.52, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Glowing powder motes
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        m.y += m.vy * dt;
        m.phase += dt * 2.5;
        if (m.y < -10) {
          m.y = h + 10;
          m.x = Math.random() * w;
        }
        const alpha = (0.3 + Math.sin(m.phase) * 0.25) * (pal === MONO_PALETTE ? 0.55 : 0.9);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = i % 3 === 0 ? '#fffbe6' : pal[i % pal.length];
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Celebration explosion bursts
      if (burstQueueRef.current.length > 0) {
        burstQueueRef.current = burstQueueRef.current.filter((bp) => {
          bp.life -= dt;
          bp.vx *= 0.965;
          bp.vy = bp.vy * 0.965 + 160 * dt;
          bp.x += bp.vx * dt;
          bp.y += bp.vy * dt;
          if (bp.life <= 0) return false;
          const ratio = bp.life / bp.maxLife;
          ctx.globalAlpha = ratio * 0.85;
          ctx.fillStyle = bp.color;
          ctx.beginPath();
          ctx.arc(bp.x, bp.y, bp.r * (0.65 + (1 - ratio) * 0.6), 0, Math.PI * 2);
          ctx.fill();
          return true;
        });
      }

      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [density, showBirds]);

  return (
    <canvas
      ref={canvasRef}
      className={`pointer-events-none absolute inset-0 w-full h-full block ${className}`}
      aria-hidden="true"
    />
  );
}
