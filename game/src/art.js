// Ember Vault v2 art: every picture is inline SVG drawn by this file, so the game
// loads no image files and works fully offline. Creatures are layered silhouettes
// with gradients, rim light and glow; card panels are little painted scenes.

let uid = 0;
function grad(id, stops) {
  return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
}
function glow(id, color, blur = 6) {
  return `<filter id="${id}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="${blur}" result="b"/><feFlood flood-color="${color}" flood-opacity="0.85"/><feComposite in2="b" operator="in"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
}

const PALETTES = {
  imp: ['#ff9a3d', '#c33d12', '#5c1503'], rat: ['#b8a58c', '#6e5a3e', '#2e2415'],
  golem: ['#a8b2c4', '#5a6579', '#232a38'], cultist: ['#c77dff', '#7b2cbf', '#2a0a45'],
  bat: ['#8d7bb8', '#4a3a6e', '#1c1230'], brute: ['#ffb03d', '#d95d12', '#571f02'],
  spider: ['#9fe870', '#3d8b37', '#12300e'], knight: ['#d7dee8', '#7c8aa0', '#2b3242'],
  witch: ['#ff7eb6', '#b03060', '#3d0a20'], reaper: ['#e8e4d8', '#8a8578', '#26241e'],
  ogre: ['#ffc46b', '#c46a1b', '#4a2403'], serpent: ['#6be8ff', '#1b7fa8', '#06303f'],
  sentinel: ['#ffd76b', '#a87c1b', '#3a2a03'], dancer: ['#ff6b6b', '#c22033', '#42060f'],
  titan: ['#c4b5fd', '#6d4fc2', '#241243'], wyrm: ['#ffa26b', '#d94f1b', '#471203'],
  boss: ['#ffe29a', '#ff7b1c', '#7a1e00'], hero: ['#ffe9b0', '#e8a33d', '#6e3d08'],
};

// Each creature: a 200x200 viewBox scene drawn from layered shapes.
const CREATURES = {
  imp: (p, g) => `<path d="M100 30 L78 78 L60 60 L66 104 L46 128 L74 138 L84 176 L100 150 L116 176 L126 138 L154 128 L134 104 L140 60 L122 78 Z" fill="url(#${g})"/><circle cx="86" cy="96" r="7" fill="#fff3b0"/><circle cx="114" cy="96" r="7" fill="#fff3b0"/><path d="M84 122 Q100 134 116 122 L110 132 Q100 126 90 132 Z" fill="#fff"/><path d="M100 8 L92 34 L108 34 Z" fill="${p[0]}"/>`,
  rat: (p, g) => `<ellipse cx="100" cy="122" rx="58" ry="40" fill="url(#${g})"/><circle cx="150" cy="98" r="24" fill="url(#${g})"/><circle cx="142" cy="76" r="10" fill="${p[1]}"/><circle cx="164" cy="80" r="9" fill="${p[1]}"/><circle cx="158" cy="96" r="4" fill="#ff5d5d"/><path d="M44 130 Q10 118 16 84" stroke="${p[1]}" stroke-width="7" fill="none"/><path d="M168 108 L186 104 M168 116 L184 118" stroke="#ddd" stroke-width="2"/><path d="M84 158 L80 176 M118 158 L122 176" stroke="${p[2]}" stroke-width="8"/>`,
  golem: (p, g) => `<path d="M58 60 L142 60 L156 120 L142 178 L58 178 L44 120 Z" fill="url(#${g})"/><path d="M70 60 L84 34 L116 34 L130 60 Z" fill="${p[1]}"/><circle cx="86" cy="52" r="5" fill="#7df9ff"/><circle cx="114" cy="52" r="5" fill="#7df9ff"/><path d="M44 90 L20 150 L40 158 L56 118 Z M156 90 L180 150 L160 158 L144 118 Z" fill="${p[1]}"/><path d="M84 96 L100 122 L116 96 L108 140 L92 140 Z" fill="#ffb03d" opacity="0.9"/><path d="M64 84 L76 104 M136 84 L124 104" stroke="${p[2]}" stroke-width="4"/>`,
  cultist: (p, g) => `<path d="M100 22 L128 70 L142 178 L58 178 L72 70 Z" fill="url(#${g})"/><ellipse cx="100" cy="58" rx="22" ry="26" fill="#1a0b2e"/><circle cx="92" cy="56" r="4" fill="#e0aaff"/><circle cx="108" cy="56" r="4" fill="#e0aaff"/><path d="M72 110 L40 150 M128 110 L160 150" stroke="${p[1]}" stroke-width="10"/><circle cx="100" cy="120" r="12" fill="#e0aaff" opacity="0.85"/><path d="M100 96 L92 118 L108 118 Z" fill="${p[0]}"/>`,
  bat: (p, g) => `<path d="M100 70 L52 34 L40 84 L62 76 L52 116 L84 100 L100 130 L116 100 L148 116 L138 76 L160 84 L148 34 Z" fill="url(#${g})"/><circle cx="92" cy="84" r="5" fill="#ff5d5d"/><circle cx="108" cy="84" r="5" fill="#ff5d5d"/><path d="M92 100 L96 110 L100 100 L104 110 L108 100" fill="#fff"/><path d="M86 58 L82 42 M114 58 L118 42" stroke="${p[1]}" stroke-width="5"/>`,
  brute: (p, g) => `<path d="M52 66 Q100 40 148 66 L158 140 L132 182 L68 182 L42 140 Z" fill="url(#${g})"/><circle cx="84" cy="86" r="6" fill="#ffe29a"/><circle cx="116" cy="86" r="6" fill="#ffe29a"/><path d="M78 112 Q100 100 122 112 L114 126 L106 114 L100 128 L94 114 L86 126 Z" fill="#fff"/><path d="M42 96 L14 140 L34 152 L54 120 Z M158 96 L186 140 L166 152 L146 120 Z" fill="${p[1]}"/><path d="M62 58 L52 30 L74 46 Z M138 58 L148 30 L126 46 Z" fill="#3a2a1a"/><path d="M84 150 Q100 140 116 150 L110 166 Q100 158 90 166 Z" fill="#ffcf5c"/>`,
  spider: (p, g) => `<path d="M70 90 L30 60 M66 108 L22 104 M70 126 L34 156 M130 90 L170 60 M134 108 L178 104 M130 126 L166 156" stroke="${p[1]}" stroke-width="8" fill="none"/><ellipse cx="100" cy="122" rx="42" ry="36" fill="url(#${g})"/><circle cx="100" cy="84" r="24" fill="url(#${g})"/><circle cx="90" cy="80" r="5" fill="#eaffb0"/><circle cx="110" cy="80" r="5" fill="#eaffb0"/><circle cx="100" cy="72" r="4" fill="#eaffb0"/><path d="M88 98 L92 110 L96 98 M104 98 L108 110 L112 98" fill="#fff"/><path d="M84 128 Q100 118 116 128" stroke="${p[2]}" stroke-width="4" fill="none"/>`,
  knight: (p, g) => `<path d="M100 18 L124 44 L120 84 L80 84 L76 44 Z" fill="url(#${g})"/><path d="M84 58 L116 58" stroke="#10141f" stroke-width="7"/><path d="M100 18 L100 6" stroke="${p[0]}" stroke-width="6"/><path d="M62 96 L138 96 L148 182 L52 182 Z" fill="url(#${g})"/><path d="M100 104 L112 128 L100 162 L88 128 Z" fill="#ff9a3d"/><path d="M52 104 L24 130 L36 144 L60 126 Z" fill="${p[1]}"/><path d="M150 84 L178 150 L164 156 L142 100 Z" fill="#e8eef7"/><path d="M76 182 L72 196 M124 182 L128 196" stroke="${p[2]}" stroke-width="9"/>`,
  witch: (p, g) => `<path d="M100 6 L128 62 L72 62 Z" fill="${p[2]}"/><ellipse cx="100" cy="66" rx="52" ry="10" fill="${p[1]}"/><circle cx="100" cy="86" r="20" fill="#f2d5c4"/><circle cx="93" cy="84" r="3.5" fill="#3d0a20"/><circle cx="107" cy="84" r="3.5" fill="#3d0a20"/><path d="M92 96 Q100 102 108 96" stroke="#3d0a20" stroke-width="3" fill="none"/><path d="M76 108 L124 108 L142 182 L58 182 Z" fill="url(#${g})"/><path d="M124 116 L166 88" stroke="#6e4a2f" stroke-width="6"/><circle cx="172" cy="82" r="10" fill="#ff9ecf"/><path d="M66 130 Q100 118 134 130" stroke="${p[0]}" stroke-width="4" fill="none"/>`,
  reaper: (p, g) => `<path d="M100 24 Q132 44 128 84 L140 182 L60 182 L72 84 Q68 44 100 24 Z" fill="url(#${g})"/><ellipse cx="100" cy="66" rx="20" ry="24" fill="#14120e"/><circle cx="92" cy="62" r="4" fill="#b8ff9e"/><circle cx="108" cy="62" r="4" fill="#b8ff9e"/><path d="M128 90 L176 40" stroke="#5a4a33" stroke-width="6"/><path d="M176 40 Q196 66 178 96 Q186 62 164 48 Z" fill="#dfe6ee"/><path d="M74 118 L54 146 M126 118 L142 140" stroke="${p[1]}" stroke-width="8"/>`,
  ogre: (p, g) => `<path d="M48 74 Q100 44 152 74 L160 146 L128 186 L72 186 L40 146 Z" fill="url(#${g})"/><circle cx="82" cy="92" r="6" fill="#ffe29a"/><circle cx="118" cy="92" r="6" fill="#ffe29a"/><path d="M76 118 L124 118 L116 134 L108 120 L100 136 L92 120 L84 134 Z" fill="#fff"/><path d="M40 100 L8 148 L30 160 L52 126 Z M160 100 L192 148 L170 160 L148 126 Z" fill="${p[1]}"/><path d="M70 160 Q100 148 130 160 L122 178 Q100 168 78 178 Z" fill="#ffcf5c"/><path d="M58 64 L44 36 L68 50 Z M142 64 L156 36 L132 50 Z" fill="#2e1c0c"/>`,
  serpent: (p, g) => `<path d="M100 26 Q136 50 126 92 Q118 128 138 160 Q100 186 62 160 Q82 128 74 92 Q64 50 100 26 Z" fill="url(#${g})"/><circle cx="88" cy="58" r="6" fill="#dffbff"/><circle cx="112" cy="58" r="6" fill="#dffbff"/><path d="M86 84 L94 98 L100 84 L106 98 L114 84" fill="#fff"/><path d="M100 98 L100 116 M100 116 L92 126 M100 116 L108 126" stroke="#ff5d7a" stroke-width="4"/><path d="M74 120 Q100 108 126 120 M78 142 Q100 132 122 142" stroke="${p[2]}" stroke-width="4" fill="none"/><path d="M100 26 L92 8 L108 8 Z" fill="${p[0]}"/>`,
  sentinel: (p, g) => `<path d="M66 40 L134 40 L144 96 L134 184 L66 184 L56 96 Z" fill="url(#${g})"/><rect x="78" y="56" width="44" height="10" rx="5" fill="#1c1403"/><circle cx="100" cy="61" r="4" fill="#ffe29a"/><path d="M100 84 L116 112 L100 150 L84 112 Z" fill="#ffcf5c"/><path d="M56 84 L26 130 L44 142 L62 112 Z M144 84 L174 130 L156 142 L138 112 Z" fill="${p[1]}"/><path d="M70 160 L130 160" stroke="${p[2]}" stroke-width="5"/><path d="M100 40 L100 16 M84 40 L76 22 M116 40 L124 22" stroke="${p[0]}" stroke-width="5"/>`,
  dancer: (p, g) => `<circle cx="100" cy="44" r="18" fill="#f2d5c4"/><path d="M82 38 Q100 12 118 38 L112 30 Q100 20 88 30 Z" fill="${p[1]}"/><path d="M88 62 L112 62 L124 118 L140 178 L100 160 L60 178 L76 118 Z" fill="url(#${g})"/><path d="M88 70 L48 44 M112 70 L152 44" stroke="#f2d5c4" stroke-width="8"/><path d="M48 44 Q36 30 44 18 Q56 30 52 44 Z M152 44 Q164 30 156 18 Q144 30 148 44 Z" fill="#ffb03d"/><circle cx="93" cy="42" r="3" fill="#42060f"/><circle cx="107" cy="42" r="3" fill="#42060f"/>`,
  titan: (p, g) => `<path d="M44 70 L156 70 L170 150 L140 190 L60 190 L30 150 Z" fill="url(#${g})"/><path d="M66 70 L78 36 L122 36 L134 70 Z" fill="${p[1]}"/><circle cx="88" cy="56" r="5" fill="#e9d5ff"/><circle cx="112" cy="56" r="5" fill="#e9d5ff"/><path d="M30 100 L4 156 L26 166 L46 124 Z M170 100 L196 156 L174 166 L154 124 Z" fill="${p[1]}"/><path d="M82 110 L100 140 L118 110 L110 162 L90 162 Z" fill="#c4b5fd"/><path d="M58 92 L72 116 M142 92 L128 116 M66 170 L84 150 M134 170 L116 150" stroke="${p[2]}" stroke-width="4"/>`,
  wyrm: (p, g) => `<path d="M100 14 L126 60 L118 108 L138 150 L100 190 L62 150 L82 108 L74 60 Z" fill="url(#${g})"/><path d="M74 60 L28 34 L40 88 L66 84 Z M126 60 L172 34 L160 88 L134 84 Z" fill="${p[1]}" opacity="0.9"/><circle cx="90" cy="66" r="5" fill="#ffe29a"/><circle cx="110" cy="66" r="5" fill="#ffe29a"/><path d="M86 90 L94 104 L100 90 L106 104 L114 90" fill="#fff"/><path d="M84 124 Q100 114 116 124 M88 146 Q100 138 112 146" stroke="${p[2]}" stroke-width="4" fill="none"/><path d="M100 14 L94 2 L106 2 Z" fill="${p[0]}"/>`,
  boss: (p, g) => `<path d="M100 4 L138 52 L128 96 L152 140 L126 196 L74 196 L48 140 L72 96 L62 52 Z" fill="url(#${g})"/><path d="M62 52 L20 16 L30 78 L56 76 Z M138 52 L180 16 L170 78 L144 76 Z" fill="${p[1]}"/><circle cx="86" cy="78" r="7" fill="#fff3b0"/><circle cx="114" cy="78" r="7" fill="#fff3b0"/><path d="M78 108 L88 126 L96 110 L100 130 L104 110 L112 126 L122 108 L116 140 Q100 130 84 140 Z" fill="#fff"/><path d="M100 142 L116 166 L100 192 L84 166 Z" fill="#ffe29a"/><path d="M100 4 L88 30 L100 22 L112 30 Z" fill="#ffe29a"/><path d="M48 140 L20 176 M152 140 L180 176" stroke="${p[1]}" stroke-width="10"/>`,
  hero: (p, g) => `<path d="M100 16 L122 40 L118 76 L82 76 L78 40 Z" fill="url(#${g})"/><path d="M100 16 L100 4" stroke="#ff5d5d" stroke-width="6"/><path d="M84 54 L116 54" stroke="#2a1a05" stroke-width="6"/><path d="M64 88 L136 88 L146 184 L54 184 Z" fill="url(#${g})"/><path d="M100 96 L112 122 L100 156 L88 122 Z" fill="#ff9a3d"/><path d="M54 96 L28 124 L42 138 L62 118 Z" fill="${p[1]}"/><path d="M148 76 L180 138 L166 146 L140 92 Z" fill="#f4f8ff"/><path d="M146 76 L158 62" stroke="#8a6a33" stroke-width="6"/><path d="M64 184 L58 198 M136 184 L142 198" stroke="${p[2]}" stroke-width="9"/>`,
};

export function creatureSvg(art, size = 200) {
  const key = CREATURES[art] ? art : 'imp';
  const p = PALETTES[key] || PALETTES.imp;
  uid += 1;
  const g = `cg${uid}`; const f = `cf${uid}`; const bg = `cb${uid}`;
  const big = key === 'boss' || key === 'titan' || key === 'wyrm';
  return `<svg viewBox="0 0 200 200" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${key}">
<defs>${grad(g, [[0, p[0]], [0.55, p[1]], [1, p[2]]])}${grad(bg, [[0, '#2a1a3a'], [0.6, '#160d24'], [1, '#0a0614']])}${glow(f, p[0], big ? 8 : 5)}</defs>
<rect x="0" y="0" width="200" height="200" fill="url(#${bg})"/>
<circle cx="100" cy="104" r="${big ? 86 : 74}" fill="${p[1]}" opacity="0.22"/>
<circle cx="100" cy="104" r="${big ? 66 : 56}" fill="${p[0]}" opacity="0.14"/>
<ellipse cx="100" cy="188" rx="62" ry="9" fill="#000" opacity="0.55"/>
<g filter="url(#${f})">${CREATURES[key](p, g)}</g>
</svg>`;
}

// ---- card art panels: small painted scenes keyed by card.art ----
const ART_SCENES = {
  blade: ['#3a4a7a', '#141c38'], shield: ['#4a5a7a', '#1a2438'], spark: ['#7a5a1b', '#2e2005'],
  wall: ['#5a5a6e', '#22222e'], axe: ['#7a3a1b', '#2e1405'], fangs: ['#5a1b3a', '#200512'],
  ember: ['#8a3a0b', '#2e1202'], hammer: ['#6e4a2f', '#241608'], wave: ['#8a2a0b', '#2e0d02'],
  dart: ['#2a5a2a', '#0c200c'], pommel: ['#4a3a6e', '#18102e'], lunge: ['#3a6e8a', '#0e2430'],
  swing: ['#6e3a5a', '#24101c'], jab: ['#5a6e3a', '#1c240e'], brand: ['#8a4a0b', '#2e1802'],
  kick: ['#5a4a3a', '#201608'], breath: ['#3a7a8a', '#0e2830'], wind: ['#4a8a7a', '#12302a'],
  banner: ['#8a1b2a', '#2e050c'], bandage: ['#7a6e5a', '#2a2416'], smoke: ['#4a4a5a', '#16161e'],
  wire: ['#3a3a4a', '#101018'], eye: ['#5a2a6e', '#1c0c28'], kindle: ['#7a4a1b', '#2a1805'],
  coins: ['#8a6e1b', '#2e2405'], arc: ['#8a3a5a', '#2e0f1c'], triple: ['#3a5a8a', '#0f1c2e'],
  sunder: ['#6e2a3a', '#240c12'], cloud: ['#2a6e3a', '#0c2412'], fang: ['#2a7a4a', '#0c2818'],
  bulwark: ['#4a5a6e', '#161e28'], trance: ['#5a3a8a', '#1c1030'], drums: ['#7a3a2a', '#2a120c'],
  thorns: ['#2a5a3a', '#0c2012'], boots: ['#4a6e5a', '#16241c'], bolt: ['#8a7a1b', '#2e2805'],
  riposte: ['#3a6e6e', '#0f2424'], meteor: ['#8a2a2a', '#2e0a0a'], storm: ['#6e3a8a', '#241030'],
  leech: ['#6e1b2a', '#24050c'], bash: ['#5a5a7a', '#1c1c2c'], leaf: ['#2a7a3a', '#0c2812'],
  roar: ['#8a4a2a', '#2e180c'], target: ['#7a2a2a', '#280c0c'], double: ['#3a4a8a', '#101830'],
  corrode: ['#3a7a5a', '#0f281c'], slam: ['#6e5a3a', '#241c0e'], fort: ['#4a5a7a', '#161e30'],
  ignite: ['#8a3a0b', '#2e1202'], swift: ['#3a7a8a', '#0f2830'], warbanner: ['#7a1b3a', '#280512'],
  inferno: ['#a83a0b', '#381202'], dragon: ['#8a2a3a', '#2e0c12'], gallows: ['#3a3a3a', '#101010'],
  dance: ['#5a2a8a', '#1c0c30'], sun: ['#a87c1b', '#382a05'], aegis: ['#5a7ab8', '#1c2c48'],
  clock: ['#4a3a8a', '#181030'], plague: ['#3a7a2a', '#122808'], jugger: ['#6e4a1b', '#241804'],
  phoenix: ['#a84a0b', '#381802'], colossus: ['#5a4a8a', '#1c1630'], star: ['#3a3a8a', '#0f0f30'],
  pact: ['#6e0b1b', '#240208'], flame: ['#a83a0b', '#381202'], stand: ['#5a6e8a', '#1c2430'],
  soul: ['#2a8a7a', '#0c2e28'], eshield: ['#7a4a2a', '#2a180c'],
};

const GLYPHS = {
  blade: 'M50 8 L58 52 L50 92 L42 52 Z M34 60 L66 60 L66 68 L34 68 Z',
  shield: 'M50 8 L84 20 L84 52 Q84 82 50 94 Q16 82 16 52 L16 20 Z',
  spark: 'M54 6 L28 54 L46 54 L40 94 L74 40 L54 40 Z',
  wall: 'M16 24 L84 24 L84 84 L16 84 Z M16 44 L84 44 M16 64 L84 64 M38 24 L38 44 M62 44 L62 64 M38 64 L38 84',
  axe: 'M58 8 L58 92 M58 14 Q92 22 88 52 Q70 44 58 48 Z',
  fangs: 'M30 14 L40 60 L48 22 M70 14 L60 60 L52 22',
  ember: 'M50 8 Q72 34 66 58 Q62 80 50 92 Q38 80 34 58 Q28 34 50 8 Z',
  hammer: 'M26 18 L74 18 L74 40 L26 40 Z M46 40 L54 40 L54 92 L46 92 Z',
  wave: 'M8 62 Q26 34 44 58 Q60 80 76 50 Q86 34 94 44 L94 88 L8 88 Z',
  dart: 'M50 6 L58 40 L50 94 L42 40 Z M50 6 L74 24 L58 40 M50 6 L26 24 L42 40',
  pommel: 'M50 6 L56 44 L50 78 L44 44 Z M30 52 L70 52 L70 60 L30 60 Z M42 78 L58 78 L58 92 L42 92 Z',
  lunge: 'M16 78 L66 26 L84 10 L80 34 L34 84 Z',
  swing: 'M20 84 Q50 10 84 20 Q56 44 44 88 Z',
  jab: 'M14 50 L64 50 M64 34 L88 50 L64 66',
  brand: 'M50 6 Q66 30 60 50 Q56 66 50 76 Q44 66 40 50 Q34 30 50 6 Z M46 76 L54 76 L54 94 L46 94 Z',
  kick: 'M30 88 L62 44 L86 30 L78 56 L46 92 Z',
  breath: 'M20 34 Q50 22 80 34 M16 54 Q50 40 84 54 M24 74 Q50 64 76 74',
  wind: 'M12 40 Q44 28 66 40 Q78 48 70 58 Q60 66 54 56 M12 64 Q40 54 58 62',
  banner: 'M30 8 L30 92 M30 12 L78 22 L62 34 L78 46 L30 52 Z',
  bandage: 'M22 34 L78 66 L66 82 L10 50 Z M40 48 L48 56 M52 40 L60 48',
  smoke: 'M34 88 Q22 60 40 46 Q30 28 50 16 Q70 28 60 46 Q78 60 66 88 Z',
  wire: 'M10 70 L34 34 L52 70 L70 34 L90 70',
  eye: 'M8 50 Q50 14 92 50 Q50 86 8 50 Z M50 50 m-12 0 a12 12 0 1 0 24 0 a12 12 0 1 0 -24 0',
  kindle: 'M50 16 Q62 38 56 56 Q52 70 50 78 Q48 70 44 56 Q38 38 50 16 Z M34 84 L66 84',
  coins: 'M38 38 m-20 0 a20 20 0 1 0 40 0 a20 20 0 1 0 -40 0 M64 62 m-20 0 a20 20 0 1 0 40 0 a20 20 0 1 0 -40 0',
  arc: 'M14 82 Q50 8 86 82 Q50 56 14 82 Z',
  triple: 'M24 10 L30 70 L36 10 M46 10 L52 70 L58 10 M68 10 L74 70 L80 10',
  sunder: 'M50 6 L44 40 L58 52 L46 94 L56 56 L42 44 Z',
  cloud: 'M28 72 Q10 52 30 40 Q36 18 58 22 Q82 24 80 46 Q94 56 82 72 Z',
  fang: 'M38 10 L46 66 L54 10 M62 10 L70 56 L78 10',
  bulwark: 'M50 6 L86 18 L86 54 Q86 84 50 96 Q14 84 14 54 L14 18 Z M50 20 L72 28 L72 52 Q72 72 50 82 Q28 72 28 52 L28 28 Z',
  trance: 'M50 50 m-34 0 a34 34 0 1 0 68 0 a34 34 0 1 0 -68 0 M50 50 m-18 0 a18 18 0 1 0 36 0 a18 18 0 1 0 -36 0',
  drums: 'M22 30 L78 30 L72 78 Q50 90 28 78 Z M22 30 Q50 42 78 30 M30 12 L44 30 M70 12 L56 30',
  thorns: 'M50 92 L50 30 M50 56 L30 38 M50 56 L70 38 M50 30 L36 16 M50 30 L64 16',
  boots: 'M32 8 L32 62 L66 62 L66 78 L22 78 L22 62 L24 8 Z',
  bolt: 'M56 4 L24 56 L44 56 L36 96 L78 38 L56 38 Z',
  riposte: 'M20 80 L70 24 M70 24 L84 12 L82 32 M20 80 L34 84 L28 70',
  meteor: 'M66 8 L84 26 L44 66 L30 52 Z M30 52 L14 76 M40 62 L28 84 M52 54 L44 78',
  storm: 'M20 30 Q50 12 80 30 Q50 44 20 30 Z M34 52 L26 84 M52 54 L46 88 M70 52 L64 84',
  leech: 'M50 8 Q76 34 70 62 Q64 84 50 92 Q36 84 30 62 Q24 34 50 8 Z',
  bash: 'M50 8 L82 20 L82 50 Q82 78 50 92 Q18 78 18 50 L18 20 Z M50 34 L58 50 L50 66 L42 50 Z',
  leaf: 'M50 92 Q16 60 30 20 Q74 10 84 34 Q78 76 50 92 Z M50 92 Q54 56 74 30',
  roar: 'M22 38 L58 26 L58 74 L22 62 Z M66 34 Q84 50 66 66 M76 24 Q100 50 76 76',
  target: 'M50 50 m-38 0 a38 38 0 1 0 76 0 a38 38 0 1 0 -76 0 M50 50 m-22 0 a22 22 0 1 0 44 0 a22 22 0 1 0 -44 0 M50 50 m-7 0 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0',
  double: 'M30 14 L38 60 L46 14 M58 14 L66 60 L74 14',
  corrode: 'M16 60 Q34 30 50 58 Q66 84 84 52 L84 86 L16 86 Z',
  slam: 'M50 8 L62 40 L92 40 L68 60 L78 92 L50 72 L22 92 L32 60 L8 40 L38 40 Z',
  fort: 'M20 90 L20 36 L34 36 L34 22 L46 22 L46 36 L54 36 L54 22 L66 22 L66 36 L80 36 L80 90 Z M42 90 L42 64 Q50 56 58 64 L58 90',
  ignite: 'M50 10 Q64 32 58 52 Q54 66 50 74 Q46 66 42 52 Q36 32 50 10 Z M30 88 L70 88',
  swift: 'M12 62 L62 62 M52 40 L84 62 L52 84 M12 34 L44 34',
  warbanner: 'M28 6 L28 94 M28 10 L80 20 L64 34 L80 48 L28 56 Z M44 26 L52 34 L44 42',
  inferno: 'M50 4 Q78 32 70 60 Q64 84 50 96 Q36 84 30 60 Q22 32 50 4 Z M50 40 Q60 56 54 70 Q50 78 46 70 Q40 56 50 40 Z',
  dragon: 'M24 70 Q20 30 54 16 L86 8 L74 30 Q92 34 84 56 Q70 84 44 80 Q28 78 24 70 Z',
  gallows: 'M30 92 L30 14 L74 14 M74 14 L74 34 M74 34 m-10 0 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0',
  dance: 'M26 88 Q60 50 40 14 M74 88 Q40 50 60 14 M50 50 m-8 0 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0',
  sun: 'M50 50 m-20 0 a20 20 0 1 0 40 0 a20 20 0 1 0 -40 0 M50 8 L50 20 M50 80 L50 92 M8 50 L20 50 M80 50 L92 50 M20 20 L29 29 M71 71 L80 80 M80 20 L71 29 M29 71 L20 80',
  aegis: 'M50 4 L88 18 L88 52 Q88 84 50 98 Q12 84 12 52 L12 18 Z M50 24 L60 44 L50 74 L40 44 Z',
  clock: 'M50 50 m-38 0 a38 38 0 1 0 76 0 a38 38 0 1 0 -76 0 M50 50 L50 26 M50 50 L68 58',
  plague: 'M50 30 m-22 0 a22 22 0 1 0 44 0 a22 22 0 1 0 -44 0 M38 44 L30 78 M62 44 L70 78 M50 52 L50 84',
  jugger: 'M50 8 L84 26 L78 70 Q64 92 50 96 Q36 92 22 70 L16 26 Z M38 40 L62 40',
  phoenix: 'M50 92 Q30 62 44 36 Q40 18 58 8 Q54 26 66 36 Q84 52 70 74 Q62 88 50 92 Z',
  colossus: 'M34 92 L38 44 L28 30 L44 22 L50 8 L56 22 L72 30 L62 44 L66 92 Z',
  star: 'M50 4 L60 36 L94 36 L66 56 L76 90 L50 68 L24 90 L34 56 L6 36 L40 36 Z',
  pact: 'M50 88 Q20 62 26 34 Q32 12 50 24 Q68 12 74 34 Q80 62 50 88 Z',
  flame: 'M50 6 Q70 30 64 54 Q60 76 50 88 Q40 76 36 54 Q30 30 50 6 Z',
  stand: 'M50 10 L84 26 L78 62 Q66 86 50 92 Q34 86 22 62 L16 26 Z M50 34 L50 68 M34 50 L66 50',
  soul: 'M50 8 Q72 30 66 56 Q62 78 50 90 Q38 78 34 56 Q28 30 50 8 Z M42 48 Q50 42 58 48',
  eshield: 'M50 8 L82 20 L82 50 Q82 78 50 92 Q18 78 18 50 L18 20 Z M50 30 Q60 44 54 58 Q50 66 46 58 Q40 44 50 30 Z',
};

export function cardArtSvg(art) {
  const scene = ART_SCENES[art] || ['#3a3a5a', '#14142a'];
  const glyph = GLYPHS[art] || GLYPHS.flame;
  uid += 1;
  const g = `ag${uid}`; const f = `af${uid}`;
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${art} art">
<defs>${grad(g, [[0, scene[0]], [1, scene[1]]])}${glow(f, '#ffd76b', 3)}</defs>
<rect x="0" y="0" width="100" height="100" fill="url(#${g})"/>
<circle cx="50" cy="52" r="34" fill="#ffffff" opacity="0.07"/>
<path d="M0 84 Q26 70 50 82 Q74 94 100 80 L100 100 L0 100 Z" fill="#000" opacity="0.35"/>
<g filter="url(#${f})"><path d="${glyph}" fill="#ffe9b0" stroke="#ff9a3d" stroke-width="2.5" stroke-linejoin="round"/></g>
</svg>`;
}

export function nodeIcon(type) {
  return { combat: '⚔️', elite: '💀', boss: '👹', rest: '🔥', shop: '🛒', event: '❓' }[type] || '•';
}
