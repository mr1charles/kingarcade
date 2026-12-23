// Rooftop Goose: run, jump, hold to glide. Steal bread. Do not fall between the roofs.
KA.run(g => {
  const GX = 110; let y, vy, air, jumps, roofs, bread, sp, far, flap, glide, dist, crumbs, puff;
  const roof = (x, first) => { const w = first ? 700 : g.rnd(210, 420) - Math.min(90, g.t), top = first ? 560 : g.clamp(roofs[roofs.length - 1].top + g.rnd(-95, 95), 400, 660), r = { x, w, top, col: g.pick(['#3b2a5e', '#2b3a6b', '#4a2752', '#23405e']), ch: [] }; if (!first && w > 250 && Math.random() < Math.min(.7, .25 + g.t * .01)) r.ch.push({ x: g.rnd(110, w - 80), h: g.rnd(34, 62) }); if (Math.random() < .75) { const n = 3 + Math.random() * 3 | 0, sx = g.rnd(20, Math.max(30, w - n * 34)); for (let i = 0; i < n; i++) bread.push({ x: x + sx + i * 34, y: top - 60 - Math.sin(i / (n - 1) * 3.14) * 60 }); } roofs.push(r); };
  return {
    init() { y = 560; vy = 0; air = false; jumps = 0; roofs = []; bread = []; sp = 250; flap = 0; glide = false; dist = 0; crumbs = 0; puff = 0; roof(-60, true); while (roofs[roofs.length - 1].x < 900) { const l = roofs[roofs.length - 1]; roof(l.x + l.w + g.rnd(70, 110)); } far = Array.from({ length: 9 }, (_, i) => ({ x: i * 70, h: g.rnd(120, 320) })); },
    tap() { if (jumps < 2) { vy = jumps ? -560 : -690; jumps++; air = true; g.sfx('jump'); flap = 1; } glide = true; }, up() { glide = false; if (vy < -260) vy = -260; },
    update(dt) {
      sp = Math.min(560, 250 + g.t * 5.2); dist += sp * dt; const dx = sp * dt; for (const r of roofs) r.x -= dx; for (const b of bread) b.x -= dx; for (const f of far) { f.x -= dx * .18; if (f.x < -80) { f.x += 630; f.h = g.rnd(120, 320); } }
      if (roofs[0].x + roofs[0].w < -60) roofs.shift(); const l = roofs[roofs.length - 1]; if (l.x + l.w < 900) roof(l.x + l.w + g.rnd(80, 120 + sp * .19)); flap = Math.max(0, flap - dt * 2);
      const old = y; vy += (glide && vy > 0 ? 520 : 1750) * dt; if (glide && vy > 170) vy = 170; y += vy * dt; let on = false;
      for (const r of roofs) if (GX + 16 > r.x && GX - 16 < r.x + r.w) { if (old <= r.top + 6 && y >= r.top && vy >= 0) { y = r.top; vy = 0; on = true; if (air && puff <= 0) { g.sfx('thud'); g.burst(GX, y, '#d9d2ee', 6, 90); puff = .2; } } else if (y > r.top + 8) return g.end('Bonk! Into the wall');
        for (const k of r.ch) { const kx = r.x + k.x; if (GX + 15 > kx && GX - 15 < kx + 38 && y > r.top - k.h + 6) { if (old <= r.top - k.h + 12 && vy >= 0) { y = r.top - k.h; vy = 0; on = true; } else return g.end('Hit a chimney'); } } }
      puff -= dt; air = !on; if (on) jumps = 0; else if (jumps === 0) jumps = 1; if (y > 860) return g.end('Fell between the roofs');
      bread = bread.filter(b => { if (Math.hypot(b.x - GX, b.y - (y - 26)) < 36) { crumbs++; g.sfx('coin'); g.burst(b.x, b.y, ['#ffd98a', '#c98436'], 6, 120); return false; } return b.x > -40; }); g.score = dist / 40 + crumbs * 5; g.hud('Bread ' + crumbs);
    },
    draw() {
      const c = g.c; g.bg('#241a52', '#ff7a68'); g.circ(330, 170, 58, '#ffe9b0'); g.circ(310, 158, 10, '#f3d48c'); g.circ(345, 188, 7, '#f3d48c'); for (let i = 0; i < 30; i++) g.circ(i * 97 % 450, i * 53 % 300, 1.4, 'rgba(255,255,255,.7)');
      for (const f of far) { g.rect(f.x, 800 - f.h - 180, 64, 500, 0, '#4b2f73'); for (let k = 0; k < 6; k++) if ((k + f.h | 0) % 3) g.rect(f.x + 12 + k % 2 * 24, 640 - f.h + (k / 2 | 0) * 34, 12, 16, 0, '#ffc66b'); }
      for (const r of roofs) { g.rect(r.x, r.top, r.w, 420, 0, r.col); g.rect(r.x - 6, r.top, r.w + 12, 16, 3, '#ffb199'); for (let i = 0; i * 54 + 40 < r.w - 20; i++) for (let j = 0; j < 4; j++) g.rect(r.x + 22 + i * 54, r.top + 44 + j * 62, 24, 34, 2, (i * 7 + j * 3) % 4 ? 'rgba(0,0,0,.25)' : '#ffd67a'); for (const k of r.ch) { g.rect(r.x + k.x, r.top - k.h, 38, k.h, 2, '#c4483f'); g.rect(r.x + k.x - 5, r.top - k.h, 48, 11, 2, '#7d2630'); } }
      for (const b of bread) { g.oval(b.x, b.y, 13, 9, '#c98436', -.3); g.oval(b.x, b.y - 2, 10, 5, '#ffd98a', -.3); }
      c.save(); c.translate(GX, y); c.rotate(g.clamp(vy / 2600, -.25, .25)); const s = Math.sin(dist / 14); if (!air) { g.line(-4, -12, -4 + s * 10, 0, '#ff8a1f', 5); g.line(6, -12, 6 - s * 10, 0, '#ff8a1f', 5); } else { g.line(-6, -12, -16, -4, '#ff8a1f', 5); g.line(4, -12, -4, -3, '#ff8a1f', 5); }
      g.oval(0, -26, 27, 17, '#fff'); g.poly([[-20, -32], [-42, -40], [-22, -20]], '#fff'); g.line(18, -30, 26, -58, '#fff', 12); g.circ(28, -62, 10, '#fff'); g.poly([[36, -66], [54, -60], [36, -56]], '#ff8a1f'); g.circ(31, -65, 2.4, '#1b1430'); g.rect(17, -45, 15, 7, 3, '#ff4fa0');
      const w = glide && air ? -30 + Math.sin(g.t * 9) * 6 : flap * -34; c.beginPath(); c.moveTo(8, -32); c.quadraticCurveTo(-10, -30 + w, -34, -28 + w * .8); c.quadraticCurveTo(-14, -14, 8, -20); c.fillStyle = '#dcd5f2'; c.fill(); c.restore();
    },
  };
});
