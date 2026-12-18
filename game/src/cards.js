// Card pool for Gilded Reef. Every creature, suit and ability is original to this game.
// ability: rush = may attack the turn it is played; guard = enemies must attack it first;
// drain = healing its controller for face damage dealt; spark = 2 damage to the enemy hero on play.
export const SUITS = {
  Tide:  { icon: '🌊', a: '#7fe3f2', b: '#1b8fc4', glow: '#b8f4ff', body: '#2fb7d8', dark: '#0b5d80' },
  Ember: { icon: '🔥', a: '#ffd28a', b: '#f2762e', glow: '#ffe9b0', body: '#f2762e', dark: '#8a3405' },
  Thorn: { icon: '🌿', a: '#c8f7a8', b: '#4db85c', glow: '#eaffd0', body: '#57b84e', dark: '#1d5c28' },
  Star:  { icon: '✦',  a: '#e3c8ff', b: '#8a4fd0', glow: '#f4e4ff', body: '#9a5fe0', dark: '#4a2480' },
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

// Code-drawn card art: bright suit-coloured scenes and faced creatures (eyes, cheeks,
// mouths, ears/wings/horns per shape) so every card reads at thumbnail size.
const EXTRAS = {
  shell:  (s,d)=>`<path d="M28 62 Q26 30 52 26 Q80 30 78 62 Q64 50 52 62 Q40 50 28 62Z" fill="#fff3d6" stroke="${d}" stroke-width="3"/><path d="M52 30 Q44 44 52 58 M38 36 Q36 48 42 58 M66 36 Q68 48 62 58" fill="none" stroke="${s}" stroke-width="3" stroke-linecap="round"/>`,
  crab:   (s,d)=>`<circle cx="18" cy="42" r="13" fill="${s}" stroke="${d}" stroke-width="3"/><circle cx="86" cy="42" r="13" fill="${s}" stroke="${d}" stroke-width="3"/><path d="M14 38 Q18 32 23 38 M81 38 Q86 32 90 38" fill="none" stroke="${d}" stroke-width="3" stroke-linecap="round"/><path d="M30 78 l-10 8 M74 78 l10 8" stroke="${d}" stroke-width="4" stroke-linecap="round"/>`,
  jelly:  (s,d)=>`<path d="M34 74 Q30 86 36 94 M52 76 Q52 88 48 95 M70 74 Q74 86 68 94" fill="none" stroke="${s}" stroke-width="5" stroke-linecap="round"/>`,
  turtle: (s,d)=>`<path d="M24 66 Q28 38 52 36 Q78 38 82 66 Q52 76 24 66Z" fill="#7ed491" stroke="${d}" stroke-width="3"/><path d="M38 48 h28 M52 40 v24 M34 58 h36" stroke="${d}" stroke-width="2.5" opacity=".55"/>`,
  serpent:(s,d)=>`<path d="M16 88 Q36 88 38 70 Q40 54 58 56" fill="none" stroke="${s}" stroke-width="11" stroke-linecap="round"/><path d="M70 30 l14-8-2 14z" fill="${s}" stroke="${d}" stroke-width="2.5"/><path d="M34 66 l-8-10 M44 58 l-4-12" stroke="${d}" stroke-width="3.5" stroke-linecap="round"/>`,
  imp:    (s,d)=>`<path d="M36 34 L24 12 L48 26Z" fill="#ffd28a" stroke="${d}" stroke-width="3" stroke-linejoin="round"/><path d="M68 34 L80 12 L56 26Z" fill="#ffd28a" stroke="${d}" stroke-width="3" stroke-linejoin="round"/><path d="M78 72 Q92 66 88 54" fill="none" stroke="${d}" stroke-width="3.5" stroke-linecap="round"/><path d="M88 54 l6-6-1 9z" fill="${s}"/>`,
  hound:  (s,d)=>`<path d="M32 34 Q22 18 30 10 Q42 16 42 32Z" fill="${d}"/><path d="M72 34 Q82 18 74 10 Q62 16 62 32Z" fill="${d}"/><ellipse cx="52" cy="66" rx="11" ry="8" fill="#fff3d6"/><circle cx="52" cy="62" r="3.4" fill="#26303a"/>`,
  golem:  (s,d)=>`<path d="M30 44 L16 30 L34 24Z" fill="${s}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/><path d="M74 44 L88 30 L70 24Z" fill="${s}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/><path d="M40 24 l6-12 6 10 6-12 6 14" fill="none" stroke="#ffd28a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`,
  phoenix:(s,d)=>`<path d="M34 52 Q8 44 6 18 Q28 22 38 40Z" fill="#ffb37f" stroke="${d}" stroke-width="3" stroke-linejoin="round"/><path d="M70 52 Q96 44 98 18 Q76 22 66 40Z" fill="#ffb37f" stroke="${d}" stroke-width="3" stroke-linejoin="round"/><path d="M44 26 Q46 12 56 8 Q54 20 60 26" fill="none" stroke="#ffd28a" stroke-width="4.5" stroke-linecap="round"/><path d="M46 62 L58 62 L52 70Z" fill="#ffd28a" stroke="${d}" stroke-width="2"/>`,
  sprite: (s,d)=>`<path d="M36 46 Q10 40 8 16 Q30 18 40 36Z" fill="#dff7ff" opacity=".9" stroke="${d}" stroke-width="2.5" stroke-linejoin="round"/><path d="M68 46 Q94 40 96 16 Q74 18 64 36Z" fill="#dff7ff" opacity=".9" stroke="${d}" stroke-width="2.5" stroke-linejoin="round"/><path d="M40 28 Q52 16 64 28 Q52 22 40 28Z" fill="#ff9ecb" stroke="${d}" stroke-width="2.5"/>`,
  tree:   (s,d)=>`<circle cx="30" cy="30" r="17" fill="#7ed491" stroke="${d}" stroke-width="3"/><circle cx="74" cy="30" r="17" fill="#7ed491" stroke="${d}" stroke-width="3"/><circle cx="52" cy="18" r="18" fill="#9be89b" stroke="${d}" stroke-width="3"/><circle cx="38" cy="24" r="3" fill="#ff8fb0"/><circle cx="66" cy="20" r="3" fill="#ff8fb0"/><circle cx="54" cy="32" r="3" fill="#ffd28a"/>`,
  moth:   (s,d)=>`<path d="M38 48 Q8 52 8 24 Q30 16 42 34Z" fill="#e3c8ff" stroke="${d}" stroke-width="3" stroke-linejoin="round"/><path d="M66 48 Q96 52 96 24 Q74 16 62 34Z" fill="#e3c8ff" stroke="${d}" stroke-width="3" stroke-linejoin="round"/><path d="M44 30 Q36 14 26 12 M60 30 Q68 14 78 12" fill="none" stroke="${d}" stroke-width="3" stroke-linecap="round"/><circle cx="26" cy="12" r="3.5" fill="#ffd28a"/><circle cx="78" cy="12" r="3.5" fill="#ffd28a"/>`,
  rider:  (s,d)=>`<path d="M30 78 Q52 66 78 80" fill="none" stroke="#ffd28a" stroke-width="5" stroke-linecap="round"/><path d="M72 34 L92 14" stroke="${d}" stroke-width="4" stroke-linecap="round"/><path d="M92 14 l-12 1 7 9z" fill="#ffd28a" stroke="${d}" stroke-width="2"/><path d="M38 30 Q52 14 68 28 L62 38 Q52 30 42 38Z" fill="#ffd28a" stroke="${d}" stroke-width="2.5"/>`,
  sphinx: (s,d)=>`<path d="M30 40 Q16 26 22 10 L40 24Z" fill="${s}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/><path d="M74 40 Q88 26 82 10 L64 24Z" fill="${s}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/><path d="M38 26 h28 l-4 12 h-20z" fill="#ffd28a" stroke="${d}" stroke-width="2.5"/>`,
};
export function artSVG(card, uid) {
  const s = SUITS[card.suit];
  const sparkles = Array.from({ length: 7 }, (_, i) =>
    `<path d="M${10 + (i * 29) % 86} ${8 + (i * 17) % 34} l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#ffffff" opacity=".75"/>`).join('');
  const face = `<ellipse cx="52" cy="70" rx="17" ry="13" fill="#fff6df" opacity=".92"/>
   <circle cx="42" cy="50" r="6.5" fill="#ffffff"/><circle cx="62" cy="50" r="6.5" fill="#ffffff"/>
   <circle cx="43" cy="51" r="3.4" fill="#26303a"/><circle cx="63" cy="51" r="3.4" fill="#26303a"/>
   <circle cx="44.4" cy="49.4" r="1.2" fill="#ffffff"/><circle cx="64.4" cy="49.4" r="1.2" fill="#ffffff"/>
   <circle cx="33" cy="60" r="4.4" fill="#ff9ecb" opacity=".75"/><circle cx="71" cy="60" r="4.4" fill="#ff9ecb" opacity=".75"/>
   <path d="M46 61 Q52 67 58 61" fill="none" stroke="#26303a" stroke-width="2.8" stroke-linecap="round"/>`;
  return `<svg viewBox="0 0 104 96" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
   <defs><linearGradient id="g${uid}" x1="0" y1="0" x2="0" y2="1">
     <stop offset="0" stop-color="${s.a}"/><stop offset="1" stop-color="${s.b}"/></linearGradient></defs>
   <rect width="104" height="96" fill="url(#g${uid})"/>
   <circle cx="86" cy="16" r="10" fill="#fff3b0"/><circle cx="86" cy="16" r="15" fill="#fff3b0" opacity=".35"/>
   ${sparkles}
   <path d="M0 80 Q26 68 52 80 T104 80 V96 H0 Z" fill="${s.dark}" opacity=".38"/>
   <path d="M0 88 Q26 78 52 88 T104 88 V96 H0 Z" fill="${s.dark}" opacity=".45"/>
   ${(EXTRAS[card.shape] || (() => ''))(s.body, s.dark)}
   <ellipse cx="52" cy="56" rx="25" ry="27" fill="${s.body}" stroke="${s.dark}" stroke-width="3.5"/>
   ${face}
   <text x="13" y="21" font-size="16" text-anchor="middle">${s.icon}</text></svg>`;
}
