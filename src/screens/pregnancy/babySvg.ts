/**
 * Original, hand-drawn style SVG illustrations — one per pregnancy week (1–40).
 * `babySvg(week)` returns a complete <svg> string, so the same drawing is used
 *  - in the app (react-native-svg's <SvgXml>), and
 *  - for the standalone files in assets/pregnancy/week-XX.svg (see scripts/generate-baby-svgs.ts).
 *
 * Stages:  1 period · 2 egg ripening · 3 fertilised cells · 4 implantation · 5–8 embryo (magnified)
 *          · 9–13 early fetus · 14–27 growing fetus (hair from week 20) · 28–40 full-term baby, head down.
 * The baby is drawn bigger every week inside a womb sac, so the growth is visible at a glance.
 */

const SKIN = '#f0b48a';
const SKIN_DARK = '#dc9a6c';
const SKIN_LIGHT = '#f7c9a6';
const OUTLINE = '#9a5b3a';
const HAIR = '#3b2a22';
const PINK = '#fda4af';
const ROSE = '#e11d48';
const CORD = '#f08ca3';

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const r = (n: number) => Math.round(n * 100) / 100;

function wrap(inner: string, week: number, size: number, womb: boolean): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="${size}" height="${size}" role="img" aria-label="Baby illustration, week ${week}">
  <defs>
    <radialGradient id="bg" cx="50%" cy="45%" r="70%"><stop offset="0" stop-color="#fff7f8"/><stop offset="1" stop-color="#ffe4e6"/></radialGradient>
    <radialGradient id="sac" cx="50%" cy="42%" r="65%"><stop offset="0" stop-color="#fffaf0"/><stop offset="0.7" stop-color="#ffe9d6"/><stop offset="1" stop-color="#ffd6c2"/></radialGradient>
    <clipPath id="frame"><rect width="240" height="240" rx="36"/></clipPath>
  </defs>
  <g clip-path="url(#frame)">
  <rect width="240" height="240" fill="url(#bg)"/>
  ${womb ? `<circle cx="120" cy="120" r="102" fill="url(#sac)" stroke="#f9b7a4" stroke-width="3"/>\n  <circle cx="120" cy="120" r="94" fill="none" stroke="#ffffff" stroke-opacity="0.7" stroke-width="2" stroke-dasharray="3 6"/>` : ''}
  ${inner}
  </g>
</svg>`;
}

// ---------------------------------------------------------------------------------------------
// Weeks 1–4: before the embryo exists

function weekOne(): string {
  return `
  <path d="M120 66 C82 66 62 98 70 128 C76 150 96 166 120 170 C144 166 164 150 170 128 C178 98 158 66 120 66Z" fill="${PINK}" stroke="#f472b6" stroke-width="3"/>
  <path d="M120 84 C96 84 84 104 90 126 C95 140 108 150 120 152 C132 150 145 140 150 126 C156 104 144 84 120 84Z" fill="#fff1f2"/>
  <g fill="${ROSE}" opacity="0.8"><circle cx="106" cy="112" r="4"/><circle cx="130" cy="106" r="3.5"/><circle cx="120" cy="130" r="4.5"/><circle cx="138" cy="132" r="3"/><circle cx="102" cy="136" r="3"/></g>
  <path d="M120 66 C98 52 78 54 66 66" fill="none" stroke="#f472b6" stroke-width="5" stroke-linecap="round"/>
  <path d="M120 66 C142 52 162 54 174 66" fill="none" stroke="#f472b6" stroke-width="5" stroke-linecap="round"/>
  <circle cx="58" cy="70" r="12" fill="#fed7aa" stroke="#fb923c" stroke-width="3"/>
  <circle cx="182" cy="70" r="12" fill="#fed7aa" stroke="#fb923c" stroke-width="3"/>
  <g fill="${ROSE}"><path d="M112 176 q6 10 0 16 q-6 -6 0 -16Z"/><path d="M128 182 q6 10 0 16 q-6 -6 0 -16Z"/><path d="M120 196 q5 8 0 13 q-5 -5 0 -13Z"/></g>`;
}

function weekTwo(): string {
  const rays = Array.from({ length: 12 }, (_, i) => {
    const a = (i * Math.PI) / 6;
    return `<line x1="${r(120 + Math.cos(a) * 26)}" y1="${r(120 + Math.sin(a) * 26)}" x2="${r(120 + Math.cos(a) * 34)}" y2="${r(120 + Math.sin(a) * 34)}"/>`;
  }).join('');
  return `
  <circle cx="120" cy="120" r="78" fill="#fed7aa" stroke="#fb923c" stroke-width="4"/>
  <circle cx="120" cy="120" r="62" fill="#fff7ed" stroke="#fdba74" stroke-width="3"/>
  <circle cx="120" cy="120" r="22" fill="#fde68a" stroke="#f59e0b" stroke-width="3"/>
  <circle cx="120" cy="120" r="10" fill="#f59e0b" opacity="0.85"/>
  <g stroke="#f59e0b" stroke-width="3" stroke-linecap="round">${rays}</g>
  <circle cx="86" cy="94" r="5" fill="#fff" opacity="0.8"/><circle cx="150" cy="148" r="4" fill="#fff" opacity="0.7"/>`;
}

function weekThree(): string {
  const cells = [
    [120, 100], [96, 118], [144, 118], [108, 144], [132, 144], [120, 122], [120, 166],
  ];
  const circles = cells.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i === 5 ? 15 : 17}" fill="${i % 2 ? '#fbcfe8' : '#f9a8d4'}" stroke="#ec4899" stroke-width="2.5"/>`).join('');
  return `
  <circle cx="120" cy="128" r="64" fill="#fff" fill-opacity="0.55" stroke="#f9a8d4" stroke-width="4" stroke-dasharray="2 7" stroke-linecap="round"/>
  ${circles}
  <g fill="#fff" opacity="0.8"><circle cx="112" cy="94" r="4"/><circle cx="90" cy="112" r="3.5"/></g>
  <path d="M40 40 q14 10 8 26 M60 30 q10 6 6 18" fill="none" stroke="#fb7185" stroke-width="3" stroke-linecap="round" opacity="0.6"/>`;
}

function weekFour(): string {
  return `
  <path d="M-4 170 C30 150 60 190 100 168 C140 148 170 190 244 160 L244 244 L-4 244Z" fill="${PINK}" stroke="#f472b6" stroke-width="3"/>
  <path d="M-4 190 C40 176 70 206 110 188 C150 172 190 206 244 184 L244 244 L-4 244Z" fill="#fb7185" opacity="0.55"/>
  <circle cx="120" cy="150" r="46" fill="#fff7ed" stroke="#f9a8d4" stroke-width="6"/>
  <circle cx="120" cy="150" r="36" fill="#ffe4e6"/>
  <path d="M96 140 C96 118 126 112 140 126 C150 138 140 160 118 160 C102 160 96 152 96 140Z" fill="#f472b6" stroke="#db2777" stroke-width="2.5"/>
  <g fill="#fff" opacity="0.75"><circle cx="146" cy="160" r="5"/><circle cx="134" cy="170" r="4"/></g>
  <path d="M120 60 v28 M108 76 l12 14 l12 -14" fill="none" stroke="#fb7185" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity="0.7"/>`;
}

// ---------------------------------------------------------------------------------------------
// Weeks 5–8: embryo (magnified so you can see the shape)

function embryo(week: number): string {
  const t = (week - 5) / 3; // 0..1
  const sc = lerp(0.62, 1.05, t);
  const tail = week <= 7 ? lerp(1, 0.45, (week - 5) / 2) : 0.15;
  const legBuds = week >= 7;
  const armBuds = week >= 6;
  const fingers = week >= 8;
  return `
  <circle cx="176" cy="66" r="${r(lerp(10, 16, t))}" fill="#fde68a" stroke="#f59e0b" stroke-width="2.5"/>
  <path d="M168 76 C150 96 138 100 128 108" fill="none" stroke="#f59e0b" stroke-width="3" stroke-linecap="round"/>
  <g transform="translate(120 120) scale(${r(sc)})">
    <path d="M-2 -6 C34 -2 44 44 12 70" fill="none" stroke="${SKIN_DARK}" stroke-width="30" stroke-linecap="round"/>
    <path d="M12 70 q${r(-12 * tail)} ${r(18 * tail)} ${r(-30 * tail)} ${r(16 * tail)}" fill="none" stroke="${SKIN}" stroke-width="${r(10 + 6 * tail)}" stroke-linecap="round"/>
    <path d="M-2 -6 C34 -2 44 44 12 70" fill="none" stroke="${SKIN}" stroke-width="22" stroke-linecap="round"/>
    <circle cx="-14" cy="-30" r="${r(lerp(26, 30, t))}" fill="${SKIN}" stroke="${SKIN_DARK}" stroke-width="2"/>
    <ellipse cx="-26" cy="-36" rx="9" ry="6" fill="${SKIN_LIGHT}" opacity="0.8"/>
    ${week >= 6 ? `<circle cx="-30" cy="-32" r="${week >= 7 ? 3.6 : 3}" fill="#2b1d16"/>` : ''}
    <circle cx="14" cy="6" r="5" fill="${ROSE}" opacity="0.85"/>
    ${armBuds ? `<ellipse cx="26" cy="0" rx="${fingers ? 11 : 8}" ry="${fingers ? 8 : 6}" fill="${SKIN_LIGHT}" stroke="${SKIN_DARK}" stroke-width="1.5" transform="rotate(-20 26 0)"/>` : ''}
    ${fingers ? `<g stroke="${SKIN_DARK}" stroke-width="1.5" stroke-linecap="round"><path d="M34 -4 l5 -2 M35 0 l6 0 M34 4 l5 2"/></g>` : ''}
    ${legBuds ? `<ellipse cx="26" cy="52" rx="${fingers ? 11 : 8}" ry="${fingers ? 8 : 6}" fill="${SKIN_LIGHT}" stroke="${SKIN_DARK}" stroke-width="1.5" transform="rotate(30 26 52)"/>` : ''}
  </g>`;
}

// ---------------------------------------------------------------------------------------------
// Weeks 9–40: the fetus, drawn bigger each week

function fetus(week: number): string {
  const t = clamp((week - 9) / 31, 0, 1);
  const grow = clamp((week - 8) / 32, 0, 1);
  const sc = lerp(0.52, 0.98, Math.pow(grow, 0.8));
  const headR = lerp(38, 30, t);
  const hx = -26;
  const hy = -38;
  const torsoRx = lerp(30, 46, t);
  const torsoRy = lerp(38, 54, t);
  const hasEye = week >= 11;
  const hair = week >= 20 ? clamp((week - 19) / 14, 0.25, 1) : 0;
  const cheeks = week >= 24;
  const vernix = week >= 19 && week < 36;
  const thumb = week >= 14 && week <= 34 && week % 2 === 0; // alternating poses add variety
  const headDown = week >= 32;
  // Late weeks: the whole baby is tilted head-down.
  const tilt = headDown ? lerp(0, -28, clamp((week - 32) / 6, 0, 1)) : 0;
  const hairPath = `M${r(hx - headR * 0.92)} ${r(hy - headR * 0.1)} A${r(headR)} ${r(headR)} 0 0 1 ${r(hx + headR * 0.82)} ${r(hy - headR * 0.35)} Q${r(hx + headR * 0.1)} ${r(hy - headR * lerp(0.35, 0.75, hair))} ${r(hx - headR * 0.92)} ${r(hy - headR * 0.1)}Z`;
  return `
  <circle cx="190" cy="104" r="26" fill="#ec6b8e" opacity="0.38"/>
  <path d="M170 110 C150 108 140 120 130 128" fill="none" stroke="${CORD}" stroke-width="5" stroke-linecap="round" opacity="0.95"/>
  <g transform="translate(122 122) rotate(${r(tilt)}) scale(${r(sc)}) translate(-14 -8)">
    <!-- far leg -->
    <ellipse cx="50" cy="40" rx="${r(lerp(18, 28, t))}" ry="${r(lerp(10, 15, t))}" fill="${SKIN_DARK}" transform="rotate(-38 50 40)"/>
    <ellipse cx="22" cy="78" rx="${r(lerp(9, 14, t))}" ry="${r(lerp(6, 9, t))}" fill="${SKIN_DARK}" transform="rotate(10 22 78)"/>
    <!-- torso -->
    <ellipse cx="22" cy="22" rx="${r(torsoRx)}" ry="${r(torsoRy)}" fill="${SKIN}" stroke="${SKIN_DARK}" stroke-width="2" transform="rotate(24 22 22)"/>
    <ellipse cx="34" cy="26" rx="${r(torsoRx * 0.5)}" ry="${r(torsoRy * 0.55)}" fill="${SKIN_LIGHT}" opacity="0.55" transform="rotate(24 34 26)"/>
    ${vernix ? `<ellipse cx="14" cy="40" rx="${r(torsoRx * 0.55)}" ry="6" fill="#fff" opacity="0.28" transform="rotate(24 14 40)"/>` : ''}
    <!-- near leg -->
    <ellipse cx="56" cy="58" rx="${r(lerp(20, 30, t))}" ry="${r(lerp(11, 16, t))}" fill="${SKIN}" stroke="${SKIN_DARK}" stroke-width="2" transform="rotate(-30 56 58)"/>
    <ellipse cx="30" cy="86" rx="${r(lerp(10, 15, t))}" ry="${r(lerp(6.5, 10, t))}" fill="${SKIN_LIGHT}" stroke="${SKIN_DARK}" stroke-width="2" transform="rotate(8 30 86)"/>
    ${week >= 16 ? `<g stroke="${SKIN_DARK}" stroke-width="1.6" stroke-linecap="round"><path d="M22 90 l-2 3 M26 91 l-1 3 M30 92 l0 3 M34 91 l1 3"/></g>` : ''}
    <!-- head -->
    <circle cx="${hx}" cy="${hy}" r="${r(headR)}" fill="${SKIN}" stroke="${SKIN_DARK}" stroke-width="2"/>
    ${hair > 0 ? `<path d="${hairPath}" fill="${HAIR}" opacity="${r(0.35 + 0.65 * hair)}"/>` : ''}
    <ellipse cx="${r(hx + headR * 0.78)}" cy="${r(hy + 2)}" rx="${r(headR * 0.14)}" ry="${r(headR * 0.22)}" fill="${SKIN_DARK}"/>
    ${hasEye ? `<path d="M${r(hx - headR * 0.62)} ${r(hy + headR * 0.02)} q${r(headR * 0.18)} ${r(headR * 0.2)} ${r(headR * 0.36)} 0" fill="none" stroke="${OUTLINE}" stroke-width="2.6" stroke-linecap="round"/>` : `<circle cx="${r(hx - headR * 0.45)}" cy="${r(hy)}" r="2.6" fill="#2b1d16"/>`}
    ${week >= 13 ? `<path d="M${r(hx - headR * 0.98)} ${r(hy + headR * 0.12)} q${r(-headR * 0.1)} ${r(headR * 0.12)} ${r(headR * 0.06)} ${r(headR * 0.2)}" fill="none" stroke="${SKIN_DARK}" stroke-width="3" stroke-linecap="round"/>` : ''}
    <path d="M${r(hx - headR * 0.5)} ${r(hy + headR * 0.52)} q${r(headR * 0.14)} ${r(headR * 0.12)} ${r(headR * 0.3)} ${r(headR * 0.02)}" fill="none" stroke="${OUTLINE}" stroke-width="2.2" stroke-linecap="round"/>
    ${cheeks ? `<ellipse cx="${r(hx - headR * 0.2)}" cy="${r(hy + headR * 0.38)}" rx="${r(headR * 0.2)}" ry="${r(headR * 0.12)}" fill="#f9a8b8" opacity="0.7"/>` : ''}
    <!-- arm and hand -->
    <ellipse cx="-8" cy="4" rx="${r(lerp(18, 26, t))}" ry="${r(lerp(8, 12, t))}" fill="${SKIN_LIGHT}" stroke="${SKIN_DARK}" stroke-width="2" transform="rotate(-48 -8 4)"/>
    <circle cx="${thumb ? r(hx - headR * 0.5) : -34}" cy="${thumb ? r(hy + headR * 0.62) : -10}" r="${r(lerp(7, 11, t))}" fill="${SKIN_LIGHT}" stroke="${SKIN_DARK}" stroke-width="2"/>
  </g>`;
}

/** Full SVG markup for a week (1–40). `size` is the rendered width/height in px. */
export function babySvg(week: number, size = 240): string {
  const w = clamp(Math.floor(week), 1, 40);
  if (w === 1) return wrap(weekOne(), w, size, false);
  if (w === 2) return wrap(weekTwo(), w, size, false);
  if (w === 3) return wrap(weekThree(), w, size, false);
  if (w === 4) return wrap(weekFour(), w, size, false);
  if (w <= 8) return wrap(embryo(w), w, size, true);
  return wrap(fetus(w), w, size, true);
}

/** Weeks whose drawing is enlarged so the tiny embryo is visible. */
export const isMagnified = (week: number) => week >= 1 && week <= 12;
