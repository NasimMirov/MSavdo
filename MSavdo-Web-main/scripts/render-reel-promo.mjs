// Draws the animated M.Savdo promo that the server puts on top of every Reels/TikTok clip
// and saves it as server-assets/reel-promo.webm (720x720, 30 fps, VP9 with transparency, about 2 MB).
//
// Story (≈10 s), with no window or background: only the objects float over the video. The real logos of
// five Chinese marketplaces (1688, POIZON, Pinduoduo, Taobao, Alibaba) sit on glossy 3D tiles, circle like a
// carousel, spin faster, merge in a flash and turn into the M.Savdo logo with msavdo.shop. Then a finger taps
// the logo, a search field opens and «Ищу товар…» is typed, three floating 3D products pop in, the finger picks
// one, «Заказывайте товары из Китая легко!» pops up word by word, and everything shrinks into a small logo
// badge that stays in the corner for the rest of the clip.
//
// The logos are read from scripts/assets/marketplaces/<key>.svg|png (key: 1688, poizon, pinduoduo, taobao,
// alibaba). A square image (an app icon) fills the tile; a wide one (a wordmark) sits on a white tile.
// A missing file falls back to a tile in the marketplace's colour with its name.
//
// The overlay covers the top of the 720x1280 frame; nothing is drawn above y≈130, below the Reels/TikTok top bar.
// Run on Windows (Segoe UI Black is the font): node scripts/render-reel-promo.mjs
// Needs ffmpeg in PATH. Frames go to .scratch/reel-promo/frames.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const FRAMES_DIR = path.join(ROOT, '.scratch', 'reel-promo', 'frames');
const OUTPUT = path.join(ROOT, 'server-assets', 'reel-promo.webm');
const LOGOS_DIR = process.env.REEL_LOGOS_DIR || path.join(ROOT, 'scripts', 'assets', 'marketplaces');
const W = 720;
const H = 720;
const FPS = 30;
const DURATION = 9.9;
// Everything is drawn in the old coordinates and moved up by LIFT pixels at the end.
const LIFT = 64;
// The marketplace intro takes the first STORY_AT seconds; the rest of the story runs on T = t - STORY_AT.
const STORY_AT = 1.5;

const YELLOW = '#f4c542';
const INK = '#111111';
const FONT = "'Segoe UI Black', 'Segoe UI', sans-serif";

// ---------- easing ----------
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const prog = (t, a, b) => clamp((t - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;
const inCubic = (k) => k ** 3;
const outCubic = (k) => 1 - (1 - k) ** 3;
const inOutCubic = (k) => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2);
const outBack = (k, s = 1.9) => (k <= 0 ? 0 : k >= 1 ? 1 : 1 + (s + 1) * (k - 1) ** 3 + s * (k - 1) ** 2);
const pop = (t, start, len = 0.42) => outBack(prog(t, start, start + len));
const f = (n) => Number(n.toFixed(2));

// ---------- text width (measured once with the same renderer) ----------
const widthCache = new Map();
async function textWidth(text, size) {
  const key = `${size}|${text}`;
  if (!widthCache.has(key)) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.ceil(size * text.length + 40)}" height="${size * 2}"><rect width="100%" height="100%" fill="#fff"/><text x="20" y="${size * 1.4}" font-family="${FONT}" font-weight="900" font-size="${size}" fill="#000">${esc(text)}</text></svg>`;
    const { info } = await sharp(Buffer.from(svg)).trim({ background: '#fff', threshold: 10 }).toBuffer({ resolveWithObject: true });
    widthCache.set(key, info.width);
  }
  return widthCache.get(key);
}
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

// ---------- layout ----------
// WIN is only the frame of reference now (the scene's centre and where the logo parks); nothing draws it.
const WIN = { x: 70, y: 196, w: 580, h: 370, r: 38 };
const HEADER_H = 72;
const WIN_CX = WIN.x + WIN.w / 2;
const WIN_CY = WIN.y + WIN.h / 2;
const TILE_BIG = { cx: 360, cy: 372, size: 148 };
const TILE_HEAD = { cx: WIN.x + 50, cy: WIN.y + HEADER_H / 2, size: 48 };
const SEARCH = { x: 102, y: 296, w: 516, h: 76 };
const SEARCH_BTN = { cx: SEARCH.x + SEARCH.w - 40, cy: SEARCH.y + SEARCH.h / 2 };
const PRODUCTS = [190, 360, 530].map((cx) => ({ cx, cy: 462 }));
const BADGE = { x: 44, y: 196, h: 64 };
const PROMPT = 'Ищу товар…';
const RING = { cx: 360, cy: TILE_BIG.cy + 30, rx: 200, ry: 80, tile: 110 };

// Tile colours per marketplace; `logo` is filled in by loadMarketLogos() when the logo file is there.
const MARKETS = [
  { key: '1688', name: '1688', top: '#ff8a4c', base: '#ff5a1f', side: '#b83a0a', ink: '#fff' },
  { key: 'poizon', name: 'POIZON', top: '#4a4a4a', base: '#1d1d1d', side: '#000000', ink: '#fff' },
  { key: 'pinduoduo', name: 'Pinduoduo', top: '#ff6a5e', base: '#e02e24', side: '#9c1710', ink: '#fff' },
  { key: 'taobao', name: 'Taobao', top: '#ffb04a', base: '#ff7a00', side: '#b65200', ink: '#fff' },
  { key: 'alibaba', name: 'Alibaba', top: '#ffa04d', base: '#ff6a00', side: '#b84700', ink: '#fff' },
];

/** Reads the real logos: a square image fills the tile, a wide one is fitted onto a white tile. */
async function loadMarketLogos() {
  for (const m of MARKETS) {
    const file = ['svg', 'png'].map((ext) => path.join(LOGOS_DIR, `${m.key}.${ext}`)).find((p) => fs.existsSync(p));
    if (!file) {
      console.warn(`No logo for ${m.name} in ${path.relative(ROOT, LOGOS_DIR)}, drawing a tile with its name`);
      continue;
    }
    // Rasterised once at a high density so small favicons and SVGs both look crisp on a 148 px tile.
    // Only transparent margins are cut off; an opaque app icon keeps its own background.
    const raw = sharp(fs.readFileSync(file), { density: 600 });
    const img = (await raw.clone().stats()).isOpaque ? raw : raw.trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 1 });
    const { info } = await img.clone().toBuffer({ resolveWithObject: true });
    const square = Math.abs(info.width / info.height - 1) < 0.15;
    const png = await img.resize(square ? 256 : 400, square ? 256 : 200, { fit: 'inside', withoutEnlargement: false }).png().toBuffer();
    m.logo = `data:image/png;base64,${png.toString('base64')}`;
    m.square = square;
  }
}

const DEFS = `<defs>
  ${MARKETS.map((m, i) => `<linearGradient id="mp${i}" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="${m.top}"/><stop offset="1" stop-color="${m.base}"/></linearGradient>`).join('')}
  <radialGradient id="shadow"><stop offset="0" stop-color="#000" stop-opacity="0.38"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
  <linearGradient id="skin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe6cc"/><stop offset="1" stop-color="#f3b48a"/></linearGradient>
  <linearGradient id="hpBand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a5a6a"/><stop offset="1" stop-color="#16161c"/></linearGradient>
  <linearGradient id="hpCup" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffc0a8"/><stop offset="0.45" stop-color="#ff6f4a"/><stop offset="1" stop-color="#b8341b"/></linearGradient>
  <linearGradient id="hpPad" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3c3c48"/><stop offset="1" stop-color="#15151b"/></linearGradient>
  <linearGradient id="shirt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c4b9ff"/><stop offset="0.5" stop-color="#7c6cff"/><stop offset="1" stop-color="#4232b8"/></linearGradient>
  <linearGradient id="bag" x1="0" y1="0" x2="0.6" y2="1"><stop offset="0" stop-color="#ffe9a8"/><stop offset="0.5" stop-color="#f4c542"/><stop offset="1" stop-color="#c08a14"/></linearGradient>
  <linearGradient id="bagHandle" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b8763a"/><stop offset="1" stop-color="#5a320e"/></linearGradient>
  <radialGradient id="metal" cx="0.35" cy="0.3"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#8e949c"/></radialGradient>
  <radialGradient id="flash"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset="0.5" stop-color="#fff6cf" stop-opacity="0.85"/><stop offset="1" stop-color="${YELLOW}" stop-opacity="0"/></radialGradient>
</defs>`;

function text(str, x, y, size, fill, extra = '') {
  return `<text x="${f(x)}" y="${f(y)}" font-family="${FONT}" font-weight="900" font-size="${size}" fill="${fill}" ${extra}>${esc(str)}</text>`;
}

function tile(cx, cy, size, logo, stroke = 6) {
  const r = size * 0.24;
  const x = cx - size / 2;
  const y = cy - size / 2;
  const id = `clip${Math.round(cx)}_${Math.round(cy)}_${Math.round(size)}`;
  return `<clipPath id="${id}"><rect x="${f(x)}" y="${f(y)}" width="${f(size)}" height="${f(size)}" rx="${f(r)}"/></clipPath>
  <rect x="${f(x + size * 0.04)}" y="${f(y + size * 0.07)}" width="${f(size)}" height="${f(size)}" rx="${f(r)}" fill="${INK}"/>
  <image href="${logo}" x="${f(x)}" y="${f(y)}" width="${f(size)}" height="${f(size)}" clip-path="url(#${id})" preserveAspectRatio="xMidYMid slice"/>
  <rect x="${f(x)}" y="${f(y)}" width="${f(size)}" height="${f(size)}" rx="${f(r)}" fill="none" stroke="${INK}" stroke-width="${stroke}"/>`;
}

/** A thick glossy 3D tile with the marketplace's logo (or its name when there is no logo), centred at (cx, cy). */
function marketTile(cx, cy, size, index, fontSize, rot = 0) {
  const m = MARKETS[index];
  const k = size / RING.tile;
  const half = size / 2;
  const r = size * 0.26;
  const depth = size * 0.11;
  const sw = 4 * k;
  const fs = f(fontSize * k);
  const clip = `mt${index}`;
  let face;
  if (m.logo && m.square) {
    // The icon's own rounded corners are transparent: the tile colour shows there instead of a gap.
    face = `<clipPath id="${clip}"><rect x="${f(-half)}" y="${f(-half)}" width="${f(size)}" height="${f(size)}" rx="${f(r)}"/></clipPath>
    <rect x="${f(-half)}" y="${f(-half)}" width="${f(size)}" height="${f(size)}" rx="${f(r)}" fill="${m.base}"/>
    <image href="${m.logo}" x="${f(-half)}" y="${f(-half)}" width="${f(size)}" height="${f(size)}" clip-path="url(#${clip})" preserveAspectRatio="xMidYMid slice"/>`;
  } else if (m.logo) {
    const pad = size * 0.1;
    face = `<rect x="${f(-half)}" y="${f(-half)}" width="${f(size)}" height="${f(size)}" rx="${f(r)}" fill="#fff"/>
    <image href="${m.logo}" x="${f(-half + pad)}" y="${f(-half + pad)}" width="${f(size - 2 * pad)}" height="${f(size - 2 * pad)}" preserveAspectRatio="xMidYMid meet"/>`;
  } else {
    face = `<rect x="${f(-half)}" y="${f(-half)}" width="${f(size)}" height="${f(size)}" rx="${f(r)}" fill="url(#mp${index})"/>
    ${text(m.name, 1.5 * k, size * 0.13 + 2 * k, fs, '#000', 'text-anchor="middle" opacity="0.3"')}
    ${text(m.name, 0, size * 0.13, fs, m.ink, 'text-anchor="middle"')}`;
  }
  return `<g transform="translate(${f(cx)} ${f(cy)}) rotate(${f(rot)})">
    <rect x="${f(-half)}" y="${f(-half + depth)}" width="${f(size)}" height="${f(size)}" rx="${f(r)}" fill="${m.side}" stroke="${INK}" stroke-width="${f(sw)}"/>
    ${face}
    <ellipse cx="${f(-size * 0.16)}" cy="${f(-size * 0.27)}" rx="${f(size * 0.27)}" ry="${f(size * 0.09)}" transform="rotate(-18 ${f(-size * 0.16)} ${f(-size * 0.27)})" fill="#fff" opacity="0.3"/>
    <rect x="${f(-half)}" y="${f(-half)}" width="${f(size)}" height="${f(size)}" rx="${f(r)}" fill="none" stroke="${INK}" stroke-width="${f(sw)}"/>
  </g>`;
}

/** Text with a thick dark outline, readable over any video. */
function outlined(str, x, y, size, fill, extra = '') {
  return text(str, x, y, size, fill, `stroke="${INK}" stroke-width="${f(size * 0.2)}" stroke-linejoin="round" paint-order="stroke" ${extra}`);
}

/** Cartoon hand pointing up, the fingertip at (0,0). */
function hand(x, y, press, angle = -18) {
  const s = 1 - 0.08 * press;
  return `<g transform="translate(${f(x)} ${f(y + 6 * press)}) rotate(${angle}) scale(${f(s)})" stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
    <ellipse cx="34" cy="186" rx="52" ry="12" fill="${INK}" opacity="0.18" stroke="none"/>
    <rect x="-40" y="92" width="44" height="30" rx="15" fill="url(#skin)" transform="rotate(-24 -18 107)"/>
    <rect x="-24" y="62" width="90" height="94" rx="32" fill="url(#skin)"/>
    <rect x="-17" y="0" width="34" height="104" rx="17" fill="url(#skin)"/>
    <path d="M 22 88 q 18 -2 34 4 M 24 112 q 16 -2 32 4 M 26 134 q 14 -1 26 4" fill="none" stroke-width="4"/>
    <path d="M -6 12 q 2 -6 8 -6" fill="none" stroke="#fff" stroke-width="4" opacity="0.8"/>
    <rect x="-28" y="148" width="100" height="34" rx="10" fill="${YELLOW}"/>
  </g>`;
}

function ripple(cx, cy, k) {
  if (k <= 0 || k >= 1) return '';
  const r = lerp(24, 120, outCubic(k));
  return `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="none" stroke="#fff" stroke-width="${f(lerp(12, 2, k))}" opacity="${f(1 - k)}"/>
  <circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 0.7)}" fill="none" stroke="${YELLOW}" stroke-width="${f(lerp(8, 1, k))}" opacity="${f(1 - k)}"/>`;
}

function sparkle(cx, cy, size, rot, color = '#fff') {
  const s = size;
  return `<path transform="translate(${f(cx)} ${f(cy)}) rotate(${f(rot)})" d="M0 ${-s} Q ${s * 0.18} ${-s * 0.18} ${s} 0 Q ${s * 0.18} ${s * 0.18} 0 ${s} Q ${-s * 0.18} ${s * 0.18} ${-s} 0 Q ${-s * 0.18} ${-s * 0.18} 0 ${-s} Z" fill="${color}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
}

// Floating 3D products drawn around (0,0) in a ≈110x100 box, without a card or background.
const PRODUCT_SVG = [
  // headphones
  `<path d="M -44 10 V -4 a 44 44 0 0 1 88 0 V 10" fill="none" stroke="url(#hpBand)" stroke-width="13" stroke-linecap="round"/>
   <path d="M -34 -22 a 40 40 0 0 1 26 -22" fill="none" stroke="#fff" stroke-opacity="0.45" stroke-width="4" stroke-linecap="round"/>
   <rect x="-36" y="-2" width="12" height="44" rx="6" fill="url(#hpPad)"/>
   <rect x="24" y="-2" width="12" height="44" rx="6" fill="url(#hpPad)"/>
   <rect x="-62" y="-6" width="30" height="54" rx="15" fill="url(#hpCup)"/>
   <rect x="32" y="-6" width="30" height="54" rx="15" fill="url(#hpCup)"/>
   <ellipse cx="-53" cy="8" rx="5" ry="11" fill="#fff" opacity="0.6"/>
   <ellipse cx="41" cy="8" rx="5" ry="11" fill="#fff" opacity="0.6"/>`,
  // t-shirt
  `<path d="M -21 -38 L -56 -19 L -43 7 L -31 1 V 44 Q -31 48 -27 48 H 27 Q 31 48 31 44 V 1 L 43 7 L 56 -19 L 21 -38 Q 0 -20 -21 -38 Z" fill="url(#shirt)" stroke="url(#shirt)" stroke-width="6" stroke-linejoin="round"/>
   <path d="M -21 -38 L -56 -19 L -43 7 L -31 1 Z" fill="#000" opacity="0.14"/>
   <path d="M 21 -38 L 56 -19 L 43 7 L 31 1 Z" fill="#000" opacity="0.22"/>
   <path d="M 31 1 V 44 Q 31 48 27 48 H 14 Q 22 20 18 -8 Z" fill="#000" opacity="0.12"/>
   <path d="M -21 -38 Q 0 -20 21 -38" fill="none" stroke="#3a2c9e" stroke-width="5" stroke-linecap="round"/>
   <path d="M -19 -14 Q -23 14 -18 38" fill="none" stroke="#fff" stroke-opacity="0.45" stroke-width="6" stroke-linecap="round"/>
   <circle cx="12" cy="-6" r="7" fill="${YELLOW}"/><circle cx="10" cy="-8" r="2.5" fill="#fff" opacity="0.8"/>`,
  // handbag
  `<path d="M -20 -12 V -22 a 20 20 0 0 1 40 0 V -12" fill="none" stroke="url(#bagHandle)" stroke-width="9" stroke-linecap="round"/>
   <path d="M -14 -26 a 14 14 0 0 1 12 -10" fill="none" stroke="#fff" stroke-opacity="0.45" stroke-width="3" stroke-linecap="round"/>
   <path d="M -40 -14 H 40 Q 48 -14 49 -6 L 54 36 Q 55 46 44 46 H -44 Q -55 46 -54 36 L -49 -6 Q -48 -14 -40 -14 Z" fill="url(#bag)"/>
   <path d="M 40 -14 Q 48 -14 49 -6 L 54 36 Q 55 46 44 46 H 30 Q 40 20 34 -14 Z" fill="#000" opacity="0.12"/>
   <path d="M -49 -8 H 49 L 46 10 Q 0 24 -46 10 Z" fill="#8a5a0a" opacity="0.22"/>
   <path d="M -46 10 Q 0 24 46 10" fill="none" stroke="#9a6a10" stroke-width="3" opacity="0.6"/>
   <circle cx="0" cy="16" r="7.5" fill="url(#metal)"/>
   <path d="M -38 -6 L -42 34" stroke="#fff" stroke-opacity="0.5" stroke-width="6" stroke-linecap="round"/>`,
];

function product(index, t, k, tapK, picked) {
  if (k <= 0.02) return '';
  const { cx, cy } = PRODUCTS[index];
  const float = Math.sin(t * 3.2 + index * 1.9) * 5;
  const bump = 1 + 0.12 * Math.sin(Math.PI * clamp(tapK));
  const lift = 10 * Math.sin(Math.PI * clamp(tapK));
  const spin = (1 - clamp(k)) * (index - 1) * 24;
  const y = cy + float - lift;
  const shadowScale = 1 - (float + 5 + lift) / 40;
  const check = picked > 0 ? `<g transform="translate(${f(cx + 46)} ${f(y - 46)}) scale(${f(outBack(picked))})"><circle r="19" fill="#2fbf71" stroke="${INK}" stroke-width="4"/><path d="M -8 1 L -2 7 L 9 -6" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g>` : '';
  return `<ellipse cx="${cx}" cy="${cy + 62}" rx="${f(48 * k * shadowScale)}" ry="${f(9 * k * shadowScale)}" fill="url(#shadow)"/>
    <g transform="translate(${f(cx)} ${f(y)}) rotate(${f(spin)}) scale(${f(k * bump)})">${PRODUCT_SVG[index]}</g>${check}`;
}

/** Where marketplace tile i is at time t (absolute): a tilted carousel that spins up and collapses. */
function marketPos(i, t) {
  const appear = pop(t, 0.3 + i * 0.09, 0.45);
  const spinK = inCubic(prog(t, 0.9, 1.62));
  const angle = (-90 + i * 72 + t * 50 + 560 * spinK) * (Math.PI / 180);
  const radius = 1 - inCubic(prog(t, 1.0, 1.62));
  const depth = (Math.sin(angle) + 1) / 2; // 0 = back, 1 = front
  const cy = lerp(TILE_BIG.cy, RING.cy, radius);
  return {
    x: RING.cx + Math.cos(angle) * RING.rx * radius * (0.6 + 0.4 * appear),
    y: cy + Math.sin(angle) * RING.ry * radius,
    size: RING.tile * appear * lerp(0.78, 1, depth * radius + (1 - radius)) * lerp(1, 0.32, prog(t, 1.2, 1.62)),
    rot: Math.cos(angle) * 10 * radius,
    opacity: 1 - prog(t, 1.52, 1.66),
    depth,
  };
}

function marketIntro(t, fontSizes) {
  if (t < 0.25 || t > 1.7) return '';
  const out = [];
  const spinning = prog(t, 0.95, 1.62);
  const tiles = MARKETS.map((_, i) => ({ i, ...marketPos(i, t) })).sort((a, b) => a.y - b.y);
  if (spinning > 0) {
    // motion trails while it spins
    for (const tl of tiles) {
      for (let j = 3; j >= 1; j -= 1) {
        const p = marketPos(tl.i, t - 0.035 * j);
        if (p.size > 4) out.push(`<circle cx="${f(p.x)}" cy="${f(p.y)}" r="${f(p.size * 0.42)}" fill="${MARKETS[tl.i].base}" opacity="${f((0.3 / j) * spinning * p.opacity)}"/>`);
      }
    }
  }
  for (const tl of tiles) {
    if (tl.size > 3 && tl.opacity > 0.01) out.push(`<g opacity="${f(tl.opacity)}">${marketTile(tl.x, tl.y, tl.size, tl.i, fontSizes[tl.i], tl.rot)}</g>`);
  }
  return out.join('\n');
}

/** The flash where the tiles merge into our logo, with rays and confetti in the marketplaces' colours. */
function mergeBurst(t) {
  const k = prog(t, 1.58, 2.15);
  if (k <= 0 || k >= 1) return '';
  const cx = TILE_BIG.cx;
  const cy = TILE_BIG.cy;
  const out = [];
  const glow = prog(t, 1.58, 1.95);
  if (glow < 1) out.push(`<circle cx="${cx}" cy="${cy}" r="${f(lerp(30, 190, outCubic(glow)))}" fill="url(#flash)" opacity="${f(1 - glow)}"/>`);
  const ring = outCubic(prog(t, 1.6, 2.0));
  if (ring < 1) out.push(`<circle cx="${cx}" cy="${cy}" r="${f(lerp(40, 230, ring))}" fill="none" stroke="#fff" stroke-width="${f(lerp(14, 2, ring))}" opacity="${f(1 - ring)}"/>`);
  const rays = prog(t, 1.6, 1.98);
  if (rays < 1) {
    for (let i = 0; i < 12; i += 1) {
      const a = (i * 30 + 15) * (Math.PI / 180);
      const r0 = lerp(70, 150, outCubic(rays));
      const r1 = r0 + lerp(36, 6, rays);
      out.push(`<line x1="${f(cx + Math.cos(a) * r0)}" y1="${f(cy + Math.sin(a) * r0)}" x2="${f(cx + Math.cos(a) * r1)}" y2="${f(cy + Math.sin(a) * r1)}" stroke="${i % 2 ? YELLOW : '#fff'}" stroke-width="7" stroke-linecap="round" opacity="${f(1 - rays)}"/>`);
    }
  }
  const c = prog(t, 1.6, 2.15);
  for (let i = 0; i < 16; i += 1) {
    const a = (i * 22.5 + (i % 3) * 7) * (Math.PI / 180);
    const speed = 150 + (i % 4) * 32;
    const x = cx + Math.cos(a) * speed * outCubic(c);
    const y = cy + Math.sin(a) * speed * outCubic(c) * 0.8 + 60 * c * c;
    const color = i % 6 === 5 ? YELLOW : MARKETS[i % 5].base;
    out.push(`<rect x="-7" y="-4" width="14" height="8" rx="3" fill="${color}" stroke="${INK}" stroke-width="2" transform="translate(${f(x)} ${f(y)}) rotate(${f(i * 40 + c * 540)})" opacity="${f(1 - prog(c, 0.65, 1))}"/>`);
  }
  return out.join('\n');
}

async function frame(t, logo, fontSizes) {
  const parts = [];
  const domainW30 = await textWidth('msavdo.shop', 30);
  const T = t - STORY_AT; // story time after the marketplace intro

  // ----- the whole scene (no window, no background) -----
  // At the end everything shrinks and flies into the badge in the corner (a little squash first).
  const outK = inOutCubic(prog(T, 7.6, 8.05));
  const squash = 1 + 0.05 * Math.sin(Math.PI * prog(T, 7.42, 7.62));
  const sceneScale = lerp(1, 0.1, outK) * squash;
  const sceneOpacity = 1 - prog(T, 7.85, 8.05);
  const flyX = lerp(0, BADGE.x + 34 - WIN_CX, outK);
  const flyY = lerp(0, BADGE.y + BADGE.h / 2 - WIN_CY, outK);

  if (sceneOpacity > 0.003 && sceneScale > 0.03) {
    const inner = [];

    // ----- the logo comes out of the merge, then moves to the top-left corner -----
    const tileIn = pop(t, 1.62, 0.5);
    const tileRot = lerp(-35, 0, outCubic(prog(t, 1.62, 2.12)));
    const toHead = inOutCubic(prog(T, 1.5, 2.0));
    const press1 = Math.sin(Math.PI * prog(T, 1.12, 1.36));
    const bob = Math.sin(t * 5) * 4 * (1 - toHead) * prog(T, 0.6, 0.8);
    const tileCx = lerp(TILE_BIG.cx, TILE_HEAD.cx, toHead);
    const tileCy = lerp(TILE_BIG.cy, TILE_HEAD.cy, toHead) + bob;
    const tileSize = lerp(TILE_BIG.size, TILE_HEAD.size, toHead) * tileIn * (1 - 0.1 * press1);
    const domainIn = outBack(prog(t, 1.95, 2.32));
    const domSize = lerp(46, 32, toHead);
    const domCx = lerp(360, TILE_HEAD.cx + 42 + domainW30 / 2, toHead);
    const domY = lerp(498, TILE_HEAD.cy + 11, toHead) + (1 - domainIn) * 30;

    const tap3 = { x: PRODUCTS[1].cx, y: PRODUCTS[1].cy - 4 };
    // After the pick the search field and the products leave, and the message pops up in their place.
    const leave = inCubic(prog(T, 5.3, 5.62));

    // marketplace carousel → merge
    inner.push(marketIntro(t, fontSizes));

    // search field
    const searchIn = outBack(prog(T, 1.75, 2.25), 1.4) * (1 - leave);
    if (searchIn > 0.01) {
      const w = lerp(SEARCH.h, SEARCH.w, searchIn);
      const x = SEARCH.x + (SEARCH.w - w) / 2;
      const sy = SEARCH.y - 24 * leave;
      const g = [];
      g.push(`<rect x="${f(x + 4)}" y="${f(sy + 7)}" width="${f(w)}" height="${SEARCH.h}" rx="${SEARCH.h / 2}" fill="${INK}"/>`);
      g.push(`<rect x="${f(x)}" y="${f(sy)}" width="${f(w)}" height="${SEARCH.h}" rx="${SEARCH.h / 2}" fill="#fff" stroke="${INK}" stroke-width="5"/>`);
      const contentK = prog(searchIn, 0.7, 1);
      if (contentK > 0) {
        g.push(`<g opacity="${f(contentK)}"><circle cx="${SEARCH.x + 42}" cy="${f(sy + 35)}" r="12" fill="none" stroke="${INK}" stroke-width="5"/><path d="M ${SEARCH.x + 51} ${f(sy + 44)} l 10 10" stroke="${INK}" stroke-width="6" stroke-linecap="round"/></g>`);
        const typed = Math.floor(clamp((T - 2.3) / 0.11, 0, PROMPT.length));
        const str = PROMPT.slice(0, typed);
        const tx = SEARCH.x + 76;
        if (str) g.push(text(str, tx, sy + 50, 34, INK));
        const caretX = tx + (str ? await textWidth(str, 34) : 0) + 6;
        const caretOn = typed < PROMPT.length ? true : Math.floor(t * 3) % 2 === 0;
        if (caretOn && T < 5.3) g.push(`<rect x="${f(caretX)}" y="${f(sy + 20)}" width="4" height="38" rx="2" fill="${INK}"/>`);
        const pressBtn = Math.sin(Math.PI * prog(T, 3.42, 3.66));
        const btnR = 27 * (1 - 0.15 * pressBtn) * contentK;
        const by = SEARCH_BTN.cy - 24 * leave;
        g.push(`<circle cx="${SEARCH_BTN.cx}" cy="${f(by)}" r="${f(btnR)}" fill="${YELLOW}" stroke="${INK}" stroke-width="4"/>`);
        g.push(`<path d="M ${SEARCH_BTN.cx - 9} ${f(by)} h 16 m -7 -8 l 8 8 l -8 8" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity="${f(contentK)}"/>`);
      }
      inner.push(`<g opacity="${f(1 - leave)}">${g.join('')}</g>`);
    }

    // floating 3D products; after the pick they shrink away
    const tapProduct = prog(T, 4.95, 5.3);
    PRODUCTS.forEach((_, i) => {
      const k = pop(T, 3.72 + i * 0.16, 0.45) * (1 - leave);
      inner.push(product(i, t, k, i === 1 ? tapProduct : 0, i === 1 ? prog(T, 5.0, 5.3) * (1 - leave) : 0));
    });

    // our logo and the domain (yellow with a dark outline, readable over any video)
    if (tileSize > 2) {
      inner.push(`<g transform="rotate(${f(tileRot)} ${f(tileCx)} ${f(tileCy)})">${tile(tileCx, tileCy, tileSize, logo, lerp(6, 4, toHead))}</g>`);
    }
    inner.push(mergeBurst(t));
    if (domainIn > 0) {
      inner.push(`<g opacity="${f(clamp(domainIn))}">${outlined('msavdo.shop', domCx, domY, f(domSize), YELLOW, 'text-anchor="middle"')}</g>`);
    }

    // the message, word by word, with sparkles
    if (T > 5.4) {
      const words1 = ['Заказывайте', 'товары'];
      const words2 = ['из', 'Китая', 'легко!'];
      const size = 52;
      const gap = 18;
      const lay = async (words, y, start) => {
        const widths = await Promise.all(words.map((w) => textWidth(w, size)));
        const total = widths.reduce((a, b) => a + b, 0) + gap * (words.length - 1);
        let x = 360 - total / 2;
        words.forEach((word, i) => {
          const k = pop(T, start + i * 0.12, 0.4);
          const cx = x + widths[i] / 2;
          if (k > 0) {
            const tilt = `rotate(-4 ${f(cx)} ${y - 16})`;
            const body = word === 'легко!'
              ? `<rect x="${f(x - 12)}" y="${y - 50}" width="${f(widths[i] + 24)}" height="68" rx="18" fill="${YELLOW}" stroke="${INK}" stroke-width="5" transform="${tilt}"/>${text(word, cx, y, size, INK, `text-anchor="middle" transform="${tilt}"`)}`
              : outlined(word, cx, y, size, '#fff', 'text-anchor="middle"');
            inner.push(`<g transform="translate(${f(cx)} ${y - 18}) scale(${f(k)}) translate(${f(-cx)} ${-(y - 18)})">${body}</g>`);
          }
          x += widths[i] + gap;
        });
      };
      await lay(words1, 364, 5.62);
      await lay(words2, 444, 5.88);
      const pill = pop(T, 6.35, 0.45);
      if (pill > 0) {
        const pw = (await textWidth('msavdo.shop', 32)) + 64;
        inner.push(`<g transform="translate(360 512) scale(${f(pill)})"><rect x="${f(-pw / 2 + 4)}" y="-25" width="${f(pw)}" height="58" rx="29" fill="${YELLOW}" stroke="${INK}" stroke-width="4"/><rect x="${f(-pw / 2)}" y="-31" width="${f(pw)}" height="58" rx="29" fill="${INK}"/>${text('msavdo.shop', 0, 10, 32, '#fff', 'text-anchor="middle"')}</g>`);
      }
      const twinkle = prog(T, 6.0, 6.4);
      if (twinkle > 0) {
        [[112, 284, 16, 0], [610, 290, 13, 0.7], [118, 548, 12, 1.3], [604, 536, 18, 2.1]].forEach(([x, y, s, ph]) => {
          const k = outBack(twinkle) * (0.8 + 0.2 * Math.sin(t * 7 + ph));
          inner.push(sparkle(x, y, s * k, t * 90 + ph * 40, ph > 1 ? YELLOW : '#fff'));
        });
      }
    }

    // the finger (story time)
    const handParts = [];
    const handPath = [
      // [time, x, y]
      [0.75, 610, 560],
      [1.1, TILE_BIG.cx + 10, TILE_BIG.cy + 18],
      [1.45, TILE_BIG.cx + 10, TILE_BIG.cy + 18],
      [2.1, 560, 470],
      [3.15, 560, 470],
      [3.42, SEARCH_BTN.cx + 2, SEARCH_BTN.cy + 8],
      [3.75, SEARCH_BTN.cx + 2, SEARCH_BTN.cy + 8],
      [4.3, 640, 560],
      [4.92, tap3.x + 6, tap3.y + 12],
      [5.25, tap3.x + 6, tap3.y + 12],
      [5.7, 640, 560],
    ];
    if (T >= handPath[0][0] && T <= handPath[handPath.length - 1][0]) {
      let i = 0;
      while (i < handPath.length - 2 && T > handPath[i + 1][0]) i += 1;
      const [t0, x0, y0] = handPath[i];
      const [t1, x1, y1] = handPath[i + 1];
      const k = inOutCubic(prog(T, t0, t1));
      const hx = lerp(x0, x1, k);
      const hy = lerp(y0, y1, k) - Math.sin(Math.PI * k) * 26 * (x0 !== x1 || y0 !== y1 ? 1 : 0);
      const press = Math.max(press1, Math.sin(Math.PI * prog(T, 3.42, 3.66)), Math.sin(Math.PI * prog(T, 4.95, 5.2)));
      const handOpacity = prog(T, 0.75, 0.92) * (1 - prog(T, 5.42, 5.7));
      handParts.push(`<g opacity="${f(handOpacity)}">${hand(hx, hy, press)}</g>`);
    }
    const rip = [ripple(TILE_BIG.cx, TILE_BIG.cy, prog(T, 1.2, 1.7)), ripple(SEARCH_BTN.cx, SEARCH_BTN.cy, prog(T, 3.5, 3.95)), ripple(tap3.x, tap3.y, prog(T, 5.02, 5.5))];

    const tf = `translate(${f(WIN_CX + flyX)} ${f(WIN_CY + flyY)}) scale(${f(sceneScale)}) translate(${-WIN_CX} ${-WIN_CY})`;
    parts.push(`<g opacity="${f(sceneOpacity)}" transform="${tf}">${inner.join('\n')}${rip.join('')}${handParts.join('')}</g>`);
  }

  // ----- the badge that stays -----
  const badgeK = pop(T, 7.88, 0.45);
  if (badgeK > 0.03) {
    const bw = 64 + 14 + domainW30 + 24;
    const cx = BADGE.x + bw / 2;
    const cy = BADGE.y + BADGE.h / 2;
    parts.push(`<g transform="translate(${f(cx)} ${f(cy)}) scale(${f(badgeK)}) translate(${f(-cx)} ${f(-cy)})">
      <rect x="${BADGE.x + 4}" y="${BADGE.y + 6}" width="${f(bw)}" height="${BADGE.h}" rx="${BADGE.h / 2}" fill="${INK}" opacity="0.85"/>
      <rect x="${BADGE.x}" y="${BADGE.y}" width="${f(bw)}" height="${BADGE.h}" rx="${BADGE.h / 2}" fill="${YELLOW}" stroke="${INK}" stroke-width="4"/>
      ${tile(BADGE.x + 34, cy, 48, logo, 4)}
      ${text('msavdo.shop', BADGE.x + 68, cy + 11, 30, INK)}
    </g>`);
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${DEFS}<g transform="translate(0 ${-LIFT})">${parts.join('\n')}</g></svg>`;
}

async function main() {
  const only = process.argv.slice(2).map(Number).filter((n) => Number.isFinite(n));
  await loadMarketLogos();
  const logoPng = await sharp(path.join(ROOT, 'public', 'android-chrome-512x512.png')).resize(192, 192).png().toBuffer();
  const logo = `data:image/png;base64,${logoPng.toString('base64')}`;
  // Marketplace names fit inside their tiles: at most 34 px, narrower names are not stretched.
  const fontSizes = await Promise.all(MARKETS.map(async (m) => Math.min(34, (30 * (RING.tile - 20)) / (await textWidth(m.name, 30)))));
  fs.mkdirSync(FRAMES_DIR, { recursive: true });
  if (only.length) {
    // Preview: node scripts/render-reel-promo.mjs 1.2 3 5.5 → .scratch/reel-promo/frames/at-<t>.png
    for (const t of only) await sharp(Buffer.from(await frame(t, logo, fontSizes))).png().toFile(path.join(FRAMES_DIR, `at-${t}.png`));
    return;
  }
  for (const file of fs.readdirSync(FRAMES_DIR)) fs.rmSync(path.join(FRAMES_DIR, file));
  const count = Math.round(DURATION * FPS);
  for (let i = 0; i < count; i += 1) {
    await sharp(Buffer.from(await frame(i / FPS, logo, fontSizes))).png().toFile(path.join(FRAMES_DIR, `${String(i).padStart(4, '0')}.png`));
  }
  fs.mkdirSync(path.dirname(OUTPUT), { recursive: true });
  // VP9 keeps the alpha channel in a small file (lossless formats are 6–12 MB). Reading it back with the alpha
  // needs the libvpx-vp9 decoder (`-c:v libvpx-vp9` before `-i`): ffmpeg's built-in vp9 decoder drops the alpha.
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-framerate', String(FPS), '-i', path.join(FRAMES_DIR, '%04d.png'), '-c:v', 'libvpx-vp9', '-pix_fmt', 'yuva420p', '-b:v', '0', '-crf', '14', '-row-mt', '1', '-deadline', 'good', '-an', OUTPUT], { stdio: 'inherit' });
  console.log(`${count} frames → ${path.relative(ROOT, OUTPUT)} (${(fs.statSync(OUTPUT).size / 1024).toFixed(0)} KB)`);
}

await main();
