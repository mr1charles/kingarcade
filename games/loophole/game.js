// Loophole: rings close in and each has one gap. You always circle; tap to turn round and slip through.
KA.run(g => {
  const X = 225, Y = 400, PR = 62, PAL = [['#200a2e', '#ff4fa0'], ['#06262b', '#19d3c5'], ['#2d1405', '#ff9a3d'], ['#101641', '#7da2ff'], ['#2a2203', '#ffe14a']]; let a, dir, rings, wait, passed, spin, pulse, prev, tail;
  const lvl = () => Math.floor(passed / 8), diff = (p, q) => Math.abs(Math.atan2(Math.sin(p - q), Math.cos(p - q)));
  const add = () => { const base = prev ?? 0, L = lvl(); prev = base + g.pick([-1, 1]) * g.rnd(.6, 1.1 + Math.min(1.6, L * .22)); rings.push({ r: 470, gap: prev, w: Math.max(.36, .72 - L * .04), v: L > 2 && Math.random() < .5 ? g.pick([-1, 1]) * g.rnd(.15, .5) : 0 }); };
  return {
    init() { a = -1.57; dir = 1; rings = []; wait = .2; passed = 0; spin = 0; pulse = 0; prev = -.9; tail = []; }, tap() { dir *= -1; g.sfx('tick', passed % 12); },
    update(dt) {
      const L = lvl(), v = Math.min(225, 118 + L * 11); a += dir * Math.min(4.6, 3.1 + L * .12) * dt; spin += dt * .12 * (L % 2 ? -1 : 1); pulse = Math.max(0, pulse - dt * 3); wait -= dt; if (wait <= 0) { add(); wait = Math.max(1.02, 1.75 - L * .07); } tail.unshift(a); tail.length = Math.min(26, tail.length);
      for (const r of rings) { const old = r.r; r.r -= v * dt; r.gap += r.v * dt; if (!r.ok && r.r < PR + 15 && r.r > PR - 15 && diff(a, r.gap) > r.w - .11) { g.burst(X + Math.cos(a + spin) * PR, Y + Math.sin(a + spin) * PR, [PAL[L % 5][1], '#fff'], 40, 380); return g.end('No loophole there'); } if (!r.ok && old >= PR - 15 && r.r < PR - 15) { r.ok = 1; passed++; g.score++; pulse = 1; g.sfx('good', passed % 14); if (passed % 8 === 0) { g.sfx('win'); g.float('Level ' + (lvl() + 1), X, 170, '#fff', 34); } } } rings = rings.filter(r => r.r > 14); g.hud('Level ' + (lvl() + 1));
    },
    draw() {
      const c = g.c, L = lvl() % 5, [bg, fg] = PAL[L]; g.bg(bg, '#08060d'); c.save(); c.translate(X, Y); c.rotate(spin); for (let i = 0; i < 12; i++) if (i % 2) g.poly([[0, 0], [Math.cos(i * .5236) * 700, Math.sin(i * .5236) * 700], [Math.cos((i + 1) * .5236) * 700, Math.sin((i + 1) * .5236) * 700]], 'rgba(255,255,255,.035)');
      for (const r of rings) { c.beginPath(); c.arc(0, 0, r.r, r.gap + r.w, r.gap - r.w + 6.2832); c.strokeStyle = r.ok ? '#ffffff30' : fg; c.lineWidth = 17; c.lineCap = 'round'; c.stroke(); if (!r.ok) for (const s of [-1, 1]) g.circ(Math.cos(r.gap + s * r.w) * r.r, Math.sin(r.gap + s * r.w) * r.r, 5, '#fff'); } g.circ(0, 0, PR, null, 'rgba(255,255,255,.16)', 2); g.circ(0, 0, 32 + pulse * 9, fg); c.save(); c.rotate(-spin); g.text(passed, 0, 2, 28, bg); c.restore();
      tail.forEach((t, i) => { c.globalAlpha = .4 * (1 - i / 26); g.circ(Math.cos(t) * PR, Math.sin(t) * PR, 10 - i * .3, '#fff'); }); c.globalAlpha = 1; const x = Math.cos(a) * PR, y = Math.sin(a) * PR; g.circ(x, y, 12, '#fff'); g.poly([[0, 1], [-1, -1], [1, -1]].map(([u, w]) => { const t = a + (dir > 0 ? 0 : 3.1416); return [x - Math.sin(t) * u * 0 + Math.cos(t + 1.5708) * u * 0 + (-Math.sin(a) * dir) * w * -6 * (u ? -1 : -1) + Math.cos(a) * u * 6, y + (Math.cos(a) * dir) * w * -6 * (u ? -1 : -1) + Math.sin(a) * u * 6]; }), bg); c.restore();
    },
  };
});
