// Pancake Panic: drop pancakes on a stack that really leans. Balance the centre of mass or the breakfast falls over.
KA.run(g => {
  const PW = 170, PH = 26, BASE = 690; let st, cur, fall, cam, tilt, vt, lean, speed, dead, drops;
  const next = () => { cur = { x: g.pick([70, 380]), dir: 1, w: Math.max(96, PW - st.length * 1.6), hue: g.rnd(-8, 8) }; cur.dir = cur.x < 200 ? 1 : -1; };
  const com = () => st.length ? st.reduce((s, p) => s + p.x, 0) / st.length : 0;
  const topY = () => BASE - st.length * PH;
  function cake(x, y, w, hue, syrup, rot = 0) {
    const c = g.c; c.save(); c.translate(x, y); c.rotate(rot); g.rect(-w / 2, -PH / 2, w, PH, 13, `hsl(${32 + hue} 72% 50%)`); g.rect(-w / 2 + 3, -PH / 2 + 9, w - 6, 8, 4, `hsl(${40 + hue} 88% 74%)`);
    if (syrup) { g.rect(-w / 2 + 12, -PH / 2 - 4, w - 24, 9, 5, '#8c3b12'); for (const k of [-.3, .05, .32]) g.rect(k * w, -PH / 2, 9, 17 + k * 12, 5, '#8c3b12'); } c.restore();
  }
  return {
    init() { st = []; fall = null; cam = 0; tilt = 0; vt = 0; lean = 0; speed = 190; dead = 0; drops = []; g.lives = 3; next(); },
    tap() { if (!cur || dead) return; fall = { ...cur, y: 150 - cam, vy: 60 }; cur = null; g.sfx('whoosh'); },
    update(dt) {
      if (dead) { dead += dt; for (const p of drops) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 1100 * dt; p.r += p.vr * dt; } if (dead > 1.1) g.end('The stack fell over'); return; }
      const sway = tilt * st.length * 2.2;
      if (cur) { cur.x += cur.dir * speed * dt; if (cur.x < 60 || cur.x > 390) { cur.dir *= -1; cur.x = g.clamp(cur.x, 60, 390); } }
      if (fall) {
        fall.vy += 1900 * dt; fall.y += fall.vy * dt; const ty = topY() - PH / 2;
        if (fall.y >= ty && !fall.miss) {
          const top = st[st.length - 1], off = fall.x - 225 - sway, rel = off - (top ? top.x : 0);
          if (Math.abs(rel) > fall.w * .52) { fall.miss = 1; if (g.lose(fall.x, ty + cam, 'Splat!')) return; }
          else {
            const good = Math.abs(rel) < 8; st.push({ x: good && top ? top.x : off, w: fall.w, hue: fall.hue, syrup: good && st.length > 0 }); vt += rel * .004; g.score += good && st.length > 1 ? 3 : 1; g.sfx(good ? 'good' : 'thud', st.length); g.burst(fall.x, ty + cam, good ? ['#ffb52e', '#8c3b12'] : ['#f4d9a4'], good ? 18 : 7, 150);
            if (good && st.length > 1) { g.float('Perfect +3', fall.x, ty + cam - 20, '#ffe14a'); const m = com(); for (const p of st) p.x -= m * .18; } fall = null; speed = Math.min(430, speed + 6.5); next();
          }
        } else if (fall.y > 900 - cam) { fall = null; next(); }
      }
      lean = com() / 62; const want = lean * .16 + Math.sin(g.t * 1.7) * .012 * Math.min(1, st.length / 12); vt += (want - tilt) * 26 * dt; vt *= .06 ** dt; tilt += vt * dt; cam = g.lerp(cam, Math.max(0, st.length * PH - 330), 1 - .02 ** dt);
      if (Math.abs(lean) > 1) { dead = .01; g.sfx('boom'); g.shake(12); drops = st.map((p, i) => ({ ...p, x: 225 + p.x + tilt * i * 2.2, y: BASE - i * PH - PH / 2, vx: Math.sign(lean) * (30 + i * 14), vy: -60, r: 0, vr: Math.sign(lean) * g.rnd(.5, 4) })); cur = null; }
      g.hud(st.length + ' high');
    },
    draw() {
      g.bg('#ffcf7a', '#ff9a5c'); g.circ(350, 150 + cam * .15, 60, 'rgba(255,255,255,.5)'); for (let i = 0; i < 9; i++) g.rect(-20 + i * 56, -10, 28, 60, 0, i % 2 ? '#fff4df' : '#e5484d'); for (let i = 0; i < 9; i++) g.circ(-6 + i * 56 + 14, 50, 14, i % 2 ? '#fff4df' : '#e5484d');
      const c = g.c; c.save(); c.translate(0, cam); g.rect(-30, BASE + 22, 520, 200, 0, '#7b4429'); g.rect(-30, BASE + 22, 520, 14, 0, '#a5613c'); g.oval(225, BASE + 14, 150, 16, '#dfe9f2'); g.oval(225, BASE + 8, 120, 10, '#f8fcff');
      if (!dead) st.forEach((p, i) => cake(225 + p.x + tilt * i * 2.2, BASE - i * PH - PH / 2, p.w, p.hue, p.syrup, tilt * .35)); else drops.forEach(p => cake(p.x, p.y, p.w, p.hue, p.syrup, p.r));
      if (fall) cake(fall.x, fall.y, fall.w, fall.hue); c.restore();
      if (cur) { g.line(cur.x + 78, 172, cur.x + 190, 130, '#4a3a35', 10); g.rect(cur.x - 88, 164, 176, 8, 4, '#4a3a35'); cake(cur.x, 150, cur.w, cur.hue); }
      const m = g.clamp(lean, -1, 1), hot = Math.abs(m) > .65; g.rect(115, 742, 220, 26, 13, '#fff4df'); g.rect(203, 746, 44, 18, 9, '#8fd694'); g.circ(225 + m * 98, 755, 14, hot ? '#e5484d' : '#4a3a35'); g.text('Balance', 225, 784, 14, '#5c2f17');
    },
  };
});
