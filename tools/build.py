#!/usr/bin/env python3
"""Turn data/games.json into game pages, js/games.js, sitemap.xml and the README table. Run after editing the list."""
import html, json, pathlib, re, datetime
R = pathlib.Path(__file__).resolve().parent.parent
URL = "https://mr1charles.github.io/kingarcade/"
G = json.loads((R / "data/games.json").read_text())
CATS = ["Reflex", "Puzzle", "Physics", "Racing", "Idle", "Chess", "Football", "Horror", "Satisfying", "Impossible"]
e = lambda s: html.escape(str(s), quote=True)
LEVEL = ["", "Easy", "Easy", "Medium", "Hard", "Brutal"]
ICON = {
    "pause": '<path d="M8 5v14M16 5v14"/>', "restart": '<path d="M4 12a8 8 0 1 0 3-6.2M4 4v5h5"/>',
    "mute": '<path d="M4 9v6h4l5 4V5L8 9z"/><path class="on" d="M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/><path class="off" d="M17 9l5 6M22 9l-5 6"/>',
    "full": '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', "fav": '<path d="M12 20S4 15 4 9a4 4 0 0 1 8-1.5A4 4 0 0 1 20 9c0 6-8 11-8 11z"/>',
    "sharepage": '<path d="M12 15V4M8 8l4-4 4 4M5 13v7h14v-7"/>'}
svg = lambda k: f'<svg viewBox="0 0 24 24" aria-hidden="true">{ICON[k]}</svg>'

def check():
    ids = [g["id"] for g in G]; assert len(ids) == len(set(ids)), "duplicate id"
    for g in G:
        assert g["cat"] in CATS and all(c in CATS for c in g["also"]), g["id"]
        assert 1 <= g["diff"] <= 5 and len(g["how"]) == 3 and len(g["seo"]) <= 160, (g["id"], len(g["seo"]))
        for f in (f"games/{g['id']}/game.js", f"assets/covers/{g['id']}.webp", f"assets/og/{g['id']}.jpg"):
            if not (R / f).exists(): print("missing", f)
    assert {c for g in G for c in [g["cat"], *g["also"]]} == set(CATS), "a category has no game"

def head(title, desc, path, img, up, extra=""):
    u = URL + path
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{u}">
<meta property="og:type" content="website"><meta property="og:site_name" content="KingArcade">
<meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{u}"><meta property="og:image" content="{URL}{img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{e(title)}"><meta name="twitter:description" content="{e(desc)}"><meta name="twitter:image" content="{URL}{img}">
<meta name="theme-color" content="#14101f">
<link rel="icon" href="{up}assets/icon.svg" type="image/svg+xml"><link rel="icon" href="{up}assets/icon-192.png" sizes="192x192"><link rel="apple-touch-icon" href="{up}assets/icon-192.png">
<link rel="preload" href="{up}assets/fonts/bungee.woff" as="font" type="font/woff" crossorigin>
<link rel="stylesheet" href="{up}css/style.css">
{extra}</head>
'''

def page(i, g):
    more = [G[(i + k) % len(G)] for k in range(1, 5)]
    ld = json.dumps({"@context": "https://schema.org", "@type": "VideoGame", "name": g["title"], "description": g["seo"], "url": f"{URL}games/{g['id']}/", "image": f"{URL}assets/og/{g['id']}.jpg", "genre": g["cat"], "gamePlatform": "Web browser", "isAccessibleForFree": True})
    how = "".join(f"<li>{e(x)}</li>" for x in g["how"])
    b = lambda k, label, cls="": f'<button id="{k}" class="ico {cls}" type="button" aria-label="{label}" title="{label}">{svg(k)}</button>'
    return head(f"{g['title']} - Play Free Online | KingArcade", g["seo"], f"games/{g['id']}/", f"assets/og/{g['id']}.jpg", "../../", f'<script type="application/ld+json">{ld}</script>\n') + f'''<body class="game" data-id="{g['id']}" data-title="{e(g['title'])}" style="--c:{g['color']}">
<header class="top"><a class="logo" href="../../"><img src="../../assets/icon.svg" alt="" width="30" height="30">KingArcade</a><span class="sp"></span>{b("fav", "Add to favorites")}{b("sharepage", "Share this game")}</header>
<main class="play">
<div id="cab"><div id="bar"><div class="sc"><b id="score">0</b><small>Best <span id="best">0</span></small></div><div id="hud"></div><div class="ctl">{b("pause", "Pause")}{b("restart", "Restart")}{b("mute", "Mute sound")}{b("full", "Full screen")}</div></div>
<canvas id="cv" width="450" height="800" tabindex="0" aria-label="{e(g['title'])} game"></canvas><div id="overlay"></div></div>
<div id="howto-src" hidden><ul class="how">{how}</ul></div>
<section class="about"><h1>{e(g['title'])}</h1><p class="lead">{e(g['line'])}</p>
<p class="tags"><a href="../../?cat={g['cat']}">{g['cat']}</a><span>{LEVEL[g['diff']]}</span><span>About {g['mins']} min</span></p>
<h2>How to play</h2><ol>{how}</ol>
<p class="keys"><b>Keyboard:</b> {e(g['keys'])}. P pauses, R restarts, M mutes.</p>
<h2>Next in line</h2><div class="mini">{"".join(f'<a href="../{m["id"]}/" style="--c:{m["color"]}"><img src="../../assets/covers/{m["id"]}.webp" alt="" width="360" height="450" loading="lazy"><b>{e(m["title"])}</b></a>' for m in more)}</div>
<p class="back2"><a href="../../">All games</a></p></section>
</main>
<noscript>This game needs JavaScript.</noscript>
<script src="../../js/store.js"></script><script src="../../js/games.js"></script><script src="../../js/kit.js"></script><script src="game.js"></script>
</body>
</html>
'''

def main():
    check()
    for i, g in enumerate(G): (R / f"games/{g['id']}/index.html").write_text(page(i, g))
    keep = ("id", "title", "cat", "also", "diff", "mins", "color", "added", "line", "how", "keys")
    (R / "js/games.js").write_text("// Made by tools/build.py from data/games.json. Do not edit.\nwindow.KA = window.KA || {};\nKA.games = " + json.dumps([{k: g[k] for k in keep} for g in G], ensure_ascii=False) + ";\nKA.cats = " + json.dumps(CATS) + ";\n")
    ix = R / "index.html"
    if ix.exists():
        body = ix.read_text().split("</head>\n", 1)[1]
        d = f"{len(G)} small, weird, free browser games. Reflex, puzzle, chess, football, idle and horror. Play online on phone or computer. No download, no sign-up."
        lst = "".join(f'<li><a href="games/{g["id"]}/">{e(g["title"])}</a>: {e(g["line"])}</li>' for g in G)
        body = re.sub(r"<!--list-->.*?<!--/list-->", lambda _: f"<!--list-->{lst}<!--/list-->", body, flags=re.S)
        ix.write_text(head("KingArcade - Free Browser Games, No Download", d, "", "assets/og/home.jpg", "") + body)
    day = datetime.date.today().isoformat()
    (R / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f"<url><loc>{URL}{p}</loc><lastmod>{day}</lastmod></url>\n" for p in ["", *[f"games/{g['id']}/" for g in G]]) + "</urlset>\n")
    (R / "robots.txt").write_text(f"User-agent: *\nAllow: /\nSitemap: {URL}sitemap.xml\n")
    rd = R / "README.md"
    if rd.exists():
        t = "\n".join(["| Game | Type | Level | Keyboard |", "|---|---|---|---|", *[f"| [{g['title']}]({URL}games/{g['id']}/) | {g['cat']} | {LEVEL[g['diff']]} | {g['keys']} |" for g in G]])
        rd.write_text(re.sub(r"<!--games-->.*?<!--/games-->", lambda _: f"<!--games-->\n{t}\n<!--/games-->", rd.read_text(), flags=re.S))
    print(len(G), "games built")
main()
