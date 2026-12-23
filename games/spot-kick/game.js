// Spot Kick: tap once for left-right aim, once for height. The keeper gets better every goal.
KA.run(g => {
  const L = 62, RR = 388, TP = 232, BT = 400; let phase, ax, ay, ball, kx, ky, kw, goals, streak, wait, res, crowd;
  const speed = () => Math.min(5.2, 1.9 + goals * .13), reach = () => Math.min(64, 36 + goals * 1.5);
  function reset() { phase = 'x'; ball = null; kx = 225; ky = 372; kw = 0; res = null; wait = g.rnd(0, 6); }
  return {
    init() { goals = 0; streak = 0; g.lives = 3; crowd = Array.from({ length: 90 }, () => [g.rnd(0, 450), g.rnd(60, 190), g.pick(['#ffd23f', '#ff4fa0', '#19d3c5', '#fff', '#ff7a2f']), g.rnd(0, 6)]); ax = 225; ay = 300; reset(); },
    tap() { if (phase === 'x') { phase = 'y'; wait = 0; g.sfx('tick'); } else if (phase === 'y') { phase = 'fly'; ball = { t: 0 }; g.sfx('thud'); const read = Math.min(.72, .3 + goals * .025), guess = Math.random() < read ? ax : g.rnd(L + 30, RR - 30); kw = g.clamp(guess, L + 30, RR - 30); ky = 372; ball.ky = Math.random() < read ? Math.max(ay + 14, 270) : g.rnd(290, 380); } },
    update(dt) {
      wait += dt; if (phase === 'x') ax = 225 + Math.sin(wait * speed()) * 188; if (phase === 'y') ay = 300 + Math.cos(wait * speed() * 1.15) * 112;
      if (phase === 'fly') {
        ball.t += dt / .48; const k = Math.min(1, ball.t), q = Math.max(0, k - .18) / .82; kx = 225 + (kw - 225) * q; ky = 372 + (ball.ky - 372) * q;
        if (ball.t >= 1) { const inside = ax > L + 9 && ax < RR - 9 && ay > TP + 9, post = !inside && ax > L - 11 && ax < RR + 11 && ay > TP - 11, saved = inside && Math.hypot((ax - kx) / 1.25, ay - ky) < reach();
          if (inside && !saved) { goals++; streak++; const corner = (ax < L + 62 || ax > RR - 62) && ay < TP + 62, p = (corner ? 3 : 1) + (streak > 2 ? 1 : 0); g.score += p; res = corner ? 'Top corner! +' + p : 'Goal! +' + p; g.sfx(corner ? 'win' : 'good', streak); g.noise(.7, .12, 700, .4); g.burst(ax, ay, ['#ffd23f', '#fff', '#19d3c5'], corner ? 34 : 18); }
          else { streak = 0; res = saved ? 'Saved!' : post ? 'Off the post!' : 'Missed!'; if (saved) g.burst(ax, ay, '#fff', 10); if (g.lose(225, 480)) return; } phase = 'end'; wait = 0; }
      } else if (phase === 'end' && wait > .95) reset(); g.hud(streak > 1 ? 'Streak ' + streak : 'Goals ' + goals);
    },
    draw() {
      const c = g.c; g.bg('#0c1a3a', '#1c3f6b'); g.rect(-10, 40, 470, 170, 0, '#17254d'); for (const p of crowd) { const b = phase === 'end' && res && res.includes('+') ? Math.abs(Math.sin(g.t * 12 + p[3])) * 9 : 0; g.circ(p[0], p[1] - b, 6, p[2]); g.rect(p[0] - 7, p[1] + 5 - b, 14, 14, 4, p[2] + '99'); } for (const x of [40, 410]) { g.rect(x - 34, 14, 68, 26, 5, '#dfe9ff'); g.poly([[x - 30, 40], [x + 30, 40], [x < 200 ? x + 170 : x - 60, 420], [x < 200 ? x + 60 : x - 170, 420]], 'rgba(255,255,255,.05)'); }
      for (let i = 0; i < 9; i++) g.rect(-10, 400 + i * 46, 470, 46, 0, i % 2 ? '#2f9e4f' : '#37ad59'); g.line(-10, 402, 460, 402, '#fff', 4); g.poly([[20, 402], [430, 402], [520, 640], [-70, 640]], null, 'rgba(255,255,255,.7)', 4); g.oval(225, 668, 9, 4, '#fff');
      for (let x = L; x <= RR; x += 18) g.line(x, TP, x + (225 - x) * .08, BT, 'rgba(255,255,255,.28)', 1.3); for (let y = TP; y <= BT; y += 18) g.line(L, y, RR, y, 'rgba(255,255,255,.28)', 1.3); g.line(L, BT, L, TP, '#fff', 9); g.line(RR, BT, RR, TP, '#fff', 9); g.line(L, TP, RR, TP, '#fff', 9);
      const lean = g.clamp((kx - 225) / 130, -1, 1), up = phase === 'fly' || phase === 'end'; c.save(); c.translate(kx, ky); c.rotate(lean * 1.15); g.line(-8, 14, -11, 34, '#1b1b24', 9); g.line(8, 14, 11, 34, '#1b1b24', 9); g.rect(-16, -20, 32, 38, 9, '#ff7a2f'); const h = up ? -44 : -4 + Math.sin(g.t * 6) * 4; g.line(-14, -13, -27, h, '#ff7a2f', 9); g.line(14, -13, 27, h, '#ff7a2f', 9); g.circ(-27, h, 9, '#fff'); g.circ(27, h, 9, '#fff'); g.circ(0, -31, 12, '#8a5a3c'); g.rect(-12, -44, 24, 9, 5, '#22160f'); c.restore();
      if (phase === 'x' || phase === 'y') { if (phase === 'y') g.line(ax, TP - 60, ax, BT + 8, 'rgba(255,225,74,.5)', 3); else g.line(ax, 300, ax, 330, '#ffe14a', 4); g.circ(ax, phase === 'x' ? 316 : ay, 20, null, '#ffe14a', 5); g.circ(ax, phase === 'x' ? 316 : ay, 4, '#ffe14a'); g.text(phase === 'x' ? 'Tap to aim' : 'Tap to shoot', 225, 745, 26); }
      let bx = 225, by = 660, r = 24; if (ball) { const k = Math.min(1, ball.t); bx = 225 + (ax - 225) * k; by = 660 + (ay - 660) * k - Math.sin(k * 3.14) * 40; r = 24 - 11 * k; } g.oval(bx, ball ? Math.max(by + r, 420) : 684, r, r * .3, 'rgba(0,0,0,.3)'); g.circ(bx, by, r, '#fff', '#22222b', 2); for (let i = 0; i < 5; i++) { const a = i * 1.257 + (ball ? ball.t * 9 : 0); g.circ(bx + Math.cos(a) * r * .68, by + Math.sin(a) * r * .68, r * .2, '#22222b'); } g.circ(bx, by, r * .27, '#22222b'); if (phase === 'end' && res) g.text(res, 225, 545, 36, res.includes('+') ? '#ffe14a' : '#ff9a9a', 'center', 'rgba(0,0,0,.5)');
    },
  };
});
