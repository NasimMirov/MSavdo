import { memo } from 'react';

/**
 * Decorative foliage for the yellow header: small glossy leaves drawn in SVG.
 * - two sprigs that grow in from the left and right edges;
 * - a thin garland along the bottom edge that tiles to any width.
 * Purely visual: aria-hidden and pointer-events: none.
 */

type Leaf = { x: number; y: number; angle: number; size: number; tone: 'a' | 'b' | 'c'; sway?: boolean };

// Coordinates in a 160x80 box; leaves point away from the stem at (x, y).
const LEFT_SPRIG: Leaf[] = [
  { x: 4, y: 64, angle: -58, size: 0.95, tone: 'b' },
  { x: 14, y: 50, angle: -18, size: 0.8, tone: 'a', sway: true },
  { x: 18, y: 44, angle: -82, size: 0.85, tone: 'c' },
  { x: 32, y: 34, angle: -8, size: 0.72, tone: 'a' },
  { x: 36, y: 30, angle: -70, size: 0.7, tone: 'b', sway: true },
  { x: 52, y: 22, angle: 4, size: 0.6, tone: 'a' },
  { x: 55, y: 20, angle: -55, size: 0.58, tone: 'c' },
  { x: 70, y: 14, angle: -14, size: 0.48, tone: 'a', sway: true },
  { x: 4, y: 72, angle: 14, size: 0.7, tone: 'c' },
  { x: 22, y: 60, angle: 22, size: 0.6, tone: 'b' },
];

const LEFT_STEM = 'M-4 78 C 10 62, 20 48, 36 34 S 62 16, 82 10';
const LEFT_TWIG = 'M2 76 C 12 70, 20 64, 30 58';

function LeafUse({ leaf, index, base }: { leaf: Leaf; index: number; base: number }) {
  return (
    <g transform={`translate(${leaf.x} ${leaf.y}) rotate(${leaf.angle}) scale(${leaf.size})`}>
      <g className="leaf-grow" style={{ animationDelay: `${base + index * 55}ms` }}>
        <use
          href={`#msl-leaf-${leaf.tone}`}
          className={leaf.sway ? 'leaf-sway' : undefined}
          style={leaf.sway ? { animationDuration: `${5 + (index % 3) * 1.3}s`, animationDelay: `${-index * 0.7}s` } : undefined}
        />
      </g>
    </g>
  );
}

function Sprig({ side }: { side: 'left' | 'right' }) {
  const mirrored = side === 'right';
  return (
    <svg
      viewBox="0 0 160 80"
      className={`absolute top-0 h-full w-[120px] sm:w-[190px] ${mirrored ? 'right-0 -scale-x-100' : 'left-0'}`}
      preserveAspectRatio="xMinYMax meet"
      focusable="false"
    >
      <path d={LEFT_STEM} fill="none" stroke="url(#msl-stem)" strokeWidth="1.6" strokeLinecap="round" />
      <path d={LEFT_TWIG} fill="none" stroke="url(#msl-stem)" strokeWidth="1.1" strokeLinecap="round" />
      <g filter="url(#msl-shadow)">
        {LEFT_SPRIG.map((leaf, index) => (
          <LeafUse key={index} leaf={leaf} index={index} base={mirrored ? 200 : 0} />
        ))}
      </g>
    </svg>
  );
}

function HeaderLeaves() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-visible">
      <svg width="0" height="0" className="absolute" focusable="false">
        <defs>
          <linearGradient id="msl-g-a" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#7fd36b" />
            <stop offset="0.45" stopColor="#2f9e44" />
            <stop offset="1" stopColor="#14592b" />
          </linearGradient>
          <linearGradient id="msl-g-b" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#5cbf5a" />
            <stop offset="0.5" stopColor="#218838" />
            <stop offset="1" stopColor="#0f4a23" />
          </linearGradient>
          <linearGradient id="msl-g-c" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#44a85a" />
            <stop offset="0.55" stopColor="#1a6e34" />
            <stop offset="1" stopColor="#0b3a1c" />
          </linearGradient>
          <linearGradient id="msl-sheen" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.35" stopColor="#fff" stopOpacity="0.35" />
            <stop offset="0.7" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="msl-stem" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#1d5a2a" />
            <stop offset="1" stopColor="#3f8f3c" />
          </linearGradient>
          <filter id="msl-shadow" x="-20%" y="-20%" width="140%" height="160%">
            <feDropShadow dx="0.6" dy="1.4" stdDeviation="0.9" floodColor="#3d2a00" floodOpacity="0.35" />
          </filter>
          {/* One leaf: pointed ellipse 0..30 along x, midrib and veins, glossy sheen. */}
          <path id="msl-shape" d="M0 0 C 6 -7.5, 18 -8.5, 30 0 C 18 7, 6 6.5, 0 0 Z" />
          {(['a', 'b', 'c'] as const).map((tone) => (
            <g id={`msl-leaf-${tone}`} key={tone}>
              <use href="#msl-shape" fill={`url(#msl-g-${tone})`} />
              <use href="#msl-shape" fill="url(#msl-sheen)" opacity="0.55" transform="translate(0 -0.6) scale(1 0.55)" />
              <path d="M0.8 0 Q 15 -0.9 29 0" fill="none" stroke="#d9f7c9" strokeOpacity="0.6" strokeWidth="0.55" />
              <path
                d="M8 -0.5 L 12 -4.3 M14 -0.6 L 18 -4.6 M20 -0.5 L 23.5 -3.5 M8 0.3 L 11.5 3.8 M14 0.4 L 17.5 4.1 M20 0.3 L 23 3.2"
                fill="none"
                stroke="#d9f7c9"
                strokeOpacity="0.28"
                strokeWidth="0.4"
                strokeLinecap="round"
              />
            </g>
          ))}
          {/* Garland tile: wavy stem with alternating small leaves; edges meet at y=12. */}
          <pattern id="msl-garland" width="96" height="24" patternUnits="userSpaceOnUse">
            <path d="M0 12 Q 24 6 48 12 T 96 12" fill="none" stroke="url(#msl-stem)" strokeWidth="1.1" />
            <g filter="url(#msl-shadow)">
              <use href="#msl-leaf-a" transform="translate(10 10.2) rotate(-28) scale(0.36)" />
              <use href="#msl-leaf-c" transform="translate(22 8.6) rotate(24) scale(0.32)" />
              <use href="#msl-leaf-b" transform="translate(36 9.2) rotate(-150) scale(0.34)" />
              <use href="#msl-leaf-a" transform="translate(58 13.8) rotate(-22) scale(0.36)" />
              <use href="#msl-leaf-b" transform="translate(70 15.2) rotate(32) scale(0.32)" />
              <use href="#msl-leaf-c" transform="translate(84 14.4) rotate(160) scale(0.34)" />
            </g>
          </pattern>
        </defs>
      </svg>

      <Sprig side="left" />
      <Sprig side="right" />

      <svg className="absolute inset-x-0 -bottom-[11px] h-[24px] w-full" focusable="false">
        <rect width="100%" height="24" fill="url(#msl-garland)" />
      </svg>
    </div>
  );
}

export default memo(HeaderLeaves);
