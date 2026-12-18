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
    me:  { life: 30, energy: 1, maxEnergy: 1, deck: buildDeck(), hand: [], board: [] },
    foe: { life: 30, energy: 1, maxEnergy: 1, deck: buildDeck(), hand: [], board: [] },
    log: [] };
  for (let i = 0; i < 5; i++) { S.me.hand.push(S.me.deck.pop()); S.foe.hand.push(S.foe.deck.pop()); }
  log('The court falls silent. <b>Your move, Tidecaller.</b>');
}
function log(html) { S.log.unshift(html); S.log = S.log.slice(0, 10); }
function toast(txt) { const t = $('toast'); t.textContent = txt; t.style.opacity = 1; setTimeout(() => t.style.opacity = 0, 1100); }

// ---------- rendering ----------
function cardHTML(c, cls = '') {
  return `<div class="card ${cls}" data-id="${c.id}" title="${c.name} — ${c.txt}">
    <div class="cost">${c.cost}</div><span class="gem" style="color:${GEMCOLOR[c.rarity]}">${GEM[c.rarity]}</span>
    <div class="art">${artSVG(c, c.id)}</div><h3>${c.name}</h3>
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
    return cardHTML(c, (ok ? 'playable' : 'dim')).replace('class="card', `style="${i === S.cursor && S.phase === 'play' ? 'outline:3px solid #fff;outline-offset:2px' : ''}" class="card`);
  }).join('');
  $('banner').textContent = S.phase === 'play' ? `⚜ TURN ${S.turn} · YOUR MOVE ⚜`
    : S.phase === 'foe' ? '⚜ MORVESSA MOVES ⚜' : '⚜ THE GILDED REEF ⚜';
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
       <p>The Sunken Court is yours, Tidecaller. Final score <b style="color:#ffe9a8">${S.score}</b> · life remaining ${S.me.life} · turns ${S.turn}.</p>
       <button class="big" onclick="location.reload()">↻ Duel Again (R)</button>`
    : `<h1>🌑 DEFEAT</h1><h2>The reef keeps what it catches</h2>
       <p>Morvessa's court endures… this time. Final score <b style="color:#ffe9a8">${S.score}</b> · turns survived ${S.turn}.</p>
       <button class="big" onclick="location.reload()">↻ Try Again (R)</button>`);
}
function playCard(i) {
  if (S.phase !== 'play' || S.busy) return;
  const c = S.me.hand[i]; if (!c) return;
  if (c.cost > S.me.energy) { toast('NOT ENOUGH ENERGY'); return; }
  if (S.me.board.length >= 5) { toast('BOARD FULL'); return; }
  S.me.hand.splice(i, 1); S.me.energy -= c.cost; S.cursor = Math.max(0, Math.min(S.cursor, S.me.hand.length - 1));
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
function titleScreen() {
  S.phase = 'title'; render();
  overlay(`<h1>⚜ GILDED REEF ⚜</h1><h2>Duel of the Sunken Court</h2>
   <p>Queen Morvessa holds the drowned throne at <b>30 life</b> — and so do you.
   Spend growing energy to summon creatures of four suits, clash across the reef table,
   and bring her court down before yours sinks.</p>
   <div class="suits"><span>🌊 Tide</span><span>🔥 Ember</span><span>🌿 Thorn</span><span>✦ Star</span></div>
   <p><b>Rush</b> strikes at once · <b>Guard</b> must be attacked first · <b>Drain</b> heals you · <b>Spark</b> zaps the hero.
   Click a glowing card to play it, click a ready creature then its target. Keys 1–5, ←→ + Enter, E, R.</p>
   <button class="big" id="startBtn">⚔ Begin the Duel</button>`);
  $('startBtn').onclick = () => { overlay(''); S.phase = 'play'; sfx('turn'); render(); };
}
function staged(kind) {
  const byName = n => mk(POOL.find(c => c.name === n));
  S.phase = 'play'; S.turn = 6; S.score = 420;
  S.me.life = 24; S.foe.life = 21; S.me.energy = 4; S.me.maxEnergy = 6;
  S.me.hand = ['Ashwing Phoenix', 'Brineback Guardian', 'Comet Rider', 'Moonpetal Dryad', 'Starlight Moth'].map(byName);
  S.foe.hand = ['x', 'x', 'x', 'x'].map(() => byName('Pearl Squire'));
  S.me.board = ['Coral Lancer', 'Verdant Warden', 'Nebula Sphinx'].map(byName);
  S.foe.board = ['Magma Golem', 'Briar Wolf', 'Tidepool Oracle'].map(byName);
  S.me.board.forEach(c => c.ready = true);
  S.foe.board[0].hpNow = 3; S.me.board[0].hpNow = 1;
  S.log = ['⚔ <b>Nebula Sphinx</b> clashes with <b>Magma Golem</b> (4 ↔ 5).',
    '🦑 Morvessa summons <b>Briar Wolf</b> (4/3).',
    'You summon <b>Nebula Sphinx</b> (4/5).',
    '✦ <b>Nebula Sphinx</b> sparks Morvessa for <b>2</b>.',
    '— <b>Turn 6</b>: energy 6. Your move.'];
  S.selected = S.me.board[2].id; // staged mid-attack: Nebula Sphinx chosen, targets lit
  if (kind === 'win') { S.foe.life = 0; S.me.life = 17; render(); endGame(true); return; }
  if (kind === 'loss') { S.me.life = 0; S.foe.life = 9; render(); endGame(false); return; }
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
