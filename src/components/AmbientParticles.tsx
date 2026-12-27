import { RAINBOW_MAP } from '../game/config';
import type { RainbowColourId } from '../game/types';

interface AmbientParticlesProps {
  restoredColours?: RainbowColourId[];
  className?: string;
}

const PARTICLE_SLOTS = [
  { left: '4%', top: '88%', size: 14, delay: '0s', dur: '7.4s', drift: '30px', petal: false },
  { left: '12%', top: '94%', size: 13, delay: '1.1s', dur: '8.2s', drift: '-22px', petal: true },
  { left: '22%', top: '90%', size: 15, delay: '2.3s', dur: '8.9s', drift: '28px', petal: false },
  { left: '34%', top: '95%', size: 11, delay: '0.5s', dur: '7.6s', drift: '-16px', petal: true },
  { left: '46%', top: '92%', size: 12, delay: '3.0s', dur: '8.5s', drift: '24px', petal: false },
  { left: '58%', top: '94%', size: 14, delay: '1.6s', dur: '7.9s', drift: '-24px', petal: true },
  { left: '70%', top: '89%', size: 13, delay: '0.8s', dur: '9.1s', drift: '20px', petal: false },
  { left: '82%', top: '93%', size: 12, delay: '2.6s', dur: '8.0s', drift: '-26px', petal: true },
  { left: '91%', top: '87%', size: 14, delay: '1.9s', dur: '7.5s', drift: '-18px', petal: false },
  { left: '96%', top: '76%', size: 11, delay: '0.2s', dur: '8.4s', drift: '-24px', petal: true },
];

const MONOCHROME_SWATCHES = ['#9e99a6', '#b8b3bf', '#847f8c', '#c8c3ce'];

export function AmbientParticles({ restoredColours = [], className = '' }: AmbientParticlesProps) {
  const palette =
    restoredColours.length > 0
      ? restoredColours.map((id) => RAINBOW_MAP[id].hex)
      : MONOCHROME_SWATCHES;

  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      aria-hidden="true"
    >
      {PARTICLE_SLOTS.map((p, idx) => (
        <span
          key={idx}
          className="absolute opacity-0"
          style={{
            left: p.left,
            top: p.top,
            width: p.petal ? p.size * 1.35 : p.size,
            height: p.petal ? p.size * 0.72 : p.size,
            borderRadius: p.petal ? '9999px 4px 9999px 4px' : '9999px',
            backgroundColor: palette[idx % palette.length],
            transition: 'background-color 900ms ease',
            animation: `driftParticle ${p.dur} ease-in-out ${p.delay} infinite`,
            ['--drift-x' as string]: p.drift,
          }}
        />
      ))}
    </div>
  );
}
