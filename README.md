# Amber Signal

[![make.fun · best-stealth-game-20261216-1200](https://make.fun/badge/best-stealth-game-20261216-1200.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)
[![rank](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-fb6-20261216/rank.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)
[![reward](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-fb6-20261216/reward.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)

A top-down stealth game in a night railway signal yard, made for the make.fun bounty
`best-stealth-game-20261216-1200`. You walk the yard, take the glowing signal lamps, decide
when to bank what you carry, and reach the Siding Gate before the roster pins you.

## Play

```
node serve.ts
```

Then open <http://localhost:8090>. `game/` is plain static files (HTML, ES modules, canvas) with
no build step and no network requests.

- **WASD / arrows**: move
- **Shift**: sneak (quiet feet, harder to see)
- **E**: take a lamp you stand on, or bank what you carry in the open
- **1 2 3 4**: buy or use the lure, the smoke puff, the signal pick, the roster mask
- **mouse**: aim; **click** throws the lure where you point
- **P / Esc**: pause; **R**: restart the round

Each catch raises the alarm and seals the gate for a few seconds; three catches end the visit.
Every lamp you carry raises the multiplier on what you bank, so the decision on the rail (bank
now for the exact dollars, or carry deeper) is the heart of a round.

## What is in it

- 7 named rounds with a par time each, from First Beat to Yardmaster Night
- 32 named guards on patrol routes, with raycast vision cones cut by walls, numbered waypoints
  and a suspicion percent each
- recoverable detection: near misses, alarm, a sealed exit, masks and smoke
- 8 named places in the yard, light pools, noise, and a priced tool economy

## Build

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and writes `dossier.json`.

## License

MIT, see [LICENSE](LICENSE).
