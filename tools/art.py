#!/usr/bin/env python3
"""Make cover pictures and social cards from real play pictures (tests/shots/*-play.png, made by tests/qc.py)."""
import html, json, pathlib, subprocess, tempfile
R = pathlib.Path(__file__).resolve().parent.parent; G = json.loads((R / "data/games.json").read_text()); SH = R / "tests/shots"
MID = {"dont-move": .42, "ring-thief": .5, "spot-kick": .42, "circle-snob": .6, "tuk-tuk-dash": .66, "pancake-panic": .6, "moon-merge": .62, "rooftop-goose": .58, "lemon-empire": .32, "junk-mail": .66, "owl-hours": .43, "hop-knight": .4, "dont-drop-dave": .56, "tea-lander": .7, "long-cat": .64, "marble-drawer": .4}   # height of the best part of the picture
have = [g for g in G if (SH / f"{g['id']}-play.png").exists()]
for d in ("covers", "og"): (R / "assets" / d).mkdir(parents=True, exist_ok=True)
for g in have:
    f = SH / f"{g['id']}-play.png"; w, h = map(int, subprocess.check_output(["magick", "identify", "-format", "%w %h", f]).split()); ch = int(w * 1.25); y = int(min(max(h * MID.get(g["id"], .5) - ch / 2, 0), h - ch))
    subprocess.run(["magick", f, "-crop", f"{w}x{ch}+0+{y}", "+repage", "-resize", "360x450!", "-quality", "82", R / f"assets/covers/{g['id']}.webp"], check=True)
css = "@font-face{font-family:B;src:url(file://%s/assets/fonts/bungee.woff)}@font-face{font-family:O;src:url(file://%s/assets/fonts/outfit.woff);font-weight:100 900}*{margin:0;box-sizing:border-box}body{width:1200px;background:#14101f}.c{position:relative;width:1200px;height:630px;overflow:hidden;background:var(--c);color:#14101f;padding:64px}.c h1{font:400 92px/.98 B;width:680px}.c p{font:600 38px/1.2 O;width:620px;margin-top:26px}.l{position:absolute;left:64px;bottom:52px;font:400 34px B;display:flex;gap:16px;align-items:center}.l img{width:58px}.s{position:absolute;width:400px;right:64px;top:-40px;border:12px solid #14101f;border-radius:34px;transform:rotate(5deg)}.h{background:#14101f url(file://%s/assets/carpet.svg);color:#ffe14a}.h p,.h .l{color:#fff}.h .s{width:270px;border-color:#ff7a2f}" % (R, R, R)
pic = lambda i, st="": f'<img class="s" style="{st}" src="file://{SH}/{i}-play.png">'; logo = f'<div class="l"><img src="file://{R}/assets/icon.svg">KingArcade</div>'
pick = ["moon-merge", "tuk-tuk-dash", "pancake-panic"]
doc = f"<meta charset=utf-8><style>{css}</style><div class='c h' style='--c:#14101f'>" + "".join(pic(i, f"right:{330 - k * 215}px;top:{70 + k * 30}px;transform:rotate({-8 + k * 9}deg)") for k, i in enumerate(pick)) + f"<h1 style='width:560px;font-size:84px'>Small weird games.</h1><p style='width:470px'>Free. No download.</p>{logo}</div>" + "".join(f"<div class=c style='--c:{g['color']}'>{pic(g['id'])}<h1>{html.escape(g['title'])}</h1><p>{html.escape(g['line'])}</p>{logo}</div>" for g in have)
with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as t:
    p = pathlib.Path(t); (p / "a.html").write_text(doc)
    subprocess.run(["google-chrome-stable", "--headless=new", "--allow-file-access-from-files", f"--user-data-dir={t}/u", "--hide-scrollbars", f"--window-size=1200,{630 * (len(have) + 1)}", f"--screenshot={t}/a.png", "--virtual-time-budget=4000", f"file://{t}/a.html"], check=True, stderr=subprocess.DEVNULL, timeout=120)
    for k, i in enumerate(["home", *[g["id"] for g in have]]): subprocess.run(["magick", p / "a.png", "-crop", f"1200x630+0+{630 * k}", "+repage", "-quality", "86", R / f"assets/og/{i}.jpg"], check=True)
print(len(have), "of", len(G), "covers and cards")
