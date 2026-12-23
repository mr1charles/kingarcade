// Ring Thief: a raccoon circles a museum ring. Tap when it is over the gem; it turns round and speeds up.
KA.run(g => {
  const X = 225, Y = 400, R = 150, COL = ['#ff4fa0', '#19d3c5', '#ffd23f', '#ff7a2f', '#9b7bff'];
  let a, dir, gem, wide, speed, level, combo, flash;
  const diff = () => { let d = (gem - a) * dir % 6.2832; if (d < -3.1416) d += 6.2832; if (d > 3.1416) d -= 6.2832; return d; };
  const place = () => { gem = a + dir * g.rnd(1.1, 3); };
  function tap() {
    const d = Math.abs(diff());
    if (d < wide) {
      const perfect = d < wide * .3; combo = perfect ? combo + 1 : 0; g.score += perfect ? 2 : 1; g.sfx('good', Math.min(combo * 2, 16));
      const x = X + Math.cos(gem) * R, y = Y + Math.sin(gem) * R; g.burst(x, y, [COL[level % 5], '#fff'], 16); g.float(perfect ? 'Perfect +2' : '+1', x, y - 24, perfect ? '#ffe14a' : '#fff');
      dir *= -1; speed = Math.min(5.4, speed + .055); flash = 1; place(); if (g.score >= (level + 1) * 12) { level++; wide = Math.max(.15, wide - .025); g.sfx('win'); g.float('Room ' + (level + 1), X, 170, '#ffe14a', 34); }
    } else { combo = 0; if (!g.lose(X, 200, 'Alarm! Too early')) { dir *= -1; place(); } }
  }
  return {
    init() { a = -1.57; dir = 1; speed = 1.9; wide = .3; level = 0; combo = 0; flash = 0; g.lives = 3; place(); }, tap,
    update(dt) { a += dir * speed * dt; flash = Math.max(0, flash - dt * 3); if (diff() < -wide - .05) { combo = 0; if (!g.lose(X, 200, 'You walked past it')) place(); } g.hud('Room ' + (level + 1)); },
    draw() {
      const col = COL[level % 5]; g.bg('#1d1230', '#0c0716'); for (let i = 0; i < 6; i++) g.rect(-10 + i * 92, 0, 6, 800, 0, 'rgba(255,255,255,.03)');
      g.poly([[225, -40], [20, 640], [430, 640]], 'rgba(255,240,190,.06)'); g.oval(X, 660, 190, 40, 'rgba(0,0,0,.45)');
      g.circ(X, Y, R + 34, '#2b1c45'); g.circ(X, Y, R + 34, null, '#432d69', 4); g.circ(X, Y, R - 34, '#140b24'); for (let i = 0; i < 48; i++) { const t = i * .1309; g.line(X + Math.cos(t) * (R + 24), Y + Math.sin(t) * (R + 24), X + Math.cos(t) * (R + 30), Y + Math.sin(t) * (R + 30), '#6a4b9c', 2); }
      const c = g.c; c.beginPath(); c.arc(X, Y, R, gem - wide, gem + wide); c.strokeStyle = col; c.globalAlpha = .35; c.lineWidth = 50; c.lineCap = 'round'; c.stroke(); c.globalAlpha = 1;
      const gx = X + Math.cos(gem) * R, gy = Y + Math.sin(gem) * R, s = 17 + Math.sin(g.t * 6) * 2; g.poly([[gx - s, gy - 5], [gx - s * .55, gy - s * .8], [gx + s * .55, gy - s * .8], [gx + s, gy - 5], [gx, gy + s]], col, '#fff', 2.5); g.line(gx - s, gy - 5, gx + s, gy - 5, '#fff', 2);
      g.circ(X, Y, 78 + flash * 8, '#21143a', col, 4); g.text(g.score, X, Y + 4, 64, '#fff');
      c.save(); c.translate(X + Math.cos(a) * R, Y + Math.sin(a) * R); c.rotate(a + (dir > 0 ? 3.1416 : 0)); c.scale(1, 1);   // raccoon, facing along the ring
      for (let i = 0; i < 5; i++) g.oval(0, 24 + i * 7, 9 - i * .6, 5, i % 2 ? '#3a3542' : '#9a93a8'); g.oval(0, 6, 17, 21, '#8d869b'); g.circ(-11, -20, 7, '#5d5669'); g.circ(11, -20, 7, '#5d5669'); g.circ(0, -10, 16, '#b3acc0'); g.oval(-7, -13, 7, 5, '#2b2633', -.3); g.oval(7, -13, 7, 5, '#2b2633', .3); g.circ(-6, -14, 2.4, '#fff'); g.circ(6, -14, 2.4, '#fff'); g.circ(0, -24, 3, '#17131d'); c.restore();
      if (combo > 1) g.text('Perfect ×' + combo, X, 690, 26, '#ffe14a');
    },
  };
});
