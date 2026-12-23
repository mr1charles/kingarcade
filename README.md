# KingArcade

Small, weird, free browser games. No download, no sign-up, no ads, no tracking.

**Play: https://mr1charles.github.io/kingarcade/**

<!--games-->
| Game | Type | Level | Keyboard |
|---|---|---|---|
| [Moon Merge](https://mr1charles.github.io/kingarcade/games/moon-merge/) | Physics | Easy | Arrow keys aim, Space drops |
| [Tuk Tuk Dash](https://mr1charles.github.io/kingarcade/games/tuk-tuk-dash/) | Racing | Medium | Left and Right arrows change lane |
| [Don't Move](https://mr1charles.github.io/kingarcade/games/dont-move/) | Horror | Medium | Hold Space to walk |
| [Circle Snob](https://mr1charles.github.io/kingarcade/games/circle-snob/) | Puzzle | Medium | Best with mouse or finger. Arrow keys move, hold Space to draw |
| [Pawn Storm](https://mr1charles.github.io/kingarcade/games/pawn-storm/) | Chess | Hard | 1 to 4 or Left and Right pick a piece, Space sends it |
| [Spot Kick](https://mr1charles.github.io/kingarcade/games/spot-kick/) | Football | Medium | Space aims, then shoots |
| [Loophole](https://mr1charles.github.io/kingarcade/games/loophole/) | Impossible | Brutal | Space turns you round |
| [Grime Time](https://mr1charles.github.io/kingarcade/games/grime-time/) | Satisfying | Easy | Best with mouse or finger. Arrow keys move, hold Space to scrub |
| [Pancake Panic](https://mr1charles.github.io/kingarcade/games/pancake-panic/) | Physics | Medium | Space drops |
| [Window Watch](https://mr1charles.github.io/kingarcade/games/window-watch/) | Puzzle | Medium | Arrow keys move, Space picks |
| [Soup Flies](https://mr1charles.github.io/kingarcade/games/soup-flies/) | Reflex | Medium | Arrow keys move, Space swats |
| [Rooftop Goose](https://mr1charles.github.io/kingarcade/games/rooftop-goose/) | Reflex | Medium | Space jumps, hold Space to glide |
| [Ring Thief](https://mr1charles.github.io/kingarcade/games/ring-thief/) | Reflex | Hard | Space grabs |
| [Moonwalk Mole](https://mr1charles.github.io/kingarcade/games/moonwalk-mole/) | Impossible | Hard | Space flips gravity |
| [Glow Worms](https://mr1charles.github.io/kingarcade/games/glow-worms/) | Reflex | Medium | Arrow keys steer, hold Space to dash |
| [Lemon Empire](https://mr1charles.github.io/kingarcade/games/lemon-empire/) | Idle | Easy | Space squeezes, 1 to 6 buy helpers |
| [Junk Mail](https://mr1charles.github.io/kingarcade/games/junk-mail/) | Reflex | Medium | Arrow keys move, hold Space to cut |
| [Owl Hours](https://mr1charles.github.io/kingarcade/games/owl-hours/) | Puzzle | Medium | Arrow keys move, Space taps |
| [Hop Knight](https://mr1charles.github.io/kingarcade/games/hop-knight/) | Chess | Medium | Arrow keys move, Space hops |
| [Don't Drop Dave](https://mr1charles.github.io/kingarcade/games/dont-drop-dave/) | Football | Hard | Space kicks, left and right arrows steer the kick |
| [Tea Lander](https://mr1charles.github.io/kingarcade/games/tea-lander/) | Physics | Hard | Up arrow or Space blows steam, left and right steer |
| [Long Cat](https://mr1charles.github.io/kingarcade/games/long-cat/) | Satisfying | Easy | Left and right arrows move, Space throws |
| [Marble Drawer](https://mr1charles.github.io/kingarcade/games/marble-drawer/) | Satisfying | Easy | Left and right arrows aim, Space drops |
| [Mow Zone](https://mr1charles.github.io/kingarcade/games/mow-zone/) | Reflex | Hard | Arrow keys steer, Space stops |
| [Sleeping Dogs](https://mr1charles.github.io/kingarcade/games/sleeping-dogs/) | Puzzle | Medium | Arrow keys move, Space digs, F marks |
<!--/games-->

Every game also works with mouse or touch. On all games P or Esc pauses, R restarts and M mutes.

## How it is built

Plain HTML, CSS and JavaScript. Canvas 2D for the games, Web Audio for sounds made in code. No framework, no backend. Scores, favorites and saves live in `localStorage`, in the player's own browser.

| Path | What it is |
|---|---|
| `data/games.json` | The game list: titles, rules, categories, descriptions |
| `games/<id>/game.js` | One game |
| `js/kit.js` | Shared kit: canvas, loop, input, sound, particles, start, pause and game-over screens |
| `js/store.js` | Saved scores, favorites, recent games, sharing |
| `js/home.js`, `css/style.css` | Homepage and styles |
| `tools/build.py` | Builds game pages, `js/games.js`, the sitemap and the table above |
| `tools/art.py` | Makes covers and social cards from real play pictures |
| `tests/qc.py`, `tests/bots.js` | Bots that play every game in headless Chrome |
| `docs/` | Research, licenses, QC report, tracker, launch texts |

## How to add a game

1. Add an entry to `data/games.json`.
2. Write `games/<id>/game.js`. The canvas is 450 by 800 units. Call `g.lose()` to lose a life and `g.end('why')` to finish.

   ```js
   KA.run(g => {
     let x;
     return {
       init() { x = 225; g.lives = 3; },
       tap(px, py) { g.score++; g.sfx('good'); },
       update(dt) { x += 60 * dt; if (x > 500) g.end('Too far'); },
       draw() { g.bg('#14101f'); g.circ(x, 400, 20, '#ffe14a'); },
     };
   });
   ```
3. Add a bot for it in `tests/bots.js`.
4. Run `python3 tools/build.py`, then `python3 tests/qc.py <id>`, then `python3 tools/art.py`, then `python3 tools/build.py` again.

To look at the site locally: `python3 -m http.server --bind 127.0.0.1` in this folder.

## Rights

Game ideas come from well-known genres. The code, drawings, names and sounds here were made for this project. Fonts are Bungee and Outfit under the SIL Open Font License. Details: [docs/LICENSES.md](docs/LICENSES.md), [docs/RESEARCH.md](docs/RESEARCH.md).
