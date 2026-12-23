// Window Watch: some windows light up, then go dark. Tap the ones that were lit.
KA.run(g => {
  let n, level, lit, found, wrong, phase, wait, streak, moon;
  const cell = () => { const w = 330 / n; return { w, x: i => 60 + i % n * w, y: i => 250 + (i / n | 0) * w * 1.1 }; };
  function round() { n = level < 4 ? 3 : level < 9 ? 4 : level < 16 ? 5 : 6; const want = Math.min(n * n - 3, 3 + Math.floor(level * .62)); const all = [...Array(n * n).keys()]; lit = new Set(); while (lit.size < want) lit.add(all.splice(Math.random() * all.length | 0, 1)[0]); found = new Set(); wrong = new Set(); phase = 'show'; wait = 1.1 + lit.size * .13; }
  return {
    cursor: true, init() { level = 1; streak = 0; moon = 0; g.lives = 3; round(); },
    tap(x, y) {
      if (phase !== 'pick') return; const q = cell(); for (let i = 0; i < n * n; i++) if (x > q.x(i) && x < q.x(i) + q.w && y > q.y(i) && y < q.y(i) + q.w * 1.1) {
        if (found.has(i) || wrong.has(i)) return; if (lit.has(i)) { found.add(i); g.score += level; g.sfx('good', found.size * 2); g.burst(q.x(i) + q.w / 2, q.y(i) + q.w / 2, '#ffe14a', 8, 130); if (found.size === lit.size) { phase = 'won'; wait = .75; if (!wrong.size) { streak++; g.score += level * 3; g.float('Perfect memory! +' + level * 3, 225, 215, '#ffe14a', 24); g.sfx('win'); } else streak = 0; } }
        else { wrong.add(i); g.lose(x, y, 'Nobody home'); } return; }
    },
    update(dt) { moon += dt; if (phase !== 'pick') { wait -= dt; if (wait <= 0) { if (phase === 'show') { phase = 'pick'; g.sfx('tick'); } else { level++; round(); } } } g.hud('Floor ' + level); },
    draw() {
      g.bg('#0d1440', '#3a2a6b'); for (let i = 0; i < 40; i++) g.circ(i * 131 % 450, i * 71 % 240, i % 3 ? 1.2 : 2, `rgba(255,255,255,${.4 + .4 * Math.sin(moon * 2 + i)})`); g.circ(370, 90, 38, '#fff3c4'); g.circ(355, 82, 34, '#141a48'); const q = cell(), h = n * q.w * 1.1; g.rect(-10, 560, 120, 300, 0, '#1b1a45'); g.rect(360, 500, 120, 320, 0, '#1b1a45');
      g.rect(42, 226, 366, 600, 6, '#8a3f4a'); for (let y = 0; y < 28; y++) g.line(42, 240 + y * 20, 408, 240 + y * 20, 'rgba(0,0,0,.1)', 1); g.rect(32, 212, 386, 22, 4, '#c96a5e'); g.rect(120, 160, 30, 54, 0, '#6b2f3a'); g.rect(300, 176, 26, 38, 0, '#6b2f3a');
      for (let i = 0; i < n * n; i++) { const on = phase === 'show' ? lit.has(i) : phase === 'won' ? lit.has(i) : found.has(i), x = q.x(i) + q.w * .13, y = q.y(i) + q.w * .13, w = q.w * .74, hh = q.w * .84; if (on) g.rect(x - 5, y - 5, w + 10, hh + 10, 8, 'rgba(255,220,110,.35)'); g.rect(x, y, w, hh, 4, on ? '#ffdc6e' : wrong.has(i) ? '#e5484d' : '#232252', '#f0c3a8', 3); g.line(x + w / 2, y, x + w / 2, y + hh, '#f0c3a8', 2.5); g.line(x, y + hh * .45, x + w, y + hh * .45, '#f0c3a8', 2.5); if (on && i % 2) { g.circ(x + w * .3, y + hh * .62, w * .12, '#7a4a2a'); g.rect(x + w * .17, y + hh * .74, w * .26, hh * .26, 3, '#7a4a2a'); } }
      if (h < 470) { g.rect(188, 700, 74, 110, 6, '#4b1f2b', '#f0c3a8', 3); g.circ(248, 760, 4, '#ffdc6e'); } g.text(phase === 'show' ? 'Remember the lights' : phase === 'pick' ? 'Tap ' + (lit.size - found.size) + ' more' : 'Nice!', 225, 130, 26, '#fff'); if (streak > 1) g.text('Perfect ×' + streak, 225, 95, 18, '#ffe14a');
    },
  };
});
