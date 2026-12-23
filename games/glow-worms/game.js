// Glow Worms: eat light, grow, and make the other worms bump into you. Hold to dash (it costs length).
KA.run(g => {
  const AR = 1100, NAMES = ['Noodle', 'Sir Wiggles', 'Beans', 'Zip', 'Mochi', 'Tango', 'Pickle', 'Dot'], COL = ['#ffd23f', '#ff4fa0', '#19d3c5', '#ff7a2f', '#9b7bff', '#7ee05a', '#5fb4ff', '#ff6b6b'];
  let me, bots, food, aim, spin;
  const worm = (x, y, col, name, len) => ({ x, y, a: g.rnd(0, 6.28), col, name, len, path: [], want: 0, think: 0, dash: false });
  const spawn = i => { let x, y; do { const a = g.rnd(0, 6.28), r = g.rnd(300, AR - 120); x = Math.cos(a) * r; y = Math.sin(a) * r; } while (me && Math.hypot(x - me.x, y - me.y) < 420); return worm(x, y, COL[1 + i % 7], NAMES[i % 8], g.rnd(12, 30 + Math.min(60, g.t))); };
  const crumb = (x, y, v = 1, col) => food.push({ x, y, v, col: col || g.pick(COL) }), rad = w => 8 + Math.min(13, w.len * .07), gap = 7;
  const pt = (w, i) => w.path[Math.min(w.path.length - 1, i * 3)];
  function drive(w, dt) {
    let d = w.want - w.a; d = Math.atan2(Math.sin(d), Math.cos(d)); const turn = 4.2 - Math.min(1.6, w.len * .008); w.a += g.clamp(d, -turn * dt, turn * dt); w.dash = w.dash && w.len > 12; const v = w.dash ? 285 : 160; if (w.dash) { w.len -= 5 * dt; if (Math.random() < dt * 6) { const t = w.path[w.path.length - 1]; if (t) crumb(t[0], t[1], 1, w.col); } }
    w.x += Math.cos(w.a) * v * dt; w.y += Math.sin(w.a) * v * dt; w.acc = (w.acc || 0) + v * dt; while (w.acc > gap / 3 * 1.6) { w.acc -= gap / 3 * 1.6; w.path.unshift([w.x, w.y]); } w.path.length = Math.min(w.path.length, Math.ceil(w.len) * 3);
    const r = rad(w) + 13; food = food.filter(f => { if (Math.abs(f.x - w.x) < r && Math.abs(f.y - w.y) < r) { w.len += f.v * .55; if (w === me) { g.sfx('tick', (g.score / 4 | 0) % 14); g.score += f.v; } return false; } return true; });
  }
  const hits = (w, o) => { const R = rad(w) * .75 + rad(o) * .85; if (Math.abs(w.x - o.x) > o.len * 5 + 60 || Math.abs(w.y - o.y) > o.len * 5 + 60) return false; for (let i = 0; i * 3 < o.path.length; i++) { const p = pt(o, i); if (Math.hypot(p[0] - w.x, p[1] - w.y) < R) return true; } return false; };
  const melt = w => { for (let i = 0; i * 3 < w.path.length; i += 2) { const p = pt(w, i); crumb(p[0] + g.rnd(-9, 9), p[1] + g.rnd(-9, 9), 2, w.col); } };
  return {
    init() { me = null; food = []; me = worm(0, 0, COL[0], 'You', 14); aim = 0; spin = 0; me.a = 0; me.want = 0; bots = Array.from({ length: 7 }, (_, i) => spawn(i)); for (let i = 0; i < 260; i++) { const a = g.rnd(0, 6.28), r = Math.sqrt(Math.random()) * (AR - 40); crumb(Math.cos(a) * r, Math.sin(a) * r); } },
    tap(x, y) { me.want = Math.atan2(y - 400, x - 225); me.dash = false; g.dashAt = g.t; }, move(x, y) { if (Math.hypot(x - 225, y - 400) > 14) me.want = Math.atan2(y - 400, x - 225); }, up() { me.dash = false; }, key(k) { if (k === 'space') me.dash = true; }, keyup(k) { if (k === 'space') me.dash = false; },
    update(dt) {
      const kx = (g.keys.right ? 1 : 0) - (g.keys.left ? 1 : 0), ky = (g.keys.down ? 1 : 0) - (g.keys.up ? 1 : 0); if (kx || ky) me.want = Math.atan2(ky, kx); if (g.held && g.t - g.dashAt > .28) me.dash = true; drive(me, dt);
      if (Math.hypot(me.x, me.y) > AR) { return g.end('You left the garden'); }
      for (let i = 0; i < bots.length; i++) {
        const b = bots[i]; b.think -= dt; if (b.think <= 0) { b.think = g.rnd(.12, .3); const ed = Math.hypot(b.x, b.y); let best, bd = 1e9; for (const f of food) { const d = Math.hypot(f.x - b.x, f.y - b.y) / f.v; if (d < bd) { bd = d; best = f; } } b.want = best ? Math.atan2(best.y - b.y, best.x - b.x) : b.a; if (Math.hypot(me.x - b.x, me.y - b.y) < 260 && g.t > 12 && i % 3 === 0) b.want = Math.atan2(me.y + Math.sin(me.a) * 130 - b.y, me.x + Math.cos(me.a) * 130 - b.x);
          if (ed > AR - 130) b.want = Math.atan2(-b.y, -b.x); for (const o of [me, ...bots]) if (o !== b) for (let k = 0; k * 3 < o.path.length; k += 2) { const p = pt(o, k), dx = p[0] - b.x, dy = p[1] - b.y, d = Math.hypot(dx, dy); if (d < 75 && Math.cos(Math.atan2(dy, dx) - b.a) > .2) { b.want = Math.atan2(-dy, -dx) + .5; break; } } }
        drive(b, dt); if (hits(b, me)) { melt(b); const p = Math.round(b.len); g.score += p; g.sfx('win'); g.shake(6); g.float(b.name + ' popped +' + p, 225, 300, '#ffe14a', 24); bots[i] = spawn(i); continue; } for (const o of bots) if (o !== b && hits(b, o)) { melt(b); bots[i] = spawn(i); break; }
      }
      for (const b of bots) if (hits(me, b)) { g.burst(225, 400, me.col, 30, 300); return g.end('You bumped into ' + b.name); } while (food.length < 230) { const a = g.rnd(0, 6.28), r = Math.sqrt(Math.random()) * (AR - 40); crumb(Math.cos(a) * r, Math.sin(a) * r); } g.hud('Length ' + Math.floor(me.len));
    },
    draw() {
      const c = g.c, z = Math.max(.62, 1 - me.len * .0022); g.bg('#071c1c', '#0b2a22'); c.save(); c.translate(225, 400); c.scale(z, z); c.translate(-me.x, -me.y);
      const vx = 260 / z, vy = 430 / z, G = 90; for (let x = Math.floor((me.x - vx) / G) * G; x < me.x + vx; x += G) for (let y = Math.floor((me.y - vy) / G) * G; y < me.y + vy; y += G) { const h = Math.abs(x * 7 + y * 13) % 5; g.oval(x + h * 9, y + h * 6, 16, 7, 'rgba(60,150,100,.16)', h); } g.circ(0, 0, AR, null, '#ff6b6b', 10); g.circ(0, 0, AR + 30, null, 'rgba(255,107,107,.25)', 50);
      const seen = (x, y) => Math.abs(x - me.x) < vx && Math.abs(y - me.y) < vy; for (const f of food) if (seen(f.x, f.y)) { g.circ(f.x, f.y, 5 + f.v * 1.4 + 4, f.col + '33'); g.circ(f.x, f.y, 2.5 + f.v * 1.4 + Math.sin(g.t * 5 + f.x) * .8, f.col); }
      for (const w of [...bots, me]) { const r = rad(w); for (let i = Math.ceil(w.path.length / 3) - 1; i >= 0; i--) { const p = pt(w, i); if (!p || !seen(p[0], p[1])) continue; g.circ(p[0], p[1], r, i % 4 < 2 ? w.col : w.col + 'cc'); if (i % 4 === 0) g.circ(p[0], p[1], r * .45, 'rgba(255,255,255,.55)'); } g.circ(w.x, w.y, r + 1.5, w.col); for (const s of [-1, 1]) { const ex = w.x + Math.cos(w.a + s * .65) * r * .75, ey = w.y + Math.sin(w.a + s * .65) * r * .75; g.circ(ex, ey, r * .38, '#fff'); g.circ(ex + Math.cos(w.a) * 2, ey + Math.sin(w.a) * 2, r * .2, '#111'); } if (w !== me && seen(w.x, w.y)) g.text(w.name, w.x, w.y - r - 14, 14, 'rgba(255,255,255,.75)'); }
      c.restore(); g.circ(400, 750, 36, 'rgba(0,0,0,.45)', 'rgba(255,255,255,.25)'); for (const w of [...bots, me]) g.circ(400 + w.x / AR * 34, 750 + w.y / AR * 34, w === me ? 4 : 2.5, w.col);
    },
  };
});
