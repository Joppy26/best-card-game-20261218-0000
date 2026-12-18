import { POOL, SUITS, GEM, GEMCOLOR, artSVG } from './cards.js';
import { sfx, toggleMute, isMuted } from './audio.js';

const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
let seed = +(params.get('seed') || 7);
const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
let uid = 0;
const mk = base => ({ ...base, id: ++uid, hpNow: base.hp, ready: false, justPlayed: false });
const buildDeck = () => shuffle([...POOL, ...POOL.filter(c => c.rarity === 'common')].map(mk));

let S;
function newGame() {
  uid = 0;
  S = { turn: 1, phase: 'title', score: 0, selected: null, cursor: 0, targetCursor: 0, busy: false,
    favour: { suit: null, count: 0 }, combo: '',
    me:  { life: 30, energy: 1, maxEnergy: 1, deck: buildDeck(), hand: [], board: [] },
    foe: { life: 30, energy: 1, maxEnergy: 1, deck: buildDeck(), hand: [], board: [] },
    log: [] };
  for (let i = 0; i < 5; i++) { S.me.hand.push(S.me.deck.pop()); S.foe.hand.push(S.foe.deck.pop()); }
  log('The court falls silent. <b>Your move, Tidecaller.</b>');
  log('⚜ <b>Court Favour:</b> chain same-suit cards, at 3/3 your next creature gains +2/+2 and you draw.');
}
function log(html) { S.log.unshift(html); S.log = S.log.slice(0, 10); }
function toast(txt) { const t = $('toast'); t.textContent = txt; t.style.opacity = 1; setTimeout(() => t.style.opacity = 0, 1100); }

// ---------- rendering ----------
function cardHTML(c, cls = '') {
  const chain = cls.includes('handcard') && S.favour.count > 0 && S.favour.count < 3 && c.suit === S.favour.suit;
  const blessedNext = cls.includes('handcard') && S.favour.count >= 3;
  return `<div class="card ${cls}${chain || blessedNext ? ' chain' : ''}" data-id="${c.id}" title="${c.name} — ${c.txt}">
    <div class="cost">${c.cost}</div><span class="gem" style="color:${GEMCOLOR[c.rarity]}">${GEM[c.rarity]}</span>
    ${chain ? `<span class="chainBadge">⚜ chain ${SUITS[c.suit].icon}</span>` : ''}${blessedNext ? '<span class="chainBadge">⚜ +2/+2 next!</span>' : ''}${c.blessed ? '<span class="blessedBadge">⚜ FAVOURED +2/+2</span>' : ''}
    <div class="art" style="background:linear-gradient(${SUITS[c.suit].a},${SUITS[c.suit].b})">${artSVG(c, c.id)}</div><h3>${c.name}</h3>
    <div class="suit">${SUITS[c.suit].icon} ${c.suit} · ${c.rarity}</div><div class="txt">${c.txt}</div>
    <div class="stats"><span class="atk">⚔${c.atk}</span><span class="hp">♥${c.hpNow}</span></div></div>`;
}
function render() {
  $('foeLife').innerHTML = `<i>♥</i> ${S.foe.life}`;
  $('myLife').innerHTML = `<i>♥</i> ${S.me.life}`;
  $('score').textContent = `★ Score ${S.score}`;
  $('deckTxt').textContent = `🂠 Deck ${S.me.deck.length} · Foe ${S.foe.deck.length}`;
  $('energyTxt').textContent = `Energy ${S.me.energy}/${S.me.maxEnergy}`;
  $('pips').innerHTML = Array.from({ length: S.me.maxEnergy }, (_, i) =>
    `<span class="pip ${i < S.me.energy ? 'on' : ''}"></span>`).join('');
  $('foeHand').innerHTML = S.foe.hand.map(() => '<div class="back">⚜</div>').join('');
  const guards = S.foe.board.some(c => c.ability === 'guard');
  $('foeBoard').innerHTML = S.foe.board.length ? S.foe.board.map(c =>
    cardHTML(c, 'small' + (S.selected && (!guards || c.ability === 'guard') ? ' targetable' : ''))).join('')
    : '<div class="slot">— Morvessa\'s court awaits —</div>';
  $('myBoard').innerHTML = S.me.board.length ? S.me.board.map(c =>
    cardHTML(c, 'small' + (c.ready ? ' ready' : ' tired') + (S.selected === c.id ? ' selected' : '') + (c.justPlayed ? ' playin' : ''))).join('')
    : '<div class="slot">— your reef guard stands here —</div>';
  $('hand').innerHTML = S.me.hand.map((c, i) => {
    const ok = S.phase === 'play' && c.cost <= S.me.energy && S.me.board.length < 5;
    return cardHTML(c, 'handcard ' + (ok ? 'playable' : 'dim')).replace('class="card', `style="${i === S.cursor && S.phase === 'play' ? 'outline:3px solid #fff;outline-offset:2px' : ''}" class="card`);
  }).join('');
  $('banner').textContent = S.phase === 'play' ? `⚜ TURN ${S.turn} · YOUR MOVE ⚜`
    : S.phase === 'foe' ? '⚜ MORVESSA MOVES ⚜' : '⚜ THE GILDED REEF ⚜';
  renderFavour();
  $('logLines').innerHTML = S.log.map(l => `<div>${l}</div>`).join('');
  $('endTurn').disabled = S.phase !== 'play' || S.busy;
  document.querySelectorAll('#hand .card').forEach((el, i) => el.onclick = () => playCard(i));
  document.querySelectorAll('#myBoard .card').forEach(el => el.onclick = () => selectAttacker(+el.dataset.id));
  document.querySelectorAll('#foeBoard .card').forEach(el => el.onclick = () => attackTarget(+el.dataset.id));
  document.querySelector('.portrait.foe').onclick = () => attackTarget('face');
  document.querySelector('.portrait.foe').style.cursor = S.selected ? 'crosshair' : 'default';
  document.querySelector('.portrait.foe').style.boxShadow = S.selected && !S.foe.board.some(c => c.ability === 'guard')
    ? '0 0 0 4px #ff5d73,0 0 26px #ff5d73' : '';
}
function floater(id, txt) {
  const el = document.querySelector(`[data-id="${id}"]`); if (!el) return;
  el.classList.add('shake');
  const d = document.createElement('div'); d.className = 'dmg'; d.textContent = txt; el.appendChild(d);
}
function overlay(html) { $('overlay').innerHTML = html ? `<div class="overlay"><div class="panel">${html}</div></div>` : ''; }

// ---------- Court Favour: the signature mechanic ----------
// Playing same-suit cards in sequence builds Favour (0-3). A different suit
// restarts the chain at 1. At 3/3 the meter is FULL: the next creature you
// play gains +2/+2, you draw a card, and the chain restarts from that card.
function renderFavour() {
  const f = S.favour, icon = f.suit ? SUITS[f.suit].icon : '⚜';
  const pips = [0, 1, 2].map(i => i < f.count ? icon : '○').join('');
  const note = f.count >= 3 ? 'FULL! Next creature +2/+2 & draw'
    : f.count > 0 ? `chain ${icon} ${f.suit} — play ${f.suit} to build`
    : 'chain same-suit cards to build';
  const el = $('favour');
  el.className = f.count >= 3 ? 'full' : '';
  el.innerHTML = `⚜ COURT FAVOUR <span class="pips2">${pips}</span> ${f.count}/3 · ${note}`;
  const combo = $('combo');
  combo.textContent = S.combo; combo.classList.toggle('hidden', !S.combo);
}
function courtFavourOnPlay(card) {
  const f = S.favour;
  if (f.count >= 3) { // meter full: this creature is favoured by the court
    card.atk += 2; card.hp += 2; card.hpNow += 2; card.blessed = true;
    S.favour = { suit: card.suit, count: 1 };
    S.combo = `⚜ COURT FAVOUR! ${card.name} +2/+2 ⚜`;
    log(`⚜ <b>Court Favour!</b> <b>${card.name}</b> gains <b>+2/+2</b> and you draw a card.`);
    draw('You', S.me); sfx('win');
    setTimeout(() => { if (S.combo.includes(card.name)) { S.combo = ''; renderFavour(); } }, 2400);
    return true;
  }
  if (f.suit === card.suit) f.count++;
  else S.favour = { suit: card.suit, count: 1 };
  if (S.favour.count >= 3) {
    S.combo = '⚜ COURT FAVOUR FULL! Next creature +2/+2 & draw ⚜';
    log(`⚜ <b>Court Favour full!</b> Your next creature gains <b>+2/+2</b> and you draw.`);
    sfx('turn');
  } else if (S.favour.count === 2) {
    log(`⚜ Court Favour <b>2/3</b> — one more ${card.suit} card fills the meter.`);
  }
  return false;
}

// ---------- rules ----------
function draw(who, side) {
  if (!side.deck.length) { side.life -= 2; log(`${who} has no cards left — the tide takes <b>2 life</b>.`); return; }
  if (side.hand.length < 8) side.hand.push(side.deck.pop());
}
function summon(side, card, foeSide, foeName) {
  side.board.push(card); card.ready = card.ability === 'rush'; card.justPlayed = true;
  if (card.ability === 'spark') { foeSide.life -= 2; log(`✦ <b>${card.name}</b> sparks ${foeName} for <b>2</b>.`); }
}
function cleanup() {
  for (const side of [S.me, S.foe]) {
    const dead = side.board.filter(c => c.hpNow <= 0);
    dead.forEach(c => { log(`💀 <b>${c.name}</b> sinks beneath the reef.`); if (side === S.foe) S.score += 25 + c.cost * 5; });
    side.board = side.board.filter(c => c.hpNow > 0);
  }
}
function checkEnd() {
  if (S.foe.life <= 0 && S.me.life > 0) return endGame(true);
  if (S.me.life <= 0) return endGame(false);
  return false;
}
function endGame(won) {
  S.phase = won ? 'win' : 'loss'; S.selected = null;
  if (won) S.score += 300 + S.me.life * 10;
  sfx(won ? 'win' : 'loss'); render();
  overlay(won
    ? `<h1>👑 VICTORY</h1><h2>Queen Morvessa bows beneath the gilded tide</h2>
       <p>The Sunken Court is yours, Tidecaller. Final score <b style="color:#8a3405">${S.score}</b> · life remaining ${S.me.life} · turns ${S.turn}.</p>
       <button class="big" onclick="location.reload()">↻ Duel Again (R)</button>`
    : `<h1>🌑 DEFEAT</h1><h2>The reef keeps what it catches</h2>
       <p>Morvessa's court endures… this time. Final score <b style="color:#8a3405">${S.score}</b> · turns survived ${S.turn}.</p>
       <button class="big" onclick="location.reload()">↻ Try Again (R)</button>`);
}
function playCard(i) {
  if (S.phase !== 'play' || S.busy) return;
  const c = S.me.hand[i]; if (!c) return;
  if (c.cost > S.me.energy) { toast('NOT ENOUGH ENERGY'); return; }
  if (S.me.board.length >= 5) { toast('BOARD FULL'); return; }
  S.me.hand.splice(i, 1); S.me.energy -= c.cost; S.cursor = Math.max(0, Math.min(S.cursor, S.me.hand.length - 1));
  courtFavourOnPlay(c);
  summon(S.me, c, S.foe, 'Morvessa'); S.score += c.cost * 2;
  log(`You summon <b>${c.name}</b> (${c.atk}/${c.hpNow})${c.ability === 'rush' ? ' — it strikes at once!' : ''}.`);
  sfx('play'); render(); checkEnd();
}
function selectAttacker(id) {
  if (S.phase !== 'play' || S.busy) return;
  const c = S.me.board.find(x => x.id === id);
  if (!c || !c.ready) { if (c) toast('NOT READY YET'); return; }
  S.selected = S.selected === id ? null : id; sfx('select'); render();
}
function strike(att, attSide, target, defSide, defName) {
  att.ready = false;
  if (target === 'face') {
    defSide.life -= att.atk;
    if (attSide === S.me) S.score += att.atk * 10;
    if (att.ability === 'drain') { attSide.life = Math.min(30, attSide.life + att.atk); log(`🌿 <b>${att.name}</b> drains ${att.atk} life back.`); }
    log(`⚔ <b>${att.name}</b> hits ${defName} for <b>${att.atk}</b>.`);
  } else {
    target.hpNow -= att.atk; att.hpNow -= target.atk;
    log(`⚔ <b>${att.name}</b> clashes with <b>${target.name}</b> (${att.atk} ↔ ${target.atk}).`);
  }
  sfx('hit');
}
function attackTarget(targetId) {
  if (S.phase !== 'play' || S.busy || !S.selected) return;
  const att = S.me.board.find(x => x.id === S.selected); if (!att) return;
  const guards = S.foe.board.filter(c => c.ability === 'guard');
  let target = 'face';
  if (targetId !== 'face') target = S.foe.board.find(c => c.id === targetId);
  if (guards.length && (target === 'face' || target.ability !== 'guard')) { toast('A GUARD BLOCKS YOU'); return; }
  S.selected = null;
  strike(att, S.me, target, S.foe, 'Queen Morvessa');
  render(); if (target !== 'face') floater(target.id, '-' + att.atk); floater(att.id, target === 'face' ? '' : '-' + (target.atk || ''));
  setTimeout(() => { cleanup(); render(); checkEnd(); }, 420);
}
const wait = ms => new Promise(r => setTimeout(r, ms));
async function foeTurn() {
  S.phase = 'foe'; S.busy = true; S.selected = null; render(); await wait(650);
  S.foe.maxEnergy = Math.min(10, S.foe.maxEnergy + 1); S.foe.energy = S.foe.maxEnergy;
  S.foe.board.forEach(c => { c.ready = true; c.justPlayed = false; });
  draw('Morvessa', S.foe);
  // Play the most expensive affordable creatures first.
  for (;;) {
    const afford = S.foe.hand.filter(c => c.cost <= S.foe.energy).sort((a, b) => b.cost - a.cost)[0];
    if (!afford || S.foe.board.length >= 5) break;
    S.foe.hand.splice(S.foe.hand.indexOf(afford), 1); S.foe.energy -= afford.cost;
    summon(S.foe, afford, S.me, 'you'); log(`🦑 Morvessa summons <b>${afford.name}</b> (${afford.atk}/${afford.hpNow}).`);
    sfx('play'); render(); if (checkEnd()) return; await wait(620);
  }
  // Attack: guards first, then favourable trades, otherwise go face.
  for (const att of [...S.foe.board]) {
    if (!att.ready || att.hpNow <= 0 || S.phase !== 'foe') continue;
    const guards = S.me.board.filter(c => c.ability === 'guard');
    let target = 'face';
    if (guards.length) target = guards.sort((a, b) => a.hpNow - b.hpNow)[0];
    else {
      const kill = S.me.board.filter(c => c.hpNow <= att.atk && c.atk < att.hpNow)
        .sort((a, b) => b.atk - a.atk)[0];
      const big = S.me.board.filter(c => c.atk >= 5 && c.hpNow <= att.atk)[0];
      if (big) target = big; else if (kill && rnd() < .75) target = kill;
    }
    strike(att, S.foe, target, S.me, 'you'); render();
    if (target !== 'face') floater(target.id, '-' + att.atk);
    await wait(560); cleanup(); render();
    if (checkEnd()) return;
  }
  S.turn++; S.me.maxEnergy = Math.min(10, S.me.maxEnergy + 1); S.me.energy = S.me.maxEnergy;
  S.me.board.forEach(c => { c.ready = true; c.justPlayed = false; });
  draw('You', S.me); S.phase = 'play'; S.busy = false; S.cursor = 0;
  log(`— <b>Turn ${S.turn}</b>: energy ${S.me.maxEnergy}. Your move.`);
  sfx('turn'); toast('YOUR TURN'); render();
}
function endTurn() { if (S.phase === 'play' && !S.busy) { sfx('turn'); foeTurn(); } }

// ---------- screens & staged screenshot states ----------
function queenArt() {
  return `<svg viewBox="0 0 520 150" width="520" height="150" style="max-width:100%">
   <defs><linearGradient id="qsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b8f4ff"/><stop offset="1" stop-color="#2a9db8"/></linearGradient></defs>
   <rect width="520" height="150" rx="18" fill="url(#qsky)"/>
   <circle cx="462" cy="30" r="20" fill="#fff3b0"/><circle cx="462" cy="30" r="30" fill="#fff3b0" opacity=".35"/>
   <path d="M0 122 Q65 106 130 122 T260 122 T390 122 T520 122 V150 H0Z" fill="#0e6e8c"/>
   <path d="M0 136 Q65 124 130 136 T260 136 T390 136 T520 136 V150 H0Z" fill="#0b4a63"/>
   <g stroke-linecap="round"><path d="M52 128 Q46 96 60 82 M60 104 Q44 100 38 86 M58 112 Q74 106 78 92" fill="none" stroke="#ff7fa5" stroke-width="7"/>
   <path d="M452 130 Q446 100 460 86 M458 108 Q444 102 440 90 M460 116 Q476 110 480 96" fill="none" stroke="#ff9d5c" stroke-width="7"/>
   <path d="M112 132 Q108 112 118 102 M408 132 Q412 112 402 102" fill="none" stroke="#57b84e" stroke-width="6"/></g>
   <circle cx="96" cy="58" r="7" fill="none" stroke="#ffffff" opacity=".8"/><circle cx="424" cy="70" r="5" fill="none" stroke="#ffffff" opacity=".8"/><circle cx="140" cy="34" r="4" fill="none" stroke="#ffffff" opacity=".7"/>
   <path d="M196 150 Q210 96 260 92 Q310 96 324 150Z" fill="#8f2d5c" stroke="#5c1a3a" stroke-width="3"/>
   <path d="M232 150 Q244 112 260 108 Q276 112 288 150Z" fill="#ffd28a"/>
   <circle cx="260" cy="62" r="34" fill="#ffd9c2" stroke="#8a5a3a" stroke-width="3"/>
   <path d="M226 62 Q220 20 260 16 Q300 20 294 62 Q306 96 292 108 Q300 66 288 44 Q260 30 232 44 Q220 66 228 108 Q214 96 226 62Z" fill="#3a6ea8"/>
   <path d="M232 34 L240 10 L254 28 L260 6 L266 28 L280 10 L288 34 Q260 24 232 34Z" fill="#ffd28a" stroke="#c9a227" stroke-width="3" stroke-linejoin="round"/>
   <circle cx="260" cy="22" r="5" fill="#ff5d73"/><circle cx="240" cy="26" r="3.5" fill="#2fb7d8"/><circle cx="280" cy="26" r="3.5" fill="#57b84e"/>
   <circle cx="248" cy="62" r="4.6" fill="#26303a"/><circle cx="272" cy="62" r="4.6" fill="#26303a"/>
   <circle cx="249.6" cy="60.4" r="1.5" fill="#fff"/><circle cx="273.6" cy="60.4" r="1.5" fill="#fff"/>
   <circle cx="238" cy="72" r="5" fill="#ff9ecb" opacity=".8"/><circle cx="282" cy="72" r="5" fill="#ff9ecb" opacity=".8"/>
   <path d="M252 76 Q260 83 268 76" fill="none" stroke="#8f2d5c" stroke-width="3" stroke-linecap="round"/>
   <text x="168" y="66" font-size="30">🌊</text><text x="326" y="66" font-size="30">🔥</text>
   <text x="176" y="112" font-size="24">🌿</text><text x="330" y="112" font-size="26" fill="#ffe066">✦</text></svg>`;
}
function titleScreen() {
  S.phase = 'title'; render();
  overlay(`${queenArt()}<h1>⚜ GILDED REEF ⚜</h1><h2>Duel of the Sunken Court — chain suits, win Court Favour</h2>
   <p>Queen Morvessa holds the drowned throne at <b>30 life</b> — and so do you.
   Summon creatures of four suits, and chain same-suit cards to build <b>Court Favour</b>:
   at <b>3/3</b> your next creature gains <b>+2/+2</b> and you draw a card.</p>
   <div class="suits"><span>🌊 Tide</span><span>🔥 Ember</span><span>🌿 Thorn</span><span>✦ Star</span></div>
   <p><b>Rush</b> strikes at once · <b>Guard</b> must be attacked first · <b>Drain</b> heals you · <b>Spark</b> zaps the hero.
   Click a glowing card to play it. Keys 1–5, ←→ + Enter, E, R.</p>
   <button class="big" id="startBtn">⚔ Begin the Duel</button>`);
  $('startBtn').onclick = () => { overlay(''); S.phase = 'play'; sfx('turn'); render(); };
}
function staged(kind) {
  const byName = n => mk(POOL.find(c => c.name === n));
  S.phase = 'play'; S.turn = 6; S.score = 420;
  S.me.life = 24; S.foe.life = 21; S.me.energy = 6; S.me.maxEnergy = 6;
  S.favour = { suit: 'Tide', count: 3 };
  S.combo = '⚜ COURT FAVOUR FULL! Next creature +2/+2 & draw ⚜';
  S.me.hand = ['Leviathan Herald', 'Brineback Guardian', 'Ashwing Phoenix', 'Comet Rider', 'Moonpetal Dryad'].map(byName);
  S.foe.hand = ['x', 'x', 'x', 'x'].map(() => byName('Pearl Squire'));
  S.me.board = ['Coral Lancer', 'Verdant Warden', 'Nebula Sphinx', 'Ember Imp'].map(byName);
  S.foe.board = ['Magma Golem', 'Briar Wolf', 'Tidepool Oracle', 'Cinder Hound'].map(byName);
  S.me.board.forEach(c => c.ready = true);
  S.me.board[0].blessed = true; S.me.board[0].atk += 2; S.me.board[0].hpNow += 2;
  S.foe.board[0].hpNow = 3;
  S.log = ['⚜ <b>Court Favour full!</b> Your next creature gains <b>+2/+2</b> and you draw.',
    '⚜ Court Favour <b>2/3</b> — one more Tide card fills the meter.',
    '⚜ Chain built: 🌊 Tide → 🌊 Tide → 🌊 Tide.',
    '⚔ <b>Nebula Sphinx</b> clashes with <b>Magma Golem</b> (4 ↔ 5).',
    '🦑 Morvessa summons <b>Briar Wolf</b> (4/3).',
    '— <b>Turn 6</b>: energy 6. Your move.'];
  S.selected = S.me.board[2].id; // staged mid-attack: Nebula Sphinx chosen, targets lit
  if (kind === 'win') { S.combo = ''; S.foe.life = 0; S.me.life = 17; render(); endGame(true); return; }
  if (kind === 'loss') { S.combo = ''; S.me.life = 0; S.foe.life = 9; render(); endGame(false); return; }
  render();
}

// ---------- boot & input ----------
(function bubbles() {
  let h = '';
  for (let i = 0; i < 46; i++) h += `<circle cx="${(i * 173) % 1280}" cy="${(i * 211) % 720}" r="${2 + i % 5}" fill="none" stroke="#9fd8e8" opacity="${.12 + (i % 4) * .07}"/>`;
  $('bubbles').innerHTML = h;
})();
newGame();
const shot = params.get('shot');
if (shot === 'title') titleScreen();
else if (shot === 'table' || shot === 'win' || shot === 'loss') staged(shot);
else titleScreen();
$('endTurn').onclick = endTurn;
$('restart').onclick = () => location.reload();
$('mute').onclick = e => { e.target.textContent = toggleMute() ? '🔇 Muted' : '🔊 Sound'; };
document.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (k === 'r') location.reload();
  if (S.phase === 'title' && (k === 'enter' || k === ' ')) { $('startBtn')?.click(); return; }
  if (S.phase !== 'play' || S.busy) return;
  if (k >= '1' && k <= '5') playCard(+k - 1);
  else if (k === 'e') endTurn();
  else if (k === 'arrowright' || k === 'arrowleft') {
    const d = k === 'arrowright' ? 1 : -1;
    if (S.selected) { const n = S.foe.board.length + 1; S.targetCursor = (S.targetCursor + d + n) % n; toast(S.targetCursor === 0 ? 'TARGET: MORVESSA' : 'TARGET: ' + S.foe.board[S.targetCursor - 1].name.toUpperCase()); }
    else { S.cursor = (S.cursor + d + S.me.hand.length) % Math.max(1, S.me.hand.length); render(); }
  } else if (k === 'enter') {
    if (S.selected) attackTarget(S.targetCursor === 0 ? 'face' : S.foe.board[S.targetCursor - 1]?.id);
    else playCard(S.cursor);
  } else if (k === 'tab') { e.preventDefault(); const r = S.me.board.filter(c => c.ready); if (r.length) selectAttacker(r[(r.findIndex(c => c.id === S.selected) + 1) % r.length].id); }
});
