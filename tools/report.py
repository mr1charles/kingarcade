#!/usr/bin/env python3
"""Write docs/QC.md from test results: python3 tools/report.py tests/out/L*.json"""
import json, pathlib, sys, time
R = pathlib.Path(__file__).resolve().parent.parent; G = json.loads((R / "data/games.json").read_text()); D = {}
for f in sys.argv[1:]: D.update(json.loads(pathlib.Path(f).read_text()))
o = [f"# QC report\n\nTested on the live site https://mr1charles.github.io/kingarcade/ on {time.strftime('%Y-%m-%d')} with `tests/qc.py`: headless Chrome on Linux, phone size 390 by 844 with touch events, desktop size 1366 by 768 with key presses.\n", "| Page | Result | Checks passed | Best bot score | Failed checks |", "|---|---|---|---|---|"]
for i, t in [("home", "Homepage"), *[(g["id"], g["title"]) for g in G]]:
    r = D.get(i)
    if not r: o.append(f"| {t} | NOT TESTED | | | |"); continue
    c = r["checks"]; o.append(f"| {t} | {'PASS' if r['pass'] else 'FAIL'} | {sum(map(bool, c.values()))} of {len(c)} | {'' if r['bot_best'] is None else r['bot_best']} | {', '.join(k for k, v in c.items() if not v)} |")
o.append("""
## What each game test does

Touch start, fits the screen, page does not scroll when swiping on the game, touch reaches the game, pause, resume, mute, restart, a bot scores points, game over, results screen with share and next game, best score saved, play again, best score still there after a reload, Space starts, R restarts, Esc pauses, no console or network errors.

## What the homepage test does

All cards, no broken pictures, search, empty search, every category, sorting, favorites, how-to-play box, recent games, high scores, random game, phone width, social tags, every page and picture loads, custom 404.

## Not tested

- Real phones. iPhone Safari and Android Chrome were not tried by hand. The games need a browser from about 2022 or newer.
- How the sound feels to a listener.
- Difficulty with real players. Bots showed that every game can be scored in and lost.
- The share menu of a real phone. The fallback, copying the link, is standard.
""")
(R / "docs/QC.md").write_text("\n".join(o)); print(sum(r["pass"] for r in D.values()), "of", len(D), "pass")
