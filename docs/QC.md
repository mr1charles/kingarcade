# QC report

Tested on the live site https://mr1charles.github.io/kingarcade/ on 2026-12-22 with `tests/qc.py`: headless Chrome on Linux, phone size 390 by 844 with touch events, desktop size 1366 by 768 with key presses.

| Page | Result | Checks passed | Best bot score | Failed checks |
|---|---|---|---|---|
| Homepage | PASS | 15 of 15 |  |  |
| Moon Merge | PASS | 21 of 21 | 1270 |  |
| Tuk Tuk Dash | PASS | 21 of 21 | 384 |  |
| Don't Move | PASS | 21 of 21 | 130 |  |
| Circle Snob | PASS | 21 of 21 | 194 |  |
| Pawn Storm | PASS | 21 of 21 | 160 |  |
| Spot Kick | PASS | 21 of 21 | 6 |  |
| Loophole | PASS | 21 of 21 | 10 |  |
| Grime Time | PASS | 21 of 21 | 183 |  |
| Pancake Panic | PASS | 21 of 21 | 118 |  |
| Window Watch | PASS | 21 of 21 | 172 |  |
| Soup Flies | PASS | 21 of 21 | 110 |  |
| Rooftop Goose | PASS | 21 of 21 | 200 |  |
| Ring Thief | PASS | 21 of 21 | 32 |  |
| Moonwalk Mole | PASS | 21 of 21 | 123 |  |
| Glow Worms | PASS | 21 of 21 | 31 |  |
| Lemon Empire | PASS | 21 of 21 | 5864 |  |

## What each game test does

Touch start, fits the screen, page does not scroll when swiping on the game, touch reaches the game, pause, resume, mute, restart, a bot scores points, game over, results screen with share and next game, best score saved, play again, best score still there after a reload, Space starts, R restarts, Esc pauses, no console or network errors.

## What the homepage test does

All cards, no broken pictures, search, empty search, every category, sorting, favorites, how-to-play box, recent games, high scores, random game, phone width, social tags, every page and picture loads, custom 404.

## Not tested

- Real phones. iPhone Safari and Android Chrome were not tried by hand. The games need a browser from about 2022 or newer.
- How the sound feels to a listener.
- Difficulty with real players. Bots showed that every game can be scored in and lost.
- The share menu of a real phone. The fallback, copying the link, is standard.
