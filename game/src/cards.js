// Card pool for Gilded Reef. Every creature, suit and ability is original to this game.
// ability: rush = may attack the turn it is played; guard = enemies must attack it first;
// drain = healing its controller for face damage dealt; spark = 2 damage to the enemy hero on play.
export const SUITS = {
  Tide:  { icon: '🌊', a: '#0e7fa8', b: '#063a5c', glow: '#7fd4e8' },
  Ember: { icon: '🔥', a: '#d95d1e', b: '#5c1503', glow: '#ffb37f' },
  Thorn: { icon: '🌿', a: '#3f9e4d', b: '#123d1c', glow: '#a8e8a0' },
  Star:  { icon: '✦',  a: '#7a3baf', b: '#2a0a4a', glow: '#d8a8ff' },
};
const C = (name, suit, cost, atk, hp, rarity, shape, ability, txt) =>
  ({ name, suit, cost, atk, hp, rarity, shape, ability, txt });
export const POOL = [
  C('Pearl Squire',      'Tide',  1, 2, 1, 'common',    'shell',   null,    'A brave little shell with a polished spear.'),
  C('Coral Lancer',      'Tide',  2, 3, 2, 'common',    'crab',    null,    'Charges where the current points.'),
  C('Tidepool Oracle',   'Tide',  2, 1, 4, 'rare',      'jelly',   'spark', 'Spark: deal 2 to the enemy hero.'),
  C('Brineback Guardian','Tide',  4, 3, 7, 'rare',      'turtle',  'guard', 'Guard. The reef wall that never sleeps.'),
  C('Leviathan Herald',  'Tide',  6, 7, 6, 'legendary', 'serpent', null,    'Its song empties harbours.'),
  C('Ember Imp',         'Ember', 1, 2, 1, 'common',    'imp',     'rush',  'Rush. Strikes the turn it arrives.'),
  C('Cinder Hound',      'Ember', 2, 3, 2, 'common',    'hound',   'rush',  'Rush. All teeth, all hurry.'),
  C('Magma Golem',       'Ember', 4, 5, 5, 'rare',      'golem',   null,    'Slow, patient, devastating.'),
  C('Ashwing Phoenix',   'Ember', 5, 5, 4, 'epic',      'phoenix', 'rush',  'Rush. Born again in a burst of sparks.'),
  C('Pyre Colossus',     'Ember', 7, 8, 8, 'legendary', 'golem',   null,    'The mountain learned to walk.'),
  C('Thorn Sprite',      'Thorn', 1, 1, 2, 'common',    'sprite',  'drain', 'Drain. Face damage heals you.'),
  C('Briar Wolf',        'Thorn', 3, 4, 3, 'common',    'hound',   null,    'It hunts by moonlight and memory.'),
  C('Verdant Warden',    'Thorn', 4, 2, 8, 'rare',      'tree',    'guard', 'Guard. Roots deeper than grudges.'),
  C('Moonpetal Dryad',   'Thorn', 3, 3, 4, 'epic',      'sprite',  'drain', 'Drain. Face damage heals you.'),
  C('Elder Worldroot',   'Thorn', 6, 6, 9, 'legendary', 'tree',    'guard', 'Guard. Older than the court itself.'),
  C('Starlight Moth',    'Star',  1, 1, 1, 'common',    'moth',    'spark', 'Spark: deal 2 to the enemy hero.'),
  C('Comet Rider',       'Star',  3, 4, 2, 'rare',      'rider',   'rush',  'Rush. Arrives before its own shadow.'),
  C('Nebula Sphinx',     'Star',  4, 4, 5, 'epic',      'sphinx',  'spark', 'Spark: deal 2 to the enemy hero.'),
  C('Void Cartographer', 'Star',  5, 5, 6, 'epic',      'jelly',   'drain', 'Drain. Face damage heals you.'),
  C('Astral Leviathan',  'Star',  8, 9, 9, 'legendary', 'serpent', null,    'It swims between constellations.'),
];
export const GEM = { common: '◆', rare: '◆', epic: '◆', legendary: '★' };
export const GEMCOLOR = { common: '#9aa5a1', rare: '#2e7fd9', epic: '#a03fd9', legendary: '#e8a00c' };

// Code-drawn card art: layered SVG gradients, a glowing orb, suit scenery and a creature silhouette.
const SIL = {
  shell:  'M50 78 Q18 74 22 46 Q26 18 52 16 Q80 18 80 48 Q80 76 50 78 M34 66 Q50 30 68 64',
  crab:   'M28 62 Q50 38 74 62 L88 40 M14 40 L28 62 M36 74 L28 88 M64 74 L72 88 M42 52 h.1 M60 52 h.1',
  jelly:  'M26 52 Q28 20 51 18 Q74 20 76 52 Q64 44 51 52 Q38 44 26 52 M36 54 Q32 74 38 88 M51 54 Q51 76 47 90 M66 54 Q70 74 64 88',
  turtle: 'M18 68 Q24 34 52 32 Q82 34 86 68 Q52 80 18 68 M88 56 q12-8 14 2 q-6 8-14 4 M34 44 Q52 36 70 46',
  serpent:'M12 84 Q34 84 36 62 Q38 42 58 44 Q80 46 78 28 Q77 14 90 12 M90 12 l-8 2 M90 12 l-3 8 M20 70 q6-6 12 0',
  imp:    'M38 34 L28 14 L46 26 Q52 20 58 26 L76 14 L66 34 Q74 58 52 66 Q30 58 38 34 M42 46 h.1 M62 46 h.1 M44 58 Q52 64 60 58',
  hound:  'M14 66 Q30 44 54 44 L74 30 L84 40 L72 52 Q84 62 78 78 L66 66 L40 68 L34 84 L24 68 Z M76 38 h.1',
  golem:  'M34 88 L36 52 L24 38 L40 28 L44 14 L62 14 L66 28 L82 38 L70 52 L72 88 L58 88 L53 64 L48 88 Z M46 22 h.1 M60 22 h.1',
  phoenix:'M52 84 Q40 58 52 38 Q64 58 52 84 M52 44 Q24 30 12 8 Q40 12 50 34 M52 44 Q80 30 92 8 Q64 12 54 34 M52 30 q-4-12 4-18 q8 8 2 18',
  sprite: 'M52 40 Q30 14 12 22 Q24 46 48 48 M52 40 Q74 14 92 22 Q80 46 56 48 M52 36 a9 9 0 1 0 .1 0 M52 48 L46 86 L58 86 Z',
  tree:   'M52 90 L48 58 M52 58 Q30 50 24 28 Q44 30 50 46 M52 52 Q74 44 80 22 Q60 24 54 40 M52 46 Q52 24 40 12 M52 46 Q58 22 68 14 M40 90 Q52 82 64 90',
  moth:   'M50 34 Q22 10 10 26 Q18 52 48 50 M54 34 Q82 10 94 26 Q86 52 56 50 M52 30 L48 84 L56 84 Z M48 28 Q40 14 30 12 M56 28 Q64 14 74 12',
  rider:  'M16 78 Q44 70 66 44 L84 18 M66 44 L88 52 L70 62 M30 84 Q52 76 74 84 M84 18 l6-8 M70 34 h.1',
  sphinx: 'M24 84 L30 52 Q28 30 46 24 L44 12 L62 12 L60 24 Q78 30 74 54 L82 84 L62 84 L58 64 L44 64 L40 84 Z M47 34 h.1 M59 34 h.1',
};
export function artSVG(card, uid) {
  const s = SUITS[card.suit];
  const stars = Array.from({ length: 9 }, (_, i) =>
    `<circle cx="${8 + (i * 37) % 88}" cy="${8 + (i * 23) % 40}" r="${1 + i % 2}" fill="#ffffff" opacity="${.35 + (i % 3) * .2}"/>`).join('');
  return `<svg viewBox="0 0 104 96" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
   <defs><linearGradient id="g${uid}" x1="0" y1="0" x2="0" y2="1">
     <stop offset="0" stop-color="${s.a}"/><stop offset="1" stop-color="${s.b}"/></linearGradient>
    <radialGradient id="o${uid}"><stop offset="0" stop-color="#fff8dc"/><stop offset=".55" stop-color="${s.glow}"/><stop offset="1" stop-color="${s.glow}" stop-opacity="0"/></radialGradient></defs>
   <rect width="104" height="96" fill="url(#g${uid})"/>${stars}
   <circle cx="52" cy="46" r="34" fill="url(#o${uid})" opacity=".85"/>
   <path d="M0 84 Q26 74 52 84 T104 84 V96 H0 Z" fill="#00000055"/>
   <path d="${SIL[card.shape]}" fill="#0a1622cc" stroke="${s.glow}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
   <text x="92" y="20" font-size="15" text-anchor="middle">${s.icon}</text></svg>`;
}
