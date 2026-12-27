import { useEffect, useRef, useState } from 'react';
import treasureHuntBg from '../../assets/images/activity_treasure_hunt.jpg';
import heroCharacterImg from '../../assets/images/hero_character.jpg';
import { sound } from '../../game/sound';
import type { ActivityResult } from '../ActivityShell';
import { TransparentSprite } from '../TransparentSprite';

interface TreasureHuntGameProps {
  paused: boolean;
  runId: number;
  onFinish: (result: ActivityResult) => void;
}

interface HiddenItem {
  id: string;
  name: string;
  clue: string;
  x: number;
  y: number;
  color: string;
  requiresGate?: boolean;
  found: boolean;
}

const WORLD_W = 860;
const WORLD_H = 480;
const PLAYER_SPEED = 240;
// Aligned precisely to the low stone/hedge divider and wooden gate in activity_treasure_hunt.jpg
const GATE_WALL_X = 505;
const SWITCH_POS = { x: 425, y: 148 };

function createItems(): HiddenItem[] {
  return [
    { id: 'pichkari', name: 'Brass Pichkari', clue: 'Tucked beside the left marigold doorway', x: 138, y: 148, color: '#f4b400', found: false },
    { id: 'red-gulal', name: 'Red Gulal Bowl', clue: 'Resting beside the carved stone bench', x: 96, y: 312, color: '#e53935', found: false },
    { id: 'gujiya', name: 'Gujiya Sweet Plate', clue: 'Set on the central carved rangoli stone', x: 256, y: 238, color: '#fb8c00', found: false },
    { id: 'dhol', name: 'Festival Dhol', clue: 'Waiting by the top courtyard double doors', x: 325, y: 98, color: '#8e24aa', found: false },
    { id: 'garland', name: 'Marigold Garland', clue: 'Dropped beside the blue splash basin', x: 378, y: 392, color: '#f4b400', found: false },
    { id: 'blue-gulal', name: 'Blue Gulal Pouch', clue: 'Close to the brass gate switch', x: 438, y: 215, color: '#1e88e5', found: false },
    { id: 'mask', name: 'Painted Mask', clue: 'Inside the green garden (step on the switch first!)', x: 648, y: 158, color: '#2e9e5b', requiresGate: true, found: false },
    { id: 'lantern', name: 'Golden Lantern', clue: 'Near the sunlit rocks in the far east garden', x: 742, y: 365, color: '#fb8c00', requiresGate: true, found: false },
  ];
}

function ItemGlyph({ id, color }: { id: string; color: string }) {
  if (id === 'pichkari') {
    return (
      <g>
        <rect x="-14" y="-5" width="24" height="10" rx="5" fill={color} stroke="#1e1826" strokeWidth="2.5" />
        <rect x="10" y="-3" width="7" height="6" rx="2" fill="#e53935" stroke="#1e1826" strokeWidth="2" />
      </g>
    );
  }
  if (id === 'gujiya') {
    return (
      <g>
        <circle cx="0" cy="0" r="14" fill="#fffaf4" stroke="#1e1826" strokeWidth="2.5" />
        <path d="M-9 4 A10 10 0 0 1 9 4 Z" fill={color} stroke="#1e1826" strokeWidth="2" />
      </g>
    );
  }
  if (id === 'dhol') {
    return (
      <g>
        <rect x="-14" y="-10" width="28" height="20" rx="6" fill={color} stroke="#1e1826" strokeWidth="2.5" />
        <line x1="-6" y1="-10" x2="-6" y2="10" stroke="#fffaf4" strokeWidth="2.5" />
        <line x1="6" y1="-10" x2="6" y2="10" stroke="#fffaf4" strokeWidth="2.5" />
      </g>
    );
  }
  if (id === 'lantern') {
    return (
      <g>
        <rect x="-9" y="-12" width="18" height="24" rx="7" fill={color} stroke="#1e1826" strokeWidth="2.5" />
        <circle cx="0" cy="0" r="4" fill="#fff9c4" />
      </g>
    );
  }
  return (
    <g>
      <circle cx="0" cy="0" r="12" fill={color} stroke="#1e1826" strokeWidth="2.5" />
      <circle cx="0" cy="0" r="5" fill="#fffaf4" opacity="0.7" />
    </g>
  );
}

export function TreasureHuntGame({ paused, runId, onFinish }: TreasureHuntGameProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  const [player, setPlayer] = useState({ x: 205, y: 318 });
  const [items, setItems] = useState<HiddenItem[]>(() => createItems());
  const [gateOpen, setGateOpen] = useState(false);
  const [cartY, setCartY] = useState(250);
  const [elapsed, setElapsed] = useState(0);
  const [feedback, setFeedback] = useState('Move with Arrows / WASD or tap anywhere to walk!');

  const playerRef = useRef({ x: 205, y: 318 });
  const targetRef = useRef<{ x: number; y: number } | null>(null);
  const keysRef = useRef<Set<string>>(new Set());
  const cartRef = useRef({ y: 250, dir: 1 });
  const gateOpenRef = useRef(false);
  const itemsRef = useRef<HiddenItem[]>(createItems());
  const elapsedRef = useRef(0);
  const finishedRef = useRef(false);

  useEffect(() => {
    const fresh = createItems();
    playerRef.current = { x: 205, y: 318 };
    targetRef.current = null;
    cartRef.current = { y: 250, dir: 1 };
    gateOpenRef.current = false;
    itemsRef.current = fresh;
    elapsedRef.current = 0;
    finishedRef.current = false;

    setPlayer({ x: 205, y: 318 });
    setItems(fresh);
    setGateOpen(false);
    setCartY(250);
    setElapsed(0);
    setFeedback('Find all 8 hidden Holi treasures! Step on the Brass Switch to open the garden gate.');
  }, [runId]);

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd', 'W', 'A', 'S', 'D'].includes(e.key)) {
        e.preventDefault();
        keysRef.current.add(e.key.toLowerCase());
        targetRef.current = null;
      }
    };
    const onUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key.toLowerCase());
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, []);

  useEffect(() => {
    let rafId = 0;
    let last = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (!pausedRef.current && !finishedRef.current) {
        elapsedRef.current += dt;
        setElapsed(elapsedRef.current);

        // Gentle rolling festival cart patrolling the courtyard lane
        const cart = cartRef.current;
        cart.y += cart.dir * 86 * dt;
        if (cart.y < 126) {
          cart.y = 126;
          cart.dir = 1;
        } else if (cart.y > WORLD_H - 120) {
          cart.y = WORLD_H - 120;
          cart.dir = -1;
        }
        setCartY(cart.y);

        let dx = 0;
        let dy = 0;
        const keys = keysRef.current;
        if (keys.has('arrowleft') || keys.has('a')) dx -= 1;
        if (keys.has('arrowright') || keys.has('d')) dx += 1;
        if (keys.has('arrowup') || keys.has('w')) dy -= 1;
        if (keys.has('arrowdown') || keys.has('s')) dy += 1;

        if (dx !== 0 || dy !== 0) {
          const mag = Math.hypot(dx, dy);
          dx /= mag;
          dy /= mag;
        } else if (targetRef.current) {
          const tdx = targetRef.current.x - playerRef.current.x;
          const tdy = targetRef.current.y - playerRef.current.y;
          const dist = Math.hypot(tdx, tdy);
          if (dist < 10) targetRef.current = null;
          else {
            dx = tdx / dist;
            dy = tdy / dist;
          }
        }

        let nx = Math.max(58, Math.min(WORLD_W - 46, playerRef.current.x + dx * PLAYER_SPEED * dt));
        let ny = Math.max(78, Math.min(WORLD_H - 46, playerRef.current.y + dy * PLAYER_SPEED * dt));

        // Stone hedge wall collision (keeps players out of the garden until the gate switch opens!)
        const inGateOpening = ny > 180 && ny < 285;
        if (
          (nx > GATE_WALL_X - 24 && playerRef.current.x <= GATE_WALL_X - 20) &&
          (!gateOpenRef.current || !inGateOpening)
        ) {
          nx = GATE_WALL_X - 24;
        }
        if (
          (nx < GATE_WALL_X + 26 && playerRef.current.x >= GATE_WALL_X + 22) &&
          (!gateOpenRef.current || !inGateOpening)
        ) {
          nx = GATE_WALL_X + 26;
        }

        // Gentle cart pushback
        const cartX = 335;
        if (Math.abs(nx - cartX) < 34 && Math.abs(ny - cart.y) < 32) {
          nx = nx < cartX ? cartX - 38 : cartX + 38;
          targetRef.current = null;
          setFeedback('Watch out for the rolling gulal cart!');
        }

        playerRef.current = { x: nx, y: ny };
        setPlayer({ x: nx, y: ny });

        // Brass Gate Switch trigger
        if (!gateOpenRef.current && Math.hypot(nx - SWITCH_POS.x, ny - SWITCH_POS.y) < 38) {
          gateOpenRef.current = true;
          setGateOpen(true);
          sound.goldenSplash();
          setFeedback('Garden gate unlocked! Two more treasures wait inside the east garden!');
        }

        // Collect nearby treasures
        let changed = false;
        const nextItems = itemsRef.current.map((item) => {
          if (item.found) return item;
          if (item.requiresGate && !gateOpenRef.current) return item;
          if (Math.hypot(nx - item.x, ny - item.y) < 42) {
            changed = true;
            sound.foundItem();
            setFeedback(`Found ${item.name}!`);
            return { ...item, found: true };
          }
          return item;
        });

        if (changed) {
          itemsRef.current = nextItems;
          setItems(nextItems);
          const foundCount = nextItems.filter((i) => i.found).length;
          if (foundCount === nextItems.length && !finishedRef.current) {
            finishedRef.current = true;
            const secs = Math.round(elapsedRef.current);
            const speedBonus = Math.max(0, 75 - Math.max(0, secs - 20) * 2);
            const totalPts = 180 + speedBonus;
            onFinish({
              pointsEarned: totalPts,
              headline: 'Treasure Explorer!',
              summary: `You uncovered all 8 hidden Holi treasures in ${secs} seconds!`,
              stats: [
                { label: 'Treasures', value: '8/8' },
                { label: 'Time', value: `${secs}s` },
                { label: 'Speed Bonus', value: `+${speedBonus}` },
              ],
            });
          }
        }
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [onFinish]);

  const foundCount = items.filter((i) => i.found).length;
  const nextClue = items.find((i) => !i.found);

  const handlePointer = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = containerRef.current;
    if (!el || paused || finishedRef.current) return;
    const rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * WORLD_W;
    const y = ((e.clientY - rect.top) / rect.height) * WORLD_H;
    targetRef.current = { x, y };
  };

  return (
    <div className="flex flex-col bg-[#eef7ee] select-none">
      {/* Status Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#1e1826]/15 bg-white px-4 py-2 text-xs sm:text-sm font-extrabold tabular-nums">
        <div className="flex items-center gap-4">
          <span className="text-[#1b6b3b]">Found: {foundCount}/8</span>
          <span className="text-[#1e1826]">Time: {Math.floor(elapsed)}s</span>
          <span className={gateOpen ? 'text-[#2e9e5b]' : 'text-[#b35900]'}>
            Gate: {gateOpen ? 'Open' : 'Locked'}
          </span>
        </div>
        <div className="text-[11px] font-bold text-[#564c64]">
          Arrows / WASD or tap anywhere to walk
        </div>
      </div>

      {/* Clue Bar */}
      <div className="mx-3 mt-2.5 rounded-xl border-2 border-[#1e1826]/20 bg-[#fffaf4] px-3.5 py-2 text-xs sm:text-sm font-bold text-[#1e1826] flex flex-wrap items-center justify-between gap-2">
        <span>
          <strong>Clue:</strong> {nextClue ? nextClue.clue : 'All treasures found!'}
        </span>
        <span className="text-[#1b6b3b]">{feedback}</span>
      </div>

      {/* Illustrated 2.5D Courtyard Map */}
      <div className="p-3">
        <div
          ref={containerRef}
          className="relative w-full aspect-[16/9] rounded-3xl border-[3px] border-[#1e1826] overflow-hidden cursor-pointer game-touch-surface shadow-inner"
          onPointerDown={handlePointer}
          role="application"
          aria-label="Illustrated Holi Treasure Hunt Courtyard. Tap anywhere or use arrow keys to walk."
        >
          <img
            src={treasureHuntBg}
            alt="Sunlit top-down 2.5D Indian village courtyard and lush east garden"
            className="pointer-events-none absolute inset-0 w-full h-full object-cover"
          />

          {/* Interactive SVG Overlay: Gate Lock, Switch, Rolling Cart & Hidden Treasures */}
          <svg
            viewBox={`0 0 ${WORLD_W} ${WORLD_H}`}
            className="pointer-events-none absolute inset-0 w-full h-full"
          >
            {/* Locked Gate Bar aligned over the illustrated wooden gate */}
            {!gateOpen && (
              <g>
                <rect
                  x={GATE_WALL_X - 7}
                  y="188"
                  width="14"
                  height="92"
                  rx="4"
                  fill="#fb8c00"
                  stroke="#1e1826"
                  strokeWidth="3"
                />
                <circle cx={GATE_WALL_X} cy="234" r="11" fill="#f4b400" stroke="#1e1826" strokeWidth="2.5" />
              </g>
            )}

            {/* Brass Gate Switch */}
            <g transform={`translate(${SWITCH_POS.x} ${SWITCH_POS.y})`}>
              <circle
                cx="0"
                cy="0"
                r="26"
                fill={gateOpen ? '#2e9e5b' : '#f4b400'}
                stroke="#1e1826"
                strokeWidth="3"
                opacity="0.95"
              />
              <text x="0" y="4" textAnchor="middle" fontSize="10" fontWeight="900" fill="#1e1826">
                {gateOpen ? 'OPEN' : 'SWITCH'}
              </text>
            </g>

            {/* Rolling Gulal Cart Obstacle */}
            <g transform={`translate(335 ${cartY})`}>
              <ellipse cx="0" cy="24" rx="24" ry="8" fill="rgba(0,0,0,0.28)" />
              <rect x="-22" y="-22" width="44" height="44" rx="10" fill="#b35900" stroke="#1e1826" strokeWidth="3" />
              <circle cx="-8" cy="-4" r="7" fill="#e53935" stroke="#1e1826" strokeWidth="1.5" />
              <circle cx="9" cy="-4" r="7" fill="#f4b400" stroke="#1e1826" strokeWidth="1.5" />
              <circle cx="0" cy="9" r="7" fill="#1e88e5" stroke="#1e1826" strokeWidth="1.5" />
            </g>

            {/* Hidden Treasures with soft proximity glow */}
            {items.map((item) => {
              if (item.found) return null;
              const dist = Math.hypot(player.x - item.x, player.y - item.y);
              const near = dist < 130;
              return (
                <g key={item.id} transform={`translate(${item.x} ${item.y})`}>
                  {near && <circle cx="0" cy="0" r="28" fill={item.color} opacity="0.34" />}
                  <circle
                    cx="0"
                    cy="0"
                    r="20"
                    fill="#fffaf4"
                    stroke="#1e1826"
                    strokeWidth="2.5"
                    opacity={near ? 0.98 : 0.85}
                  />
                  <ItemGlyph id={item.id} color={item.color} />
                </g>
              );
            })}
          </svg>

          {/* Expressive 2.5D Transparent Hero Sprite */}
          <div
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-[82%] transition-[filter] duration-150"
            style={{
              left: `${(player.x / WORLD_W) * 100}%`,
              top: `${(player.y / WORLD_H) * 100}%`,
              width: '54px',
              height: '68px',
            }}
          >
            <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-9 h-3 rounded-full bg-black/35 blur-[2px]" />
            <TransparentSprite
              src={heroCharacterImg}
              alt="Player exploring the Holi courtyard"
              forceFullColour
              className="relative z-10 w-full h-full drop-shadow-[0_4px_8px_rgba(0,0,0,0.3)]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
