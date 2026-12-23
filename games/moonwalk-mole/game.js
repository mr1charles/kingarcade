// Moonwalk Mole: tap to flip gravity. Floor becomes ceiling. One spike ends the trip.
KA.run(g => {
  const TOP = 190, BOT = 640, X = 120; let y, vy, grav, obs, sp, trail, gems, dist, got, close;
  const seg = () => { const last = obs.length ? obs[obs.length - 1] : { x: 380, w: 0, side: 1 }, gapT = Math.max(.62, 1.15 - g.t * .008), x = last.x + last.w + sp * g.rnd(gapT, gapT + .45), r = Math.random(), side = Math.random() < .62 ? -last.side : last.side; if (r < .22 && g.t > 12) obs.push({ x, w: 34, side, h: g.rnd(150, 235), kind: 'pillar' }); else obs.push({ x, w: 34 * (1 + Math.random() * (g.t > 20 ? 3 : 2) | 0), side, h: 42, kind: 'spike' }); if (Math.random() < .6) { const o = obs[obs.length - 1]; gems.push({ x: x + o.w / 2, y: side > 0 ? TOP + 30 : BOT - 30 }); } };
  return {
    init() { y = BOT - 20; vy = 0; grav = 1; obs = []; gems = []; sp = 255; trail = []; dist = 0; got = 0; close = 0; while ((obs[obs.length - 1]?.x ?? 0) < 1000) seg(); },
    tap() { grav *= -1; vy = grav * 170; g.sfx('jump'); g.burst(X, y, ['#8fe9ff', '#fff'], 7, 120); },
    update(dt) {
      sp = Math.min(520, 255 + g.t * 4.6); dist += sp * dt; vy += grav * 2300 * dt; y += vy * dt; if (y > BOT - 20) { if (vy > 300) g.sfx('thud'); y = BOT - 20; vy = 0; } if (y < TOP + 20) { if (vy < -300) g.sfx('thud'); y = TOP + 20; vy = 0; } for (const o of obs) o.x -= sp * dt; for (const q of gems) q.x -= sp * dt; if (obs[0].x < -200) obs.shift(); while (obs[obs.length - 1].x < 900) seg(); trail.unshift(y); trail.length = Math.min(trail.length, 60);
      for (const o of obs) if (X + 11 > o.x && X - 11 < o.x + o.w) { const edge = o.side > 0 ? BOT - o.h : TOP + o.h; if (o.side > 0 ? y + 12 > edge : y - 12 < edge) { g.burst(X, y, ['#8fe9ff', '#ffd23f', '#fff'], 34, 340); return g.end(o.kind === 'spike' ? 'Poked by a crystal' : 'Flat against a pillar'); } }
      gems = gems.filter(q => { if (Math.hypot(q.x - X, q.y - y) < 32) { got++; g.sfx('coin'); g.burst(q.x, q.y, '#ffd23f', 8); return false; } return q.x > -30; }); g.score = dist / 50 + got * 5; g.hud('Cheese ' + got);
    },
    draw() {
      const c = g.c; g.bg('#0a0d2b', '#1b1147'); for (let i = 0; i < 50; i++) { const d = i % 3 + 1; g.circ(((i * 89 - dist * .03 * d) % 470 + 470) % 470 - 10, i * 157 % 800, d * .8, 'rgba(255,255,255,.7)'); } g.circ(330, 400, 90, '#2a5fae'); g.oval(310, 380, 40, 22, '#5fc48a', .4); g.oval(362, 430, 26, 14, '#5fc48a', -.3); g.circ(330, 400, 90, null, 'rgba(143,233,255,.35)', 8);
      g.rect(-20, BOT, 500, 200, 0, '#8b86b8'); g.rect(-20, BOT, 500, 10, 0, '#d9d5ff'); g.rect(-20, -20, 500, TOP + 20, 0, '#8b86b8'); g.rect(-20, TOP - 10, 500, 10, 0, '#d9d5ff'); for (let i = 0; i < 8; i++) { const x = ((i * 74 - dist) % 592 + 592) % 592 - 70; g.oval(x, BOT + 50 + i % 3 * 32, 24, 9, '#716ba3'); g.oval(x + 20, TOP - 45 - i % 3 * 34, 22, 8, '#716ba3'); }
      for (const o of obs) if (o.x < 480) { if (o.kind === 'spike') for (let i = 0; i < o.w / 34; i++) { const x = o.x + i * 34, b = o.side > 0 ? BOT : TOP, t = b - o.side * o.h; g.poly([[x, b], [x + 17, t], [x + 34, b]], '#ff4fa0'); g.poly([[x + 17, t], [x + 34, b], [x + 20, b]], '#b8246e'); } else { const yy = o.side > 0 ? BOT - o.h : TOP; g.rect(o.x, yy, o.w, o.h, 4, '#ff4fa0'); g.rect(o.x + o.w - 11, yy, 11, o.h, 4, '#b8246e'); } }
      for (const q of gems) g.poly([[q.x - 13, q.y + 8], [q.x + 13, q.y - 6], [q.x + 13, q.y + 10]], '#ffd23f', '#fff3b0', 2); for (let i = 6; i < trail.length; i += 7) { c.globalAlpha = .28 * (1 - i / 60); g.circ(X - i * sp / 120, trail[i], 13, '#8fe9ff'); } c.globalAlpha = 1;
      c.save(); c.translate(X, y); c.scale(1, grav); c.rotate(g.clamp(vy * grav / 3000, -.3, .3)); const s = Math.sin(dist / 13) * 7; if (!vy) { g.line(-6, 10, -6 + s, 20, '#5b3d2e', 6); g.line(6, 10, 6 - s, 20, '#5b3d2e', 6); } g.rect(-24, -9, 13, 22, 4, '#c9c6e8'); g.oval(0, 2, 17, 16, '#7a5340'); g.circ(5, -8, 18, 'rgba(190,240,255,.35)', '#e6f8ff', 3); g.circ(5, -7, 12, '#7a5340'); g.circ(17, -5, 4.5, '#ff8fb5'); g.circ(9, -10, 2.4, '#111'); c.restore();
    },
  };
});
