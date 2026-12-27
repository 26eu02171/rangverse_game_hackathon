import { useEffect, useRef } from 'react';
import type { RainbowColourId } from '../game/types';

const COLOUR_INDEX: Record<RainbowColourId, number> = {
  red: 0,
  orange: 1,
  yellow: 2,
  green: 3,
  blue: 4,
  indigo: 5,
  violet: 6,
};

function rgbToHueSat(r: number, g: number, b: number): [number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  if (d === 0 || max === 0) return [0, 0];
  let h = 0;
  if (max === rn) h = ((gn - bn) / d) % 6;
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;
  h *= 60;
  if (h < 0) h += 360;
  return [h, d / max];
}

/**
 * Classifies each pixel of the illustrated Indian Holi world into its true rainbow hue bucket
 * so restoring Red brings back crimson sarees, flags & pink gulal; Orange brings back marigolds
 * & terracotta; Green brings back mango trees & foliage; Blue brings back fountain water & sky; etc.
 */
function classifyHueIndex(h: number): number {
  if (h >= 332 || h < 16) return 0; // red / magenta / pink gulal
  if (h < 40) return 1; // orange / marigold / terracotta
  if (h < 68) return 2; // yellow / sunlight / brass / kurtas
  if (h < 168) return 3; // green / mango trees / foliage / garden
  if (h < 220) return 4; // blue / water fountain / painted doors
  if (h < 262) return 5; // indigo / deep blue fabric & trims
  return 6; // violet / bougainvillea / purple gulal
}

interface CachedScene {
  w: number;
  h: number;
  colorData: Uint8ClampedArray;
  monoData: Uint8ClampedArray;
  bucketIdx: Uint8Array;
  satWeight: Float32Array;
  distNorm: Float32Array; // distance from central rangoli (0..1) for radial wave reveal
}

const sceneCache = new Map<string, CachedScene>();

interface RainbowWorldCanvasProps {
  src: string;
  restoredColours: RainbowColourId[];
  className?: string;
  waveTriggerColour?: RainbowColourId | null;
  alt: string;
  parallaxOffset?: { x: number; y: number };
}

export function RainbowWorldCanvas({
  src,
  restoredColours,
  className = '',
  waveTriggerColour = null,
  alt,
  parallaxOffset = { x: 0, y: 0 },
}: RainbowWorldCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sceneRef = useRef<CachedScene | null>(null);
  const weightsRef = useRef<Float32Array>(new Float32Array(7));
  const waveRadiusRef = useRef(2);
  const targetMaskRef = useRef<Uint8Array>(new Uint8Array(7));
  const rafRef = useRef<number | null>(null);

  // Update target colour mask whenever restoredColours changes
  useEffect(() => {
    const mask = new Uint8Array(7);
    for (const c of restoredColours) {
      mask[COLOUR_INDEX[c]] = 1;
    }
    targetMaskRef.current = mask;
    if (waveTriggerColour) {
      waveRadiusRef.current = 0;
    }
  }, [restoredColours, waveTriggerColour]);

  // Paint helper
  useEffect(() => {
    let cancelled = false;

    const drawFrame = () => {
      const scene = sceneRef.current;
      const canvas = canvasRef.current;
      if (!scene || !canvas || cancelled) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const weights = weightsRef.current;
      const target = targetMaskRef.current;
      let stillAnimating = false;

      for (let i = 0; i < 7; i++) {
        const diff = target[i] - weights[i];
        if (Math.abs(diff) > 0.008) {
          weights[i] += diff * 0.09;
          stillAnimating = true;
        } else {
          weights[i] = target[i];
        }
      }

      if (waveRadiusRef.current < 1.35) {
        waveRadiusRef.current += 0.032;
        stillAnimating = true;
      }

      const { w, h, colorData, monoData, bucketIdx, satWeight, distNorm } = scene;
      const allFull =
        weights[0] === 1 &&
        weights[1] === 1 &&
        weights[2] === 1 &&
        weights[3] === 1 &&
        weights[4] === 1 &&
        weights[5] === 1 &&
        weights[6] === 1;

      const out = ctx.createImageData(w, h);
      const dst = out.data;

      if (allFull && waveRadiusRef.current >= 1.3) {
        dst.set(colorData);
      } else {
        const waveR = waveRadiusRef.current;
        for (let p = 0, i = 0; p < bucketIdx.length; p++, i += 4) {
          const b = bucketIdx[p];
          let blend = weights[b] * satWeight[p];

          // When a radial gulal wave is sweeping outward, gently boost reveal ahead of its front
          if (waveR < 1.3 && target[b] === 1) {
            const d = distNorm[p];
            if (d > waveR) {
              blend *= Math.max(0, 1 - (d - waveR) * 6);
            }
          }

          if (blend <= 0.002) {
            dst[i] = monoData[i];
            dst[i + 1] = monoData[i + 1];
            dst[i + 2] = monoData[i + 2];
          } else if (blend >= 0.998) {
            dst[i] = colorData[i];
            dst[i + 1] = colorData[i + 1];
            dst[i + 2] = colorData[i + 2];
          } else {
            const inv = 1 - blend;
            dst[i] = monoData[i] * inv + colorData[i] * blend;
            dst[i + 1] = monoData[i + 1] * inv + colorData[i + 1] * blend;
            dst[i + 2] = monoData[i + 2] * inv + colorData[i + 2] * blend;
          }
          dst[i + 3] = 255;
        }
      }

      ctx.putImageData(out, 0, 0);

      if (stillAnimating && !cancelled) {
        rafRef.current = requestAnimationFrame(drawFrame);
      } else {
        rafRef.current = null;
      }
    };

    const startWithScene = (scene: CachedScene) => {
      sceneRef.current = scene;
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = scene.w;
      canvas.height = scene.h;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(drawFrame);
    };

    const cached = sceneCache.get(src);
    if (cached) {
      startWithScene(cached);
      return () => {
        cancelled = true;
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
      };
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      // Optimal pixel buffer for crisp retina visuals + silky 60fps hue transitions
      const maxW = 1280;
      const scale = Math.min(1, maxW / img.width);
      const w = Math.round(img.width * scale);
      const h = Math.round(img.height * scale);

      const off = document.createElement('canvas');
      off.width = w;
      off.height = h;
      const octx = off.getContext('2d');
      if (!octx) return;
      octx.drawImage(img, 0, 0, w, h);
      const colorData = new Uint8ClampedArray(octx.getImageData(0, 0, w, h).data);
      const count = w * h;
      const monoData = new Uint8ClampedArray(colorData.length);
      const bucketIdx = new Uint8Array(count);
      const satWeight = new Float32Array(count);
      const distNorm = new Float32Array(count);

      const cx = w * 0.52;
      const cy = h * 0.56;
      const maxD = Math.hypot(w * 0.65, h * 0.65);

      for (let p = 0, i = 0; p < count; p++, i += 4) {
        const r = colorData[i];
        const g = colorData[i + 1];
        const b = colorData[i + 2];

        // Rich cinematic archival monochrome preserving warm light, shadows & textures
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        const shaped = Math.max(0, Math.min(255, Math.pow(lum / 255, 0.96) * 255));
        const contrasted = Math.max(0, Math.min(255, (shaped - 122) * 1.1 + 124));
        monoData[i] = contrasted * 1.01;
        monoData[i + 1] = contrasted * 1.0;
        monoData[i + 2] = contrasted * 0.98;
        monoData[i + 3] = 255;

        const [hue, sat] = rgbToHueSat(r, g, b);
        bucketIdx[p] = classifyHueIndex(hue);

        // Smooth transition based on pixel saturation so warm sunlit stone/wood glows nicely
        // when its hue (orange/yellow) returns, while neutral whites/shadows stay crisp
        satWeight[p] = sat < 0.08 ? 0.25 : Math.min(1, (sat - 0.06) / 0.22);

        const x = p % w;
        const y = (p - x) / w;
        distNorm[p] = Math.hypot(x - cx, y - cy) / maxD;
      }

      const scene: CachedScene = { w, h, colorData, monoData, bucketIdx, satWeight, distNorm };
      sceneCache.set(src, scene);
      startWithScene(scene);
    };
    img.src = src;

    return () => {
      cancelled = true;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [src, restoredColours, waveTriggerColour]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={alt}
      className={`block w-full h-full object-cover ${className}`}
      style={{
        transform: `scale(1.04) translate3d(${parallaxOffset.x}px, ${parallaxOffset.y}px, 0)`,
        transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    />
  );
}
