import { useEffect, useRef, useState } from 'react';
import type { RainbowColourId } from '../game/types';

function rgbToHsv(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  const s = max === 0 ? 0 : d / max;
  return [h, s, max];
}

function getHueBucket(h: number): RainbowColourId {
  if (h >= 332 || h < 16) return 'red';
  if (h < 40) return 'orange';
  if (h < 68) return 'yellow';
  if (h < 168) return 'green';
  if (h < 220) return 'blue';
  if (h < 262) return 'indigo';
  return 'violet';
}

const ALL_COLOURS: RainbowColourId[] = [
  'red',
  'orange',
  'yellow',
  'green',
  'blue',
  'indigo',
  'violet',
];

const spriteCache = new Map<string, { w: number; h: number; data: Uint8ClampedArray; alpha: Uint8Array }>();

interface TransparentSpriteProps {
  src: string;
  alt: string;
  restoredColours?: RainbowColourId[];
  forceFullColour?: boolean;
  className?: string;
  width?: number;
  height?: number;
}

/**
 * Converts a studio white-background illustration into a clean transparent cutout
 * using edge flood-fill (preserving interior white dhotis, eyes, and highlights),
 * and optionally applies selective 7-colour hue restoration to the character.
 */
export function TransparentSprite({
  src,
  alt,
  restoredColours = ALL_COLOURS,
  forceFullColour = false,
  className = '',
  width,
  height,
}: TransparentSpriteProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [loaded, setLoaded] = useState(false);

  const colourKey = forceFullColour
    ? 'full'
    : restoredColours.slice().sort().join(',');

  useEffect(() => {
    let cancelled = false;

    const renderFromCache = (entry: { w: number; h: number; data: Uint8ClampedArray; alpha: Uint8Array }) => {
      const canvas = canvasRef.current;
      if (!canvas || cancelled) return;
      canvas.width = entry.w;
      canvas.height = entry.h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const out = ctx.createImageData(entry.w, entry.h);
      const dst = out.data;
      const srcData = entry.data;
      const alpha = entry.alpha;
      const activeSet = new Set<RainbowColourId>(
        forceFullColour ? ALL_COLOURS : restoredColours
      );
      const allOn = activeSet.size >= ALL_COLOURS.length;

      for (let i = 0, p = 0; i < srcData.length; i += 4, p += 1) {
        const a = alpha[p];
        if (a === 0) {
          dst[i + 3] = 0;
          continue;
        }
        const r = srcData[i];
        const g = srcData[i + 1];
        const b = srcData[i + 2];

        if (allOn) {
          dst[i] = r;
          dst[i + 1] = g;
          dst[i + 2] = b;
          dst[i + 3] = a;
        } else {
          const [h, s] = rgbToHsv(r, g, b);
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          const bucket = getHueBucket(h);
          if (activeSet.has(bucket) && s > 0.14) {
            // Smoothly keep vivid restored colour
            const mix = Math.min(1, (s - 0.14) / 0.2);
            dst[i] = lum * (1 - mix) + r * mix;
            dst[i + 1] = lum * (1 - mix) + g * mix;
            dst[i + 2] = lum * (1 - mix) + b * mix;
          } else {
            // Crisp warm monochrome silver-tone
            const contrast = Math.max(0, Math.min(255, (lum - 128) * 1.06 + 128));
            dst[i] = contrast;
            dst[i + 1] = contrast * 0.99;
            dst[i + 2] = contrast * 0.98;
          }
          dst[i + 3] = a;
        }
      }

      ctx.putImageData(out, 0, 0);
      setLoaded(true);
    };

    const cached = spriteCache.get(src);
    if (cached) {
      renderFromCache(cached);
      return;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      const maxDim = 560;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));

      const off = document.createElement('canvas');
      off.width = w;
      off.height = h;
      const octx = off.getContext('2d');
      if (!octx) return;
      octx.drawImage(img, 0, 0, w, h);
      const raw = octx.getImageData(0, 0, w, h).data;

      // Edge flood-fill to erase only background white connected to image borders
      const visited = new Uint8Array(w * h);
      const alpha = new Uint8Array(w * h);
      alpha.fill(255);
      const queue = new Int32Array(w * h);
      let head = 0;
      let tail = 0;

      const isBgWhite = (idx: number) => {
        const i = idx * 4;
        const r = raw[i];
        const g = raw[i + 1];
        const b = raw[i + 2];
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        return r > 224 && g > 224 && b > 222 && max - min < 26;
      };

      const push = (idx: number) => {
        if (visited[idx]) return;
        if (!isBgWhite(idx)) return;
        visited[idx] = 1;
        alpha[idx] = 0;
        queue[tail++] = idx;
      };

      for (let x = 0; x < w; x++) {
        push(x);
        push((h - 1) * w + x);
      }
      for (let y = 0; y < h; y++) {
        push(y * w);
        push(y * w + (w - 1));
      }

      while (head < tail) {
        const curr = queue[head++];
        const x = curr % w;
        const y = (curr - x) / w;
        if (x > 0) push(curr - 1);
        if (x < w - 1) push(curr + 1);
        if (y > 0) push(curr - w);
        if (y < h - 1) push(curr + w);
      }

      // Soft 1px feather along alpha edges to eliminate jagged fringes
      const smoothed = new Uint8Array(alpha);
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const idx = y * w + x;
          if (alpha[idx] === 255) {
            const bgNeighbors =
              (alpha[idx - 1] === 0 ? 1 : 0) +
              (alpha[idx + 1] === 0 ? 1 : 0) +
              (alpha[idx - w] === 0 ? 1 : 0) +
              (alpha[idx + w] === 0 ? 1 : 0);
            if (bgNeighbors > 0) {
              const i = idx * 4;
              const bright = (raw[i] + raw[i + 1] + raw[i + 2]) / 3;
              if (bright > 210) {
                smoothed[idx] = Math.max(0, Math.min(255, Math.round((250 - bright) * 6)));
              }
            }
          }
        }
      }

      const entry = { w, h, data: new Uint8ClampedArray(raw), alpha: smoothed };
      spriteCache.set(src, entry);
      renderFromCache(entry);
    };
    img.src = src;

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, colourKey, forceFullColour]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={alt}
      style={{ width, height }}
      className={`block object-contain transition-opacity duration-500 ${
        loaded ? 'opacity-100' : 'opacity-0'
      } ${className}`}
    />
  );
}
