// Game kit: canvas, loop, input, sound, particles and the start / pause / game-over screens.
// A game file calls KA.run(g => ({ init, update, draw, tap, move, up, key })). See README, "How to add a game".
(() => {
  const W = 450, H = 800, STEP = 1 / 120, FONT = "Bungee, 'Arial Black', sans-serif";
  const $ = s => document.querySelector(s), cv = $('#cv'), c = cv.getContext('2d'), ov = $('#overlay');
  const ID = document.body.dataset.id, TITLE = document.body.dataset.title, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let def, state = 'ready', acc = 0, last = 0, shake = 0, parts = [], floats = [], overAt = 0, muted = KA.store.get('mute', false), ac, scale = 1, pid = null;

  const g = KA.g = {
    W, H, c, score: 0, lives: 0, t: 0, px: W / 2, py: H / 2, held: false, keys: {}, hudText: '',
    rnd: (a, b) => a + Math.random() * (b - a), pick: a => a[Math.random() * a.length | 0], clamp: (v, a, b) => v < a ? a : v > b ? b : v, lerp: (a, b, t) => a + (b - a) * t,
    get state() { return state; },
    circ(x, y, r, f, s, w = 2) { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = w; c.stroke(); } },
    oval(x, y, rx, ry, f, rot = 0) { c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, 7); c.fillStyle = f; c.fill(); },
    rect(x, y, w, h, r, f, s, lw = 2) { c.beginPath(); c.roundRect(x, y, w, h, r); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = lw; c.stroke(); } },
    poly(pts, f, s, lw = 2) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = lw; c.stroke(); } },
    line(x1, y1, x2, y2, col, w = 2) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); },
    text(s, x, y, size, f = '#fff', al = 'center', stroke) { c.font = `${size}px ${FONT}`; c.textAlign = al; c.textBaseline = 'middle'; if (stroke) { c.strokeStyle = stroke; c.lineWidth = size * .22; c.lineJoin = 'round'; c.strokeText(s, x, y); } c.fillStyle = f; c.fillText(s, x, y); },
    bg(a, b) { const q = c.createLinearGradient(0, 0, 0, H); q.addColorStop(0, a); q.addColorStop(1, b); c.fillStyle = q; c.fillRect(-20, -20, W + 40, H + 40); },
    burst(x, y, col, n = 14, v = 220) { for (let i = 0; i < n && parts.length < 400; i++) { const a = Math.random() * 6.283, s = v * (.3 + Math.random()); parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, r: 2 + Math.random() * 5, life: .4 + Math.random() * .5, col: Array.isArray(col) ? g.pick(col) : col }); } },
    float(s, x, y, col = '#fff', size = 24) { floats.push({ s, x, y, col, size, life: 1 }); },
    shake(n) { if (!calm) shake = Math.max(shake, n); },
    hud(s) { g.hudText = s; },
    vibrate(ms) { if (!muted && navigator.vibrate) navigator.vibrate(ms); },
    tone(f, d = .1, type = 'sine', v = .15, to = f, wait = 0) {
      if (muted || !ac) return; const t = ac.currentTime + wait, o = ac.createOscillator(), a = ac.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + d);
      a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(v, t + .006); a.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(a).connect(ac.destination); o.start(t); o.stop(t + d + .02);
    },
    noise(d = .15, v = .15, freq = 1200, q = 1) {
      if (muted || !ac) return; const n = ac.sampleRate * d | 0, b = ac.createBuffer(1, n, ac.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n);
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), a = ac.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; a.gain.value = v; s.connect(f).connect(a).connect(ac.destination); s.start();
    },
    sfx(n, k = 0) {
      const up = 2 ** (Math.min(k, 24) / 12);
      ({ tick: () => g.tone(700 * up, .05, 'square', .05), good: () => { g.tone(520 * up, .09, 'triangle', .2); g.tone(780 * up, .14, 'triangle', .18, 780 * up, .06); }, bad: () => g.tone(220, .3, 'sawtooth', .14, 70),
        jump: () => g.tone(280, .16, 'triangle', .2, 620), pop: () => { g.tone(420 * up, .08, 'sine', .3, 900 * up); g.noise(.04, .08, 3000); }, boom: () => { g.noise(.45, .4, 180, .6); g.tone(130, .4, 'sine', .3, 35); },
        win: () => [523, 659, 784, 1047].forEach((f, i) => g.tone(f, .2, 'triangle', .17, f, i * .08)), whoosh: () => g.noise(.2, .15, 900, .8), thud: () => { g.tone(150, .14, 'sine', .35, 60); g.noise(.05, .1, 400); }, coin: () => { g.tone(988, .07, 'square', .06); g.tone(1319, .2, 'square', .06, 1319, .07); } })[n]();
    },
    lose(x = W / 2, y = H / 2, why) { g.lives--; g.sfx('bad'); g.shake(9); g.vibrate(40); if (why) g.float(why, g.clamp(x, 90, W - 90), y, '#ff6b6b', 22); if (g.lives <= 0) { g.end(why); return true; } return false; },
    end(why) { if (state !== 'playing') return; state = 'over'; overAt = performance.now(); g.held = false; g.sfx('boom'); g.shake(14); g.vibrate(90); document.body.classList.remove('playing'); const rec = KA.saveBest(ID, Math.floor(g.score)); setTimeout(() => showOver(rec, why), 650); },
  };

  // ---------- screens ----------
  const show = html => { ov.innerHTML = html; ov.hidden = false; const b = ov.querySelector('[data-act]'); if (b && matchMedia('(hover: hover)').matches) b.focus({ preventScroll: true }); };
  const how = () => $('#howto-src').innerHTML;
  const showStart = () => show(`<div class="screen"><h2>${TITLE}</h2>${how()}<button class="btn big" data-act="start">Start</button></div>`);
  function showOver(rec, why) {
    if (state !== 'over') return; const s = Math.floor(g.score), next = KA.next(ID);
    if (rec) g.sfx('win'); refreshBest();
    show(`<div class="screen"><p class="why">${why || 'Game over'}</p><p class="final">${KA.fmt(s)}</p><p class="bestline ${rec ? 'rec' : ''}">${rec ? 'New best score!' : 'Best: ' + KA.fmt(KA.best(ID))}</p>
      <button class="btn big" data-act="start">Play again</button><div class="row"><button class="btn ghost" data-act="share">Share score</button><a class="btn ghost" href="../${next.id}/">Next: ${next.title}</a></div><a class="back" href="../../">Back to arcade</a></div>`);
  }
  function start() {
    audio(); parts = []; floats = []; shake = 0; g.score = 0; g.lives = 0; g.t = 0; g.hudText = ''; g.held = false; pid = null; g.keys = {}; def.init(); state = 'playing'; ov.hidden = true; document.body.classList.add('playing'); KA.addRecent(ID); g.sfx('good'); cv.focus({ preventScroll: true });
    if (innerWidth < 760) scrollTo(0, 0);
  }
  function pause() { if (state !== 'playing') return; state = 'paused'; g.held = false; document.body.classList.remove('playing'); show(`<div class="screen"><h2>Paused</h2>${how()}<button class="btn big" data-act="resume">Resume</button><div class="row"><button class="btn ghost" data-act="start">Restart</button><a class="btn ghost" href="../../">Back to arcade</a></div></div>`); }
  function resume() { if (state !== 'paused') return; audio(); state = 'playing'; ov.hidden = true; document.body.classList.add('playing'); last = performance.now(); }
  const togglePause = () => state === 'playing' ? pause() : resume();
  const refreshBest = () => { $('#best').textContent = KA.fmt(KA.best(ID)); };
  function setMute(m) { muted = m; KA.store.set('mute', m); const b = $('#mute'); b.setAttribute('aria-pressed', m); b.title = b.ariaLabel = m ? 'Turn sound on' : 'Mute sound'; }
  function audio() { if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (A) ac = new A(); } if (ac && ac.state === 'suspended') ac.resume(); }
  function fullscreen() {
    const el = $('#cab'), on = document.fullscreenElement || document.body.classList.contains('theater');
    if (on) { if (document.fullscreenElement) document.exitFullscreen(); document.body.classList.remove('theater'); }
    else if (el.requestFullscreen) el.requestFullscreen().catch(() => document.body.classList.add('theater'));
    else document.body.classList.add('theater');      // iPhone Safari cannot make an element fullscreen
    setTimeout(resize, 60);
  }
  const act = a => ({ start, resume, share: () => KA.share(`I scored ${KA.fmt(g.score)} on ${TITLE}. Can you beat me?`, location.href.split(/[?#]/)[0]) })[a]();
  ov.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b) act(b.dataset.act); });
  $('#pause').onclick = () => { togglePause(); $('#pause').blur(); }; $('#restart').onclick = () => { start(); $('#restart').blur(); }; $('#mute').onclick = () => { setMute(!muted); $('#mute').blur(); }; $('#full').onclick = fullscreen;
  const fav = $('#fav'), setFav = on => { fav.setAttribute('aria-pressed', on); fav.title = fav.ariaLabel = on ? 'Remove from favorites' : 'Add to favorites'; };
  fav.onclick = () => setFav(KA.toggleFav(ID)); setFav(KA.isFav(ID)); $('#sharepage').onclick = () => KA.share(`Play ${TITLE} free on KingArcade.`, location.href.split(/[?#]/)[0]);

  // ---------- input ----------
  const pos = e => { const r = cv.getBoundingClientRect(); g.px = (e.clientX - r.left) / r.width * W; g.py = (e.clientY - r.top) / r.height * H; };
  cv.addEventListener('pointerdown', e => { if (state !== 'playing' || pid !== null && pid !== e.pointerId) return; e.preventDefault(); pid = e.pointerId; try { cv.setPointerCapture(pid); } catch { /* synthetic events */ } pos(e); g.held = true; def.tap?.(g.px, g.py); });
  cv.addEventListener('pointermove', e => { if (state !== 'playing' || pid !== null && pid !== e.pointerId) return; pos(e); def.move?.(g.px, g.py); });
  const lift = e => { if (pid !== e.pointerId) return; pid = null; const was = g.held; g.held = false; if (was && state === 'playing') { if (e.type === 'pointerup') pos(e); def.up?.(g.px, g.py); } };
  cv.addEventListener('pointerup', lift); cv.addEventListener('pointercancel', lift); cv.addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('touchmove', e => { if (state === 'playing' && $('#cab').contains(e.target)) e.preventDefault(); }, { passive: false });
  const NAME = { ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right', ArrowUp: 'up', w: 'up', ArrowDown: 'down', s: 'down', ' ': 'space', Enter: 'enter' };
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; const k = NAME[e.key] || NAME[e.key.toLowerCase()] || e.key.toLowerCase();
    if (k === 'p' || k === 'escape') { if (!e.repeat && (state === 'playing' || state === 'paused')) togglePause(); return; } if (k === 'm') return void setMute(!muted);
    if (state !== 'playing') { if (k === 'space' && e.target === document.body && (state === 'ready' || state === 'over' && performance.now() - overAt > 900)) { e.preventDefault(); start(); } return; }
    if (k === 'r') return void start();
    if (/^(left|right|up|down|space|enter)$/.test(k)) e.preventDefault(); if (e.repeat) return; g.keys[k] = true;
    if (def.cursor && (k === 'space' || k === 'enter')) { g.held = true; def.tap?.(g.px, g.py); return; }
    if (def.key) def.key(k); else if (k === 'space' || k === 'up' || k === 'enter') { g.held = true; def.tap?.(g.px, g.py); }
  });
  addEventListener('keyup', e => { const k = NAME[e.key] || NAME[e.key.toLowerCase()] || e.key.toLowerCase(); g.keys[k] = false; if (state !== 'playing') return; if (def.keyup) def.keyup(k); else if ((def.cursor || !def.key) && (k === 'space' || k === 'up' || k === 'enter')) { g.held = false; def.up?.(g.px, g.py); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); }); addEventListener('blur', () => { if (!KA.testing) pause(); });

  // ---------- loop ----------
  function resize() { const box = $('#cab').getBoundingClientRect(), barH = $('#bar').offsetHeight, s = Math.min(box.width / W, (box.height - barH) / H), dpr = Math.min(devicePixelRatio || 1, 2); cv.style.width = W * s + 'px'; cv.style.height = H * s + 'px'; ov.style.width = cv.style.width; cv.width = Math.round(W * s * dpr); cv.height = Math.round(H * s * dpr); scale = cv.width / W; }
  addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 200)); document.addEventListener('fullscreenchange', resize);
  const sc = $('#score'), hd = $('#hud'); let sOld, hOld, curOn = 0;
  function step(dt) {
    g.t += dt; const K = g.keys, kx = (K.right ? 1 : 0) - (K.left ? 1 : 0), ky = (K.down ? 1 : 0) - (K.up ? 1 : 0);
    if (def.cursor && (kx || ky)) { g.px = g.clamp(g.px + kx * 380 * dt, 5, W - 5); g.py = g.clamp(g.py + ky * 380 * dt, 5, H - 5); curOn = 1.5; def.move?.(g.px, g.py); } curOn -= dt;
    if (state === 'playing') def.update(dt);
  }
  function fx(dt) { for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; p.life -= dt; } parts = parts.filter(p => p.life > 0); for (const f of floats) { f.y -= 55 * dt; f.life -= dt * 1.1; } floats = floats.filter(f => f.life > 0); shake *= .001 ** dt; }
  function draw() {
    c.setTransform(scale, 0, 0, scale, 0, 0); c.globalAlpha = 1; c.save(); if (shake > .4) c.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake); def.draw(); c.restore(); c.globalAlpha = 1; if (curOn > 0) { g.circ(g.px, g.py, 15, null, '#14101f', 7); g.circ(g.px, g.py, 15, null, '#fff', 3); }
    for (const p of parts) { c.globalAlpha = Math.min(1, p.life * 3); g.circ(p.x, p.y, p.r, p.col); } for (const f of floats) { c.globalAlpha = Math.min(1, f.life * 2); g.text(f.s, f.x, f.y, f.size, f.col, 'center', 'rgba(0,0,0,.55)'); } c.globalAlpha = 1;
    const s = KA.fmt(g.score), h = '♥'.repeat(Math.max(0, g.lives)) + (g.lives > 0 && g.hudText ? '  ' : '') + g.hudText; if (s !== sOld) sc.textContent = sOld = s; if (h !== hOld) hd.textContent = hOld = h;
  }
  function frame(now) { const dt = Math.min(.1, (now - last) / 1000 || 0); last = now; if (state === 'playing') { acc += dt; while (acc >= STEP && state === 'playing') { step(STEP); acc -= STEP; } } if (state !== 'paused') fx(dt); draw(); requestAnimationFrame(frame); }

  KA.next = id => { const i = KA.games.findIndex(x => x.id === id); return KA.games[(i + 1) % KA.games.length]; };
  KA.run = make => { def = make(g); setMute(muted); refreshBest(); g.lives = 0; def.init(); resize(); showStart(); draw(); document.fonts?.ready.then(resize); requestAnimationFrame(t => { last = t; frame(t); }); };
  // Hook for tests: advance a game without waiting for real time.
  KA.test = { start, step(n) { for (let i = 0; i < n && state === 'playing'; i++) { step(STEP); fx(STEP); } draw(); }, tap(x, y) { g.px = x; g.py = y; g.held = true; def.tap?.(x, y); }, move(x, y) { g.px = x; g.py = y; def.move?.(x, y); }, up(x = g.px, y = g.py) { g.px = x; g.py = y; g.held = false; def.up?.(x, y); }, get def() { return def; } };
})();
