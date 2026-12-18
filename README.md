# Gilded Reef — Duel of the Sunken Court

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Joppy26/best-card-game-20261218-0000/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Joppy26/best-card-game-20261218-0000/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

Beneath a drowned palace of pearl and gold, Queen Morvessa holds court over the Gilded Reef — and you, a lone Tidecaller, have come to take her throne one card at a time. **Gilded Reef** is a complete, original card battler played on an ornate reef table: summon creatures of four suits (🌊 Tide, 🔥 Ember, 🌿 Thorn, ✦ Star) from a 20-card pool of pearl squires, magma golems, moonpetal dryads and astral leviathans, each with bright code-drawn SVG art (faced creatures in suit-coloured scenes), rarity gems, attack/health and a living ability. Its signature mechanic is **Court Favour**: playing same-suit cards in sequence builds a visible Favour meter (0–3) in the HUD, and at 3/3 your next creature gains **+2/+2** and you draw a card, so deck-building and play order become a suit-chaining puzzle no plain battler has. Energy grows every turn, Guards hold the line, Rush creatures strike the moment they surface, Drain heals you as you wound the Queen, and Spark zaps her from across the table — while Morvessa's AI summons, trades and goes for your face with real heuristics. A court chronicle narrates every clash, WebAudio synths every summon and blow, and the duel ends only when a 30-life throne finally sinks.

## How to play

- You and Queen Morvessa start at **30 life** with a hand of 5. Energy refills and grows by 1 each turn (max 10); draw a card every turn.
- **Court Favour:** chain same-suit cards in sequence to fill the ⚜ meter in the middle of the table (a different suit restarts the chain at 1). At **3/3 FULL**, the next creature you play gains **+2/+2**, you draw a card, and the chain restarts from that card. Hand cards that continue your chain are ringed in orange.
- **Click a glowing card** in your hand to summon it (board holds 5). Creatures normally wait a turn before attacking — **Rush** creatures attack immediately.
- **Click your ready (gold-glowing) creature**, then click an enemy creature or Morvessa's portrait to attack. **Guard** creatures must be attacked first. Creatures deal damage to each other simultaneously.
- Keyboard: **1–5** play a card, **←/→ + Enter** choose and confirm, **Tab** cycle attackers, **E** end turn, **R** restart. Sound toggle in the top corner.
- Reduce Morvessa to 0 life to win; if you hit 0, the reef keeps you. Score rewards damage, kills, summons and a victory bonus.

## Run it

No dependencies, no network — plain HTML/CSS/JS with WebAudio sound.

```sh
node serve.ts          # then open http://localhost:8080
# or: python3 -m http.server -d game 8080
MAKEFUN_OUTPUT_DIR=/tmp/card-out node main.ts   # build the make.fun dossier
```

Screenshot states are built in: `?shot=title`, `?shot=table`, `?shot=win`, `?shot=loss` (with `&seed=1`).

Built for the make.fun competition: https://make.fun/bounty/best-card-game-20261218-0000
