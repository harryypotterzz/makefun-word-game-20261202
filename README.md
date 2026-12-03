# Word Relay — The Last-Letter Chain Game

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/harryypotterzz/makefun-word-game-20261202/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/harryypotterzz/makefun-word-game-20261202/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

An original browser word game: **Word Relay**. No install, no network — serve `game/` with any static server and open `game/index.html`.

## The twist

Every word you play must start with the **last letter** of the previous word — but each round also deals a **spark letter** (+15 points if your word holds it) and a **curse letter** (−10 if your word holds it). The two letters change every round, so the same chain is never the same puzzle twice: you are always hunting for a word that starts with one letter, grabs the spark, and dodges the curse. Valid words in a row build a combo (+5 per step); a real word with the wrong first letter costs one of your 3 hearts. You have 90 seconds.

## How to play

1. The chain starts with a random word, e.g. `GARDEN`.
2. Type a word starting with the last letter (`N` → `NEST`), press **Enter** or click **LINK IT**.
3. Words must be real (checked against the built-in wordbook of common English words), at least 4 letters, and not already in your chain.
4. Score 150+ for Bronze, 300+ for Silver, 500+ for Gold.

## Files

- `game/index.html` — the page: start screen (rules on show), play screen, end screen.
- `game/styles.css` — the warm paper-and-ink look.
- `game/src/words.js` — the wordbook: common English words plus the opening words.
- `game/src/engine.js` — the rules: chain validation, spark/curse scoring, hearts, combo, clock.
- `game/src/app.js` — screens, input, timer and feedback wiring.
- `main.ts` — copies `game/` + `screenshots/` to `/output` and writes `dossier.json` via `vendor/makefun-game.ts`.

## Run it

```sh
# serve the game (any static server works)
python3 -m http.server 8080 --directory game
# then open http://localhost:8080

# build the hand-in dossier
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see [LICENSE](LICENSE).
