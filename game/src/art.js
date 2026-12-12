// Ember Vault art: every picture is inline SVG drawn by this file, so the game
// loads no image files and works fully offline. `iconSvg` draws card and relic
// glyphs; `creatureSvg` draws the player and each enemy from simple shapes.

const ICON_PATHS = {
  flame: 'M32 4c3 10-6 14-6 22a10 10 0 0 0 20 0c0-5-3-8-5-12 6 3 9 8 9 14a14 14 0 0 1-28 0C22 16 30 12 32 4z',
  shield: 'M32 4l20 6v16c0 14-9 24-20 30C21 50 12 40 12 26V10z M32 12v36 M20 20h24',
  hammer: 'M14 14h24l6 6-8 8H22l-8-8z M30 30l14 22-6 4L24 36z',
  fang: 'M18 8c8 2 10 10 9 20-1 9-5 18-9 24-2-14-4-30 0-44z M46 8c-8 2-10 10-9 20 1 9 5 18 9 24 2-14 4-30 0-44z',
  dart: 'M10 54L44 20 M44 8l12 4-4 12-10-6z M14 40l-6 14 14-6z',
  wind: 'M8 24h28a8 8 0 1 0-8-8 M6 36h36a8 8 0 1 1-8 8 M10 48h18',
  eye: 'M4 32c8-12 18-18 28-18s20 6 28 18c-8 12-18 18-28 18S12 44 4 32z M32 24a8 8 0 1 1 0 16 8 8 0 0 1 0-16z',
  smoke: 'M20 52c-6-6 2-10 0-16-2-7 6-8 6-14 M34 54c-6-6 2-10 0-16-2-7 6-8 6-14 M48 52c-6-6 2-10 0-16',
  blade: 'M14 50L44 12l8-6-2 12L24 52z M12 40l10 10-6 6-10-10z',
  banner: 'M16 6v52 M16 8h32l-8 10 8 10H16',
  bolt: 'M36 4L14 36h14l-6 24 24-34H32z',
  cross: 'M26 10h12v16h16v12H38v16H26V38H10V26h16z',
  heart: 'M32 56S8 38 8 22a12 12 0 0 1 24-4 12 12 0 0 1 24 4c0 16-24 34-24 34z',
  thorn: 'M32 58V18 M32 34l-14-10 M32 26l14-10 M32 44l-16-8 M32 40l16-8',
  door: 'M14 58V10a18 10 0 0 1 36 0v48 M24 58V22a8 6 0 0 1 16 0v36 M38 36h.1',
  nova: 'M32 2l5 22 22-8-16 17 16 17-22-8-5 22-5-22-22 8 16-17L5 16l22 8z',
  coin: 'M32 6a26 26 0 1 1 0 52 26 26 0 0 1 0-52z M32 18v28 M24 26c2-3 14-3 16 0 2 4-3 6-8 7s-10 3-8 7c2 3 14 3 16 0',
  bag: 'M20 22h24l4 34H16z M24 22a8 8 0 0 1 16 0 M24 34h16',
};

export function iconSvg(key, hue = 40, size = 44) {
  const path = ICON_PATHS[key] || ICON_PATHS.flame;
  return `<svg viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true"><path d="${path}" fill="hsl(${hue} 85% 62%)" stroke="hsl(${hue} 90% 82%)" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" fill-opacity="0.92"/></svg>`;
}

function eyes(x1, x2, y, r, color) {
  return `<circle cx="${x1}" cy="${y}" r="${r}" fill="${color}"/><circle cx="${x2}" cy="${y}" r="${r}" fill="${color}"/>`;
}

export function creatureSvg(art, hue, boss = false) {
  const body = `hsl(${hue} 45% 34%)`;
  const dark = `hsl(${hue} 50% 20%)`;
  const glow = `hsl(${hue} 95% 68%)`;
  const eye = '#ffe9a8';
  let inner = '';
  if (art === 'keeper') {
    inner = `
      <path d="M50 96 L33 54 Q35 40 50 38 Q65 40 67 54 L50 96z" fill="#2c3e63"/>
      <path d="M50 96 L41 56 Q50 49 59 56 L50 96z" fill="#3d5a8f"/>
      <path d="M50 96 L46 62 L54 62z" fill="#54719f"/>
      <path d="M36 44 Q50 24 64 44 L60 52 Q50 42 40 52z" fill="#22304f"/>
      <circle cx="50" cy="44" r="8.5" fill="#e8c39a"/>
      ${eyes(46.5, 53.5, 43.5, 1.4, '#22304f')}
      <path d="M64 60 L76 48" stroke="#8a6a3b" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="77" cy="41" r="13" fill="#ffcf6e" opacity="0.16"/>
      <rect x="70.5" y="32" width="13" height="17" rx="3" fill="#1c2438" stroke="#c9a45c" stroke-width="2"/>
      <circle cx="77" cy="40.5" r="4.2" fill="#ffcf6e"/>
      <path d="M36 62 L28 78" stroke="#22304f" stroke-width="5" stroke-linecap="round"/>`;
  } else if (art === 'pup') {
    inner = `<ellipse cx="50" cy="66" rx="30" ry="24" fill="${body}"/><circle cx="34" cy="48" r="17" fill="${body}"/>
      <path d="M22 40 L16 24 L30 32z M46 40 L52 24 L38 32z" fill="${dark}"/>${eyes(29, 39, 47, 2.6, eye)}
      <path d="M30 56 q4 3 8 0" stroke="${dark}" stroke-width="2.4" fill="none"/><path d="M76 60 q14-6 12-20" stroke="${dark}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  } else if (art === 'imp') {
    inner = `<ellipse cx="50" cy="64" rx="22" ry="26" fill="${body}"/><circle cx="50" cy="34" r="16" fill="${body}"/>
      <path d="M38 24 L30 8 L44 18z M62 24 L70 8 L56 18z" fill="${dark}"/>${eyes(44, 56, 33, 2.8, eye)}
      <path d="M42 44 q8 5 16 0" stroke="${dark}" stroke-width="2.4" fill="none"/><path d="M50 14 q4-8 0-12" stroke="${glow}" stroke-width="3" fill="none"/>
      <path d="M28 58 L12 48 M72 58 L88 48" stroke="${dark}" stroke-width="5" stroke-linecap="round"/>`;
  } else if (art === 'squire') {
    inner = `<path d="M32 92 L36 48 L64 48 L68 92z" fill="${body}"/><rect x="38" y="20" width="24" height="26" rx="6" fill="${dark}"/>
      <rect x="42" y="30" width="16" height="4" fill="${glow}"/><path d="M50 20 q0-12 8-14" stroke="${glow}" stroke-width="3" fill="none"/>
      <path d="M68 56 L88 40" stroke="#b9c4d6" stroke-width="5" stroke-linecap="round"/><path d="M30 54 q-10 14 0 26 l10-6 q-4-10 0-20z" fill="${dark}"/>`;
  } else if (art === 'acolyte') {
    inner = `<path d="M50 94 L34 44 Q50 34 66 44 L50 94z" fill="${body}"/><path d="M36 42 Q50 22 64 42 L58 50 Q50 42 42 50z" fill="${dark}"/>
      ${eyes(44, 56, 44, 2.6, glow)}<path d="M70 30 v44 M62 38 h16" stroke="${dark}" stroke-width="4"/><circle cx="70" cy="26" r="5" fill="${glow}"/>`;
  } else if (art === 'thornback') {
    inner = `<ellipse cx="50" cy="64" rx="32" ry="24" fill="${body}"/>
      <path d="M28 50 L20 30 L36 42z M46 44 L44 22 L56 40z M64 48 L70 28 L76 46z" fill="${dark}"/>
      <circle cx="30" cy="60" r="11" fill="${body}"/>${eyes(27, 34, 58, 2.2, eye)}<path d="M20 68 q5 3 10 0" stroke="${dark}" stroke-width="2.2" fill="none"/>`;
  } else if (art === 'brute') {
    inner = `<path d="M26 94 L30 40 Q50 30 70 40 L74 94z" fill="${body}"/><circle cx="50" cy="32" r="14" fill="${body}"/>
      <path d="M38 26 L30 14 L42 20z M62 26 L70 14 L58 20z" fill="${dark}"/>${eyes(45, 55, 31, 2.6, eye)}
      <path d="M42 42 h16" stroke="${dark}" stroke-width="3"/><path d="M28 52 L12 74 M72 52 L88 74" stroke="${dark}" stroke-width="8" stroke-linecap="round"/>`;
  } else if (art === 'duelist') {
    inner = `<path d="M50 94 L38 46 L62 46 L50 94z" fill="${body}"/><circle cx="50" cy="34" r="12" fill="#d9c9a8"/>
      <path d="M36 30 Q50 16 64 30 L66 24 Q50 10 34 24z" fill="${dark}"/>${eyes(46, 54, 33, 2.2, '#1c2438')}
      <path d="M60 54 L90 34" stroke="#dfe8f5" stroke-width="4" stroke-linecap="round"/><path d="M40 56 q-12 4-16 16" stroke="${glow}" stroke-width="3" fill="none"/>`;
  } else if (art === 'collector') {
    inner = `<path d="M50 94 L36 44 Q50 34 64 44 L50 94z" fill="${dark}"/><circle cx="50" cy="34" r="13" fill="#e6ddc4"/>
      ${eyes(45, 55, 33, 3, '#14181f')}<path d="M44 44 h12 M47 44 v5 M53 44 v5" stroke="#14181f" stroke-width="2"/>
      <path d="M64 52 q18 2 20 18 l-14 6 q-4-12-10-16z" fill="${body}"/><circle cx="76" cy="62" r="4" fill="#e6ddc4"/>`;
  } else if (art === 'warden') {
    inner = `<path d="M24 96 L30 34 Q50 22 70 34 L76 96z" fill="${body}"/><path d="M34 96 L40 44 Q50 38 60 44 L66 96z" fill="${dark}"/>
      <circle cx="50" cy="30" r="15" fill="${dark}"/><path d="M36 24 L26 6 L42 16z M64 24 L74 6 L58 16z" fill="${glow}"/>
      ${eyes(44, 56, 29, 3, glow)}<rect x="42" y="40" width="16" height="4" fill="${glow}"/>
      <path d="M28 50 L8 70 M72 50 L92 70" stroke="${dark}" stroke-width="8" stroke-linecap="round"/>
      <circle cx="50" cy="62" r="7" fill="${glow}"/><circle cx="50" cy="62" r="14" fill="${glow}" opacity="0.16"/>`;
  } else {
    inner = `<ellipse cx="50" cy="62" rx="26" ry="28" fill="${body}"/>${eyes(42, 58, 54, 3, eye)}`;
  }
  const scale = boss ? 1.25 : 1;
  return `<svg viewBox="0 0 100 100" width="${Math.round(150 * scale)}" height="${Math.round(150 * scale)}" aria-hidden="true"><ellipse cx="50" cy="94" rx="30" ry="5" fill="#000" opacity="0.35"/>${inner}</svg>`;
}

export const NODE_ICONS = { combat: 'blade', elite: 'nova', rest: 'flame', shop: 'coin', event: 'eye', boss: 'door' };
export const NODE_LABELS = { combat: 'Combat', elite: 'Elite', rest: 'Rest Site', shop: 'Shop', event: 'Mystery', boss: 'Boss' };
