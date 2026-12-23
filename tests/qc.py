#!/usr/bin/env python3
"""Plays every game in headless Chrome and checks the site. Needs: google-chrome, python websockets.
  python3 tests/qc.py [--base URL] [--port N] [home] [game ids...]
Pictures from play go to tests/shots; tools/art.py turns them into covers."""
import argparse, base64, json, pathlib, subprocess, sys, tempfile, time, urllib.request, http.server, threading, functools
import warnings; warnings.simplefilter("ignore", DeprecationWarning)
from websockets.sync.client import connect
R = pathlib.Path(__file__).resolve().parent.parent
ap = argparse.ArgumentParser(); ap.add_argument("--base"); ap.add_argument("--port", type=int, default=9610); ap.add_argument("--out", default="docs/qc.json"); ap.add_argument("what", nargs="*"); A = ap.parse_args()
G = [g["id"] for g in json.loads((R / "data/games.json").read_text())]; what = A.what or ["home", *G]
if not A.base:                      # serve the repo at /kingarcade/ like GitHub Pages does
    class H(http.server.SimpleHTTPRequestHandler):
        def translate_path(self, p): return str(R) + p.split("?")[0].removeprefix("/kingarcade") if p.startswith("/kingarcade/") else str(R / "nope")
        def do_GET(self): p = pathlib.Path(self.translate_path(self.path)); (self.nf() if not p.exists() else super().do_GET())
        def nf(self): b = (R / "404.html").read_bytes(); self.send_response(404); self.send_header("Content-Type", "text/html"); self.end_headers(); self.wfile.write(b)
        def log_message(self, *a): pass
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start(); A.base = f"http://127.0.0.1:{srv.server_port}/kingarcade/"

class Tab:
    def __init__(s):
        s.tmp = tempfile.TemporaryDirectory(ignore_cleanup_errors=True); s.proc = subprocess.Popen(["google-chrome-stable", "--headless=new", "--mute-audio", f"--remote-debugging-port={A.port}", f"--user-data-dir={s.tmp.name}", "--autoplay-policy=no-user-gesture-required", "about:blank"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        for _ in range(300):
            try: tabs = [t for t in json.load(urllib.request.urlopen(f"http://127.0.0.1:{A.port}/json")) if t["type"] == "page"]; break
            except OSError: time.sleep(.4)
        s.ws = connect(tabs[0]["webSocketDebuggerUrl"], max_size=None); s.n = 0; s.bad = []; s.loaded = False
        for d in ("Page", "Runtime", "Network", "Log"): s.cdp(d + ".enable")
        s.cdp("Fetch.enable", patterns=[{"urlPattern": "*/game.js*", "requestStage": "Response"}])
    def on(s, m):
        p = m["params"]; k = m["method"]
        if k == "Runtime.exceptionThrown": s.bad.append(p["exceptionDetails"].get("exception", {}).get("description", "error")[:300])
        elif k == "Runtime.consoleAPICalled" and p["type"] == "error": s.bad.append(str(p["args"])[:300])
        elif k == "Network.responseReceived" and p["response"]["status"] >= 400: s.bad.append(f'{p["response"]["status"]} {p["response"]["url"]}')
        elif k == "Page.loadEventFired": s.loaded = True
        elif k == "Fetch.requestPaused": s.paused.append(p)
    paused = []
    def pump(s):
        while s.paused:
            p = s.paused.pop(); b = s.cdp("Fetch.getResponseBody", requestId=p["requestId"]); t = base64.b64decode(b["body"]).decode() if b["base64Encoded"] else b["body"]
            assert t.count("KA.run(g => {") == 1; t = t.replace("KA.run(g => {", "KA.run(g => { KA.peek = s => eval(s);")
            s.cdp("Fetch.fulfillRequest", requestId=p["requestId"], responseCode=200, responseHeaders=[{"name": "Content-Type", "value": "text/javascript; charset=utf-8"}], body=base64.b64encode(t.encode()).decode())
    def cdp(s, m, **p):
        s.n += 1; i = s.n; s.ws.send(json.dumps({"id": i, "method": m, "params": p}))
        while True:
            r = json.loads(s.ws.recv(timeout=90))
            if r.get("id") == i:
                if "error" in r: raise RuntimeError(m + str(r["error"]))
                return r["result"]
            if "method" in r: s.on(r)
    def ev(s, x):
        r = s.cdp("Runtime.evaluate", expression=x, returnByValue=True, awaitPromise=True)
        if "exceptionDetails" in r: raise RuntimeError(json.dumps(r["exceptionDetails"])[:600])
        return r["result"].get("value")
    def go(s, path):
        s.paused.clear(); s.cdp("Page.navigate", url=A.base + path); s.loaded = False   # navigate answers once the new page is in, so an old page's load event does not count
        end = time.time() + 60
        while time.time() < end and not (s.loaded and not s.paused):   # only listen here: commands can fail or hang while the page changes
            s.pump()
            try: r = json.loads(s.ws.recv(timeout=.2))
            except TimeoutError: continue
            if "method" in r: s.on(r)
        assert s.loaded, "page did not load"; time.sleep(.3)
    def size(s, w, h, mob): s.cdp("Emulation.setDeviceMetricsOverride", width=w, height=h, deviceScaleFactor=2 if mob else 1, mobile=mob); s.cdp("Emulation.setTouchEmulationEnabled", enabled=mob, maxTouchPoints=5 if mob else 1)
    def mid(s, sel): return s.ev(f"(()=>{{const e=document.querySelector({json.dumps(sel)});const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}})()")
    def touch(s, x, y, dy=0):
        s.cdp("Input.dispatchTouchEvent", type="touchStart", touchPoints=[{"x": x, "y": y}])
        if dy:
            for i in range(1, 6): s.cdp("Input.dispatchTouchEvent", type="touchMove", touchPoints=[{"x": x, "y": y + dy * i / 5}])
        s.cdp("Input.dispatchTouchEvent", type="touchEnd", touchPoints=[])
    def click(s, sel):
        x, y = s.mid(sel)
        for t in ("mousePressed", "mouseReleased"): s.cdp("Input.dispatchMouseEvent", type=t, x=x, y=y, button="left", clickCount=1)
    def key(s, k, code=0):
        s.cdp("Input.dispatchKeyEvent", type="keyDown", key=k, windowsVirtualKeyCode=code, text=k if len(k) == 1 else ""); s.cdp("Input.dispatchKeyEvent", type="keyUp", key=k, windowsVirtualKeyCode=code)
    def png(s, f): pathlib.Path(f).write_bytes(base64.b64decode(s.cdp("Page.captureScreenshot", format="png")["data"]))
    def close(s): s.proc.terminate(); s.proc.wait(10); s.tmp.cleanup()

SH = R / "tests/shots"; SH.mkdir(exist_ok=True)
def game(t, i):
    c = {}; t.bad = []; t.cdp("Storage.clearDataForOrigin", origin="/".join(A.base.split("/")[:3]), storageTypes="local_storage"); t.size(390, 844, True); t.go(f"games/{i}/")
    if "peek" not in t.ev("Object.keys(KA).join()"): raise RuntimeError("test hook missing")
    t.ev("KA.testing=true"); t.ev((R / "tests/bots.js").read_text() + ";1"); t.png(SH / f"{i}-start.png"); S = lambda: t.ev("KA.g.state")
    fit = t.ev("(()=>{const r=document.querySelector('#cv').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&document.documentElement.scrollWidth<=innerWidth})()"); c["fits_phone"] = fit
    t.touch(*t.mid("#overlay [data-act=start]")); time.sleep(.2); c["touch_start"] = S() == "playing"
    x, y = t.mid("#cv"); t.touch(x + 60, y, -250); c["no_scroll"] = t.ev("scrollY") == 0; c["touch_input"] = t.ev("KA.g.px") != 225
    t.key("p", 80); c["pause"] = S() == "paused"; t.touch(*t.mid("#overlay [data-act=resume]")); time.sleep(.1); c["resume"] = S() == "playing"
    m = t.ev("KA.store.get('mute',false)"); t.touch(*t.mid("#mute")); time.sleep(.1); c["mute"] = t.ev("KA.store.get('mute',false)") != m; t.touch(*t.mid("#mute")); time.sleep(.1)
    t.ev("KA.g.score=5"); t.touch(*t.mid("#restart")); time.sleep(.15); c["restart"] = S() == "playing" and t.ev("KA.g.t") < 5
    # bot plays in small slices so the page stays responsive; frames are frozen so only the bot moves time
    t.ev("KA.test.start(); requestAnimationFrame = f => { KA._raf = f; return 0; }; KA.best0 = 0; 1"); best = 0; games = 0; shot = False; t0 = time.time(); sec = 0
    while sec < 90 and games < 6 and time.time() - t0 < 50 and not (shot and best > 0):
        st, sc, sim, want = t.ev(f"(()=>{{const b=BOTS['{i}'],g=KA.g,T=KA.test;for(let k=0;k<30&&g.state==='playing';k++){{b.play(KA.peek,T,g);T.step(4);if({str(not shot).lower()}&&g.t>b.shot&&(!b.want||KA.peek(b.want)))break;}}return [g.state,g.score,g.t,g.state==='playing'&&g.t>b.shot&&(!b.want||KA.peek(b.want))]}})()"); sec += 1; best = max(best, sc)
        if want and not shot: shot = True; (SH / f"{i}-play.png").write_bytes(base64.b64decode(t.ev("(()=>{KA.test.step(0);return document.querySelector('#cv').toDataURL('image/png').split(',')[1]})()")))
        if st == "over": games += 1; t.ev("KA.test.start()")
    c["bot_scores"] = best > 0; c["cover"] = shot
    if S() == "over": t.ev("KA.test.start()")
    over = False
    for _ in range(500):
        if t.ev(f"(()=>{{const b=BOTS['{i}'],g=KA.g,T=KA.test;for(let k=0;k<60&&g.state==='playing';k++){{if(b.fail)b.fail(KA.peek,T,g);T.step(4);}}return g.state}})()") == "over": over = True; break
    c["game_over"] = over
    for _ in range(40):
        if not over or t.ev("!document.querySelector('#overlay').hidden && !!document.querySelector('#overlay .final')"): break
        time.sleep(.2)
    c["over_screen"] = t.ev("!document.querySelector('#overlay').hidden && !!document.querySelector('#overlay .final') && !!document.querySelector('#overlay [data-act=share]')"); t.png(SH / f"{i}-over.png")
    c["best_saved"] = t.ev(f"KA.best('{i}')") > 0; links = t.ev("[...document.querySelectorAll('#overlay a')].map(a=>a.getAttribute('href')).join()"); c["over_links"] = "../../" in links and links.count("../") >= 3
    t.touch(*t.mid("#overlay [data-act=start]")); time.sleep(.15); c["retry"] = S() == "playing"
    # desktop: real keyboard on a fresh page, saved best still there
    t.size(1366, 768, False); t.go(f"games/{i}/"); t.ev("KA.testing=true"); c["best_kept"] = t.ev("document.querySelector('#best').textContent") not in ("0", "")
    c["fits_desktop"] = t.ev("(()=>{const r=document.querySelector('#cv').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight+1&&document.documentElement.scrollWidth<=innerWidth})()"); t.ev("document.activeElement.blur()"); t.key(" ", 32); time.sleep(.2); c["key_start"] = S() == "playing"
    if i in ("ring-thief", "rooftop-goose", "loophole"): t.png(SH / f"{i}-desktop.png")
    t.key("r", 82); c["key_restart"] = S() == "playing"; t.key("Escape", 27); c["key_pause"] = S() == "paused"
    c["no_errors"] = not t.bad
    return c, round(best), list(t.bad)

def home(t):
    c = {}; t.bad = []; t.size(1366, 900, False); t.go(""); n = len(G); cards = lambda: t.ev("document.querySelectorAll('#grid .card').length")
    c["all_cards"] = cards() == n; time.sleep(.6); t.png(SH / "home-desktop.png"); t.ev("document.querySelector('#games').scrollIntoView()"); time.sleep(.8); t.png(SH / "home-grid.png")
    t.ev("scrollTo(0,99999)"); time.sleep(.8); c["images_ok"] = t.ev("[...document.images].filter(i=>i.complete&&!i.naturalWidth).length") == 0
    t.ev("(()=>{const q=document.querySelector('#q');q.value='goose';q.dispatchEvent(new Event('input'))})()"); c["search"] = cards() == 1; t.ev("(()=>{const q=document.querySelector('#q');q.value='zzzz';q.dispatchEvent(new Event('input'))})()"); c["empty_state"] = cards() == 0 and not t.ev("document.querySelector('#empty').hidden"); t.ev("(()=>{const q=document.querySelector('#q');q.value='';q.dispatchEvent(new Event('input'))})()")
    cats = t.ev("KA.cats"); ok = True
    for k in cats: t.ev(f"[...document.querySelectorAll('#cats button')].find(b=>b.textContent==='{k}').click()"); ok &= 0 < cards() < n
    c["categories"] = ok; t.ev("document.querySelector('#cats button').click()"); order = set()
    for s in ("new", "hard", "quick", "mobile", "popular"): t.ev(f"(()=>{{const q=document.querySelector('#sort');q.value='{s}';q.dispatchEvent(new Event('change'))}})()"); order.add(t.ev("[...document.querySelectorAll('#grid .card')].map(c=>c.dataset.id).join()")); ok &= cards() == n
    c["sorting"] = ok and len(order) >= 3; t.ev("document.querySelector('.heart').click()"); t.ev("document.querySelectorAll('#cats button')[1].click()"); c["favorites"] = cards() == 1; t.ev("document.querySelector('#cats button').click()")
    t.ev("document.querySelector('.ask').click()"); time.sleep(.2); c["how_modal"] = t.ev("document.querySelector('#how').open && document.querySelectorAll('#how li').length===3"); t.png(SH / "home-modal.png"); t.ev("document.querySelector('[data-close]').click()")
    t.ev("KA.addRecent('spot-kick');KA.saveBest('spot-kick',12)"); t.go(""); c["recent_and_scores"] = t.ev("!document.querySelector('#recent').hidden && document.querySelector('#scores').textContent.includes('12')")
    t.ev("document.querySelector('#random').click()"); time.sleep(1.5); h = t.cdp("Page.getNavigationHistory"); c["random"] = "/games/" in h["entries"][h["currentIndex"]]["url"]; t.pump()
    t.size(390, 844, True); t.go(""); c["phone_width"] = t.ev("document.documentElement.scrollWidth<=innerWidth"); t.png(SH / "home-phone.png"); t.ev("document.querySelector('#games').scrollIntoView()"); time.sleep(.7); t.png(SH / "home-phone-grid.png")
    meta = t.ev("['og:title','og:image','og:description'].every(p=>document.querySelector(`meta[property=\"${p}\"]`)) && !!document.querySelector('link[rel=canonical]')"); c["social_tags"] = meta; c["no_errors"] = not t.bad; bad = list(t.bad)
    miss = []
    for u in ["", *[f"games/{g}/" for g in G], "assets/icon.svg", "assets/icon-192.png", "assets/og/home.jpg", "sitemap.xml", "robots.txt", *[f"assets/{d}/{g}.{x}" for g in G for d, x in (("covers", "webp"), ("og", "jpg"))]]:
        try: urllib.request.urlopen(A.base + u, timeout=20).read()
        except Exception as x: miss.append(f"{u}: {x}")
    c["links_load"] = not miss; t.go("no-such-page"); c["custom_404"] = "Back to arcade" in t.ev("document.body.textContent"); return c, None, bad + miss

t = Tab(); res = {}
try:
    for i in what:
        try: c, best, bad = home(t) if i == "home" else game(t, i)
        except Exception as x: c, best, bad = {"ran": False}, None, [f"{type(x).__name__}: {x}"]
        fails = [k for k, v in c.items() if not v]; res[i] = {"pass": not fails, "checks": c, "bot_best": best, "errors": bad}; print(("PASS" if not fails else "FAIL"), i, "best", best, *fails, *bad[:3], flush=True)
finally: t.close()
f = R / A.out; old = json.loads(f.read_text()) if f.exists() else {}; old.update(res); f.write_text(json.dumps(old, indent=1)); sys.exit(any(not r["pass"] for r in res.values()))
