import heroCharacterImg from '../assets/images/hero_character.jpg';
import rainbowSpiritImg from '../assets/images/rainbow_spirit.jpg';
import shadowCharacterImg from '../assets/images/shadow_character.jpg';
import { ACTIVITIES, RAINBOW_MAP, RAINBOW_MILESTONES } from '../game/config';
import type { RainbowColourId } from '../game/types';
import { TransparentSprite } from './TransparentSprite';

interface RangverseLogoProps {
  restoredColours?: RainbowColourId[];
  compact?: boolean;
  className?: string;
}

export function RangverseLogo({
  restoredColours = [],
  compact = false,
  className = '',
}: RangverseLogoProps) {
  const restored = new Set(restoredColours);
  const letters = 'RANGVERSE'.split('');
  const monoShades = ['#2b2830', '#48444e', '#36323c', '#54505a', '#26232b'];

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width={compact ? 38 : 54}
        height={compact ? 38 : 54}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="shrink-0 drop-shadow-[0_3px_6px_rgba(30,24,38,0.28)]"
      >
        <circle cx="32" cy="32" r="29" fill="#fffaf4" stroke="#1e1826" strokeWidth="3.5" />
        {RAINBOW_MILESTONES.map((m, idx) => {
          const angle = (idx * 360) / 7 - 90;
          const isLit = restored.has(m.id);
          return (
            <g key={m.id} transform={`rotate(${angle} 32 32)`}>
              <path
                d="M32 7 C38 14, 38 22, 32 28 C26 22, 26 14, 32 7Z"
                fill={isLit ? m.hex : monoShades[idx % monoShades.length]}
                opacity={isLit ? 1 : 0.35}
                className="colour-morph"
                stroke="#1e1826"
                strokeWidth="1.6"
              />
            </g>
          );
        })}
        <circle
          cx="32"
          cy="32"
          r="9"
          fill={restored.has('yellow') ? '#f4b400' : '#d5d2d9'}
          stroke="#1e1826"
          strokeWidth="2.5"
          className="colour-morph"
        />
        <circle cx="32" cy="32" r="3.5" fill="#1e1826" />
      </svg>

      <div className="leading-none">
        <div
          className={`font-display font-bold tracking-tight flex items-baseline ${
            compact ? 'text-2xl' : 'text-4xl sm:text-5xl md:text-6xl'
          }`}
        >
          {letters.map((ch, idx) => {
            const milestone = RAINBOW_MILESTONES[idx % RAINBOW_MILESTONES.length];
            const isLit = restored.has(milestone.id);
            return (
              <span
                key={`${ch}-${idx}`}
                className="colour-morph drop-shadow-[0_3px_0_rgba(30,24,38,0.35)]"
                style={{
                  color: isLit ? milestone.hex : monoShades[idx % monoShades.length],
                  WebkitTextStroke: compact ? '0px' : '1.5px #1e1826',
                }}
              >
                {ch}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}

interface RainbowSwatchProps {
  colourId: RainbowColourId;
  unlocked: boolean;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  className?: string;
}

export function RainbowSwatch({
  colourId,
  unlocked,
  size = 'md',
  showLabel = false,
  className = '',
}: RainbowSwatchProps) {
  const m = RAINBOW_MAP[colourId];
  const dim = size === 'sm' ? 22 : size === 'lg' ? 38 : 28;
  const shapes: Record<RainbowColourId, string> = {
    red: 'M16 4 L27 16 L16 28 L5 16 Z',
    orange: 'M16 4 L28 24 L4 24 Z',
    yellow: 'M16 3 L19.5 12 L29 12.5 L21.5 18.5 L24 28 L16 22.8 L8 28 L10.5 18.5 L3 12.5 L12.5 12 Z',
    green: 'M16 4 C24 8, 28 16, 16 28 C4 16, 8 8, 16 4 Z',
    blue: 'M16 4 C22 12, 26 17, 26 20 A10 10 0 1 1 6 20 C6 17, 10 12, 16 4 Z',
    indigo: 'M8 6 H24 L28 16 L24 26 H8 L4 16 Z',
    violet: 'M16 4 A12 12 0 1 1 15.99 4 Z',
  };

  return (
    <div
      className={`inline-flex flex-col items-center gap-0.5 ${className}`}
      title={`${m.name} (${ACTIVITIES[m.activityId].name})${unlocked ? ' — Restored' : ' — Monochrome'}`}
      aria-label={`${m.name} ${unlocked ? 'restored' : `unlocked by completing ${ACTIVITIES[m.activityId].name}`}`}
    >
      <div
        className="relative inline-flex items-center justify-center rounded-full border-2 colour-morph"
        style={{
          width: dim,
          height: dim,
          backgroundColor: unlocked ? m.hex : '#e4e1e7',
          borderColor: unlocked ? '#1e1826' : '#8b8594',
          boxShadow: unlocked ? `0 2px 0 ${m.darkHex}, 0 0 10px ${m.hex}66` : 'none',
        }}
      >
        <svg width={dim * 0.68} height={dim * 0.68} viewBox="0 0 32 32" aria-hidden="true">
          <path
            d={shapes[colourId]}
            fill={unlocked ? '#ffffff' : '#a8a2b0'}
            opacity={unlocked ? 0.94 : 0.6}
          />
        </svg>
      </div>
      {showLabel && (
        <span
          className={`text-[10px] font-extrabold leading-none tabular-nums ${
            unlocked ? 'text-[#1e1826]' : 'text-[#6c6676]'
          }`}
        >
          {m.shortLabel}
        </span>
      )}
    </div>
  );
}

interface HeroMascotProps {
  restoredColours?: RainbowColourId[];
  size?: number;
  cheering?: boolean;
  className?: string;
}

/**
 * Illustrated 2.5D Holi festival hero character with edge-clean transparency
 * and progressive 7-colour hue restoration matching world progress.
 */
export function HeroMascot({
  restoredColours = [],
  size = 190,
  cheering = false,
  className = '',
}: HeroMascotProps) {
  return (
    <div
      className={`inline-flex items-center justify-center drop-shadow-[0_14px_22px_rgba(30,24,38,0.34)] ${
        cheering ? 'scale-105' : ''
      } ${className}`}
      style={{ width: size, height: Math.round(size * 1.28) }}
    >
      <TransparentSprite
        src={heroCharacterImg}
        alt="Smiling young Indian Holi festival hero holding a brass pichkari and tray of colourful gulal"
        restoredColours={restoredColours}
        className="w-full h-full"
      />
    </div>
  );
}

interface ShadowCharacterProps {
  transformed?: boolean;
  size?: number;
  className?: string;
}

/**
 * Illustrated 2.5D Colourless Shadow spirit that transforms into the glowing
 * smiling Rainbow Spirit when all seven colours are restored at 1000 Rang Points.
 */
export function ShadowCharacter({
  transformed = false,
  size = 190,
  className = '',
}: ShadowCharacterProps) {
  return (
    <div
      className={`relative inline-flex items-center justify-center drop-shadow-[0_14px_24px_rgba(30,24,38,0.36)] ${className}`}
      style={{ width: size, height: Math.round(size * 1.28) }}
    >
      {transformed && (
        <div
          className="pointer-events-none absolute inset-4 rounded-full blur-2xl opacity-55"
          style={{
            background:
              'radial-gradient(circle, rgba(244,180,0,0.65) 0%, rgba(142,36,170,0.45) 55%, transparent 78%)',
          }}
          aria-hidden="true"
        />
      )}
      <TransparentSprite
        src={transformed ? rainbowSpiritImg : shadowCharacterImg}
        alt={
          transformed
            ? 'Smiling transformed Rainbow Spirit glowing with all seven Holi colours'
            : 'Mischievous monochrome Colourless Shadow spirit'
        }
        forceFullColour
        className="relative z-10 w-full h-full"
      />
    </div>
  );
}
