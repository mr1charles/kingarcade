// Pawn Storm: chess pieces march by themselves and capture the way they do in real chess. You choose what to send and where.
KA.run(g => {
  const C = 6, R = 9, S = 66, OX = 27, OY = 74, K = [['P', 1], ['N', 3], ['B', 3], ['R', 5]], VAL = { P: 1, N: 3, B: 3, R: 5 };
  let P, mana, foe, sel, beat, wave, my, his, msg, msgT, turn;
  const at = (x, y) => P.find(p => p.x === x && p.y === y && !p.dead), ok = (x, y) => x >= 0 && x < C && y >= 0 && y < R;
  function moves(p) {           // [x, y, isCapture]; side 1 walks up the board, side -1 walks down
    const f = -p.s, out = [], add = (x, y, cap = true, quiet = true) => { if (!ok(x, y)) return false; const q = at(x, y); if (q) { if (q.s !== p.s && cap) out.push([x, y, q]); return false; } if (quiet) out.push([x, y, null]); return true; };
    if (p.k === 'P') { add(p.x, p.y + f, false); add(p.x - 1, p.y + f, true, false); add(p.x + 1, p.y + f, true, false); }
    if (p.k === 'N') for (const [a, b] of [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [-1, -2], [2, -1], [-2, -1]]) add(p.x + a, p.y + b);
    if (p.k === 'B') for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) for (let i = 1; i < 4 && add(p.x + a * i, p.y + b * i); i++);
    if (p.k === 'R') for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) for (let i = 1; i < 4 && add(p.x + a * i, p.y + b * i); i++);
    return out;
  }
  const risk = (p, x, y) => P.some(q => !q.dead && q.s !== p.s && moves({ ...q }).some(m => m[0] === x && m[1] === y)) ? VAL[p.k] : 0;
  function act(p) {
    if (p.dead) return; const home = p.s > 0 ? 0 : R - 1; if (p.y === home) { p.dead = 1; if (p.s > 0) { his--; g.score += 25; g.sfx('win'); g.burst(px(p.x), 60, '#ffd23f', 20); g.float('Breakthrough! +25', 225, 130, '#ffe14a', 22); } else { my--; g.lives = my; g.sfx('bad'); g.shake(10); g.burst(px(p.x), OY + R * S, '#ff6b6b', 20); } return; }
    let best, bs = -1e9; for (const m of moves(p)) { const fwd = (m[1] - p.y) * -p.s; let s = fwd * 1.1 + (m[2] ? 4 + VAL[m[2].k] * 3 : 0) - (p.k === 'P' ? 0 : risk(p, m[0], m[1]) * .8) + Math.random() * .4; if (!m[2] && fwd <= 0) s -= 3; if (s > bs) { bs = s; best = m; } }
    if (!best || !best[2] && bs < -1.5) return; if (best[2]) { best[2].dead = 1; g.burst(px(best[0]), py(best[1]), p.s > 0 ? '#ffd23f' : '#ff6b6b', 12, 170); g.sfx('thud'); if (p.s > 0) { g.score += VAL[best[2].k] * 5; g.float('+' + VAL[best[2].k] * 5, px(best[0]), py(best[1]) - 20, '#ffe14a', 18); } } p.x = best[0]; p.y = best[1];
  }
  const px = x => OX + x * S + S / 2, py = y => OY + y * S + S / 2, put = (k, x, s) => P.push({ k, x, y: s > 0 ? R - 1 : 0, s, dx: px(x), dy: s > 0 ? 720 : 30, born: g.t });
  function newWave() { P = []; mana = 5; foe = 2 + wave * .5; his = 3; beat = 0; turn = 1; msg = 'Wave ' + wave; msgT = 1.4; }
  function glyph(k, x, y, s, a, b) {
    const c = g.c; c.save(); c.translate(x, y); c.scale(s, s); g.oval(0, 22, 17, 5, 'rgba(0,0,0,.3)'); c.lineJoin = 'round'; const sh = p => g.poly(p, a, b, 2.5);
    if (k === 'P') { sh([[-14, 20], [14, 20], [7, 0], [-7, 0]]); g.circ(0, -8, 9.5, a, b, 2.5); } if (k === 'R') sh([[-15, 20], [15, 20], [10, -6], [14, -8], [14, -21], [7, -21], [7, -15], [3, -15], [3, -21], [-3, -21], [-3, -15], [-7, -15], [-7, -21], [-14, -21], [-14, -8], [-10, -6]]);
    if (k === 'B') { sh([[-14, 20], [14, 20], [6, 4], [-6, 4]]); g.c.beginPath(); c.moveTo(0, -23); c.quadraticCurveTo(16, -6, 7, 6); c.lineTo(-7, 6); c.quadraticCurveTo(-16, -6, 0, -23); c.fillStyle = a; c.fill(); c.strokeStyle = b; c.lineWidth = 2.5; c.stroke(); g.line(1, -12, 7, -5, b, 2.5); g.circ(0, -24, 3, a, b, 2); }
    if (k === 'N') { sh([[-13, 20], [14, 20], [12, 2], [8, -14], [1, -23], [-2, -16], [-14, -5], [-13, 2], [-7, 3], [-1, -1], [-9, 10]]); g.circ(-2, -9, 2, b); } c.restore();
  }
  return {
    init() { wave = 1; my = 3; g.lives = 3; sel = 0; P = []; newWave(); },
    tap(x, y) { if (y > 684) { const i = g.clamp((x - 15) / 105 | 0, 0, 3); sel = i; g.sfx('tick'); return; } if (y > OY) this.send(g.clamp((x - OX) / S | 0, 0, C - 1)); },
    send(col) { const [k, cost] = K[sel]; if (mana < cost) { g.float('Need ' + cost + ' energy', 225, 640, '#ff9a9a', 20); g.sfx('bad'); return; } if (at(col, R - 1)) { g.float('Square is taken', 225, 640, '#ff9a9a', 20); return; } mana -= cost; put(k, col, 1); g.sfx('jump'); },
    key(k) { if (k >= '1' && k <= '4') sel = +k - 1; if (k === 'left') sel = (sel + 3) % 4; if (k === 'right') sel = (sel + 1) % 4; if (k === 'space' || k === 'enter') { const open = [0, 1, 2, 3, 4, 5].filter(i => !at(i, R - 1)); if (open.length) this.send(g.pick(open)); } },
    update(dt) {
      for (const p of P) { p.dx += (px(p.x) - p.dx) * (1 - .00002 ** dt); p.dy += (py(p.y) - p.dy) * (1 - .00002 ** dt); } msgT -= dt; mana = Math.min(10, mana + dt * .95); foe = Math.min(10, foe + dt * (.62 + wave * .1)); beat += dt;
      if (beat > .52) { beat = 0; turn = -turn; const L = P.filter(p => p.s === turn && !p.dead && g.t - p.born > .3).sort((a, b) => (a.y - b.y) * turn); for (const p of L) act(p); P = P.filter(p => !p.dead); if (my <= 0) return g.end('Your castle fell'); if (his <= 0) { g.score += wave * 50; g.float('Castle taken! +' + wave * 50, 225, 330, '#ffe14a', 28); g.sfx('win'); if (my < 3) { my++; g.lives = my; } wave++; newWave(); return; } }
      if (foe > 1 && Math.random() < dt * (.8 + wave * .12)) { const can = K.filter(k => k[1] <= foe), [k, cost] = can[Math.random() ** .7 * can.length | 0]; let col = Math.random() * C | 0; const threat = P.filter(p => p.s > 0).sort((a, b) => a.y - b.y)[0]; if (threat && threat.y < 5 && Math.random() < .35 + wave * .07) col = g.clamp(threat.x + (k === 'P' ? g.pick([-1, 1]) : 0), 0, C - 1); if (!at(col, 0)) { foe -= cost; put(k, col, -1); } } g.hud('Wave ' + wave + '  Castle ' + '♜'.repeat(Math.max(0, his)));
    },
    draw() {
      g.bg('#2a1f4d', '#140f29'); for (let i = 0; i < C; i++) { g.rect(OX + i * S + 8, 34, S - 16, 40, 4, '#8f3049'); g.rect(OX + i * S + 14, 24, 12, 14, 2, '#8f3049'); g.rect(OX + i * S + 40, 24, 12, 14, 2, '#8f3049'); } g.rect(OX - 8, OY - 8, C * S + 16, R * S + 16, 10, '#3d2f6b'); for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) g.rect(OX + x * S, OY + y * S, S, S, 0, (x + y) % 2 ? '#5d7f9c' : '#e9e0c9'); g.rect(OX, OY + (R - 1) * S, C * S, S, 0, `rgba(255,210,63,${.2 + .1 * Math.sin(g.t * 4)})`); g.rect(OX, OY, C * S, S, 0, 'rgba(229,72,77,.22)');
      for (const p of P) glyph(p.k, p.dx, p.dy, 1.12, p.s > 0 ? '#fffaf0' : '#3a1a2a', p.s > 0 ? '#c98a12' : '#ff6b6b');
      K.forEach(([k, cost], i) => { const x = 15 + i * 106, on = mana >= cost; g.rect(x, 700, 100, 86, 14, sel === i ? '#ffd23f' : '#3d2f6b', sel === i ? '#fff' : null, 3); g.c.globalAlpha = on ? 1 : .4; glyph(k, x + 38, 740, 1.1, sel === i ? '#fffaf0' : '#e9e0c9', sel === i ? '#7a4d00' : '#1b1433'); g.text(cost, x + 78, 742, 24, sel === i ? '#4a2f00' : '#7ed0ff'); g.c.globalAlpha = 1; });
      g.rect(15, 676, 420, 16, 8, '#0e0a1f'); g.rect(17, 678, 416 * mana / 10, 12, 6, '#7ed0ff'); for (let i = 1; i < 10; i++) g.line(17 + i * 41.6, 678, 17 + i * 41.6, 690, 'rgba(0,0,0,.35)', 2); if (msgT > 0) { g.rect(0, 300, 450, 90, 0, 'rgba(20,15,41,.8)'); g.text(msg, 225, 345, 40, '#ffe14a'); } else if (g.t < 6) g.text('Tap a column to send a piece', 225, 640, 18, '#ffe14a', 'center', '#140f29');
    },
  };
});
