// Hop Knight: a chess knight on islands that sink behind you. Visit every island.
KA.run(g => {
  const C = 5, R = 6, S = 80, OX = 25, OY = 150, MV = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]; let tiles, at, first, path, level, wait, hx, hy, hop, sunk;
  const px = i => OX + (i % C + .5) * S, py = i => OY + ((i / C | 0) + .5) * S, next = i => MV.map(([a, b]) => { const x = i % C + a, y = (i / C | 0) + b; return x >= 0 && x < C && y >= 0 && y < R ? y * C + x : -1; }).filter(j => j >= 0 && tiles.has(j));
  function make() { const want = Math.min(26, 4 + level * 2); for (let tries = 0; ; tries++) { tiles = new Set([...Array(C * R).keys()]); let c = Math.random() * C * R | 0; path = [c]; tiles.delete(c); while (path.length < want) { const o = next(c).map(j => [j, next(j).length + Math.random() * (want > 18 ? .9 : 4)]).sort((a, b) => a[1] - b[1]); if (!o.length) break; c = o[0][0]; tiles.delete(c); path.push(c); } if (path.length >= want || tries > 300) break; } first = path[0]; }
  function reset() { tiles = new Set(path); tiles.delete(first); at = first; hx = px(at); hy = py(at); hop = 1; sunk = []; wait = 0; }
  return {
    cursor: true, init() { level = 1; g.lives = 3; make(); reset(); },
    tap(x, y) { if (wait || hop < .7) return; const i = next(at).find(j => Math.hypot(px(j) - x, py(j) - y) < S * .56); if (i == null) { g.sfx('tick'); return; } sunk.push({ i: at, t: 1 }); hx = px(at); hy = py(at); at = i; tiles.delete(i); hop = 0; g.score += 1; g.sfx('jump'); if (!tiles.size) { wait = .01; const p = level * 5; g.score += p; g.float('All islands! +' + p, 225, 110, '#ffe14a', 26); g.sfx('win'); g.burst(px(i), py(i), ['#ffe14a', '#fff'], 26, 280); } else if (!next(i).length) wait = -.01; },
    update(dt) { if (hop < 1) { hop = Math.min(1, hop + dt * 3.6); if (hop === 1) g.sfx('thud'); } for (const s of sunk) s.t = Math.max(0, s.t - dt * 1.4); if (wait > 0 && (wait += dt) > 1.2) { level++; make(); reset(); } if (wait < 0 && (wait -= dt) < -1) { if (g.lose(225, 110, 'Nowhere to hop')) return; reset(); } g.hud('Sea ' + level); },
    draw() {
      g.bg('#1fa3b8', '#0d5f86'); for (let i = 0; i < 26; i++) { const x = i * 83 % 450 + Math.sin(g.t + i) * 7, y = i * 61 % 800; g.line(x, y, x + 22, y, 'rgba(255,255,255,.18)', 3); }
      const isle = (i, k = 1) => { const x = px(i), y = py(i) + (1 - k) * 18; g.c.globalAlpha = k; g.oval(x, y + 12, 35 * k + 3, 29 * k, '#bfe9e4'); g.oval(x, y + 9, 33 * k, 26 * k, '#c9954e'); g.oval(x, y, 33 * k, 26 * k, '#f3d58a'); g.oval(x, y - 3, 24 * k, 18 * k, (i % C + (i / C | 0)) % 2 ? '#6cbf5b' : '#8fd672'); g.c.globalAlpha = 1; };
      for (const s of sunk) if (s.t > 0) isle(s.i, s.t); for (const i of tiles) isle(i); isle(at); if (!wait && hop === 1) for (const i of next(at)) { g.circ(px(i), py(i) - 3, 15 + Math.sin(g.t * 5) * 2, null, '#fff', 5); }
      const k = hop, x = g.lerp(hx, px(at), k), gy = g.lerp(hy, py(at), k), y = gy - Math.sin(k * 3.14) * 60, c = g.c; g.oval(x, gy + 4, 17, 7, 'rgba(0,0,0,.25)'); c.save(); c.translate(x, y - 22); c.scale(1.35, 1.35); g.poly([[-13, 20], [14, 20], [12, 2], [8, -14], [1, -23], [-2, -16], [-14, -5], [-13, 2], [-7, 3], [-1, -1], [-9, 10]], '#fffaf0', '#2b2140', 3); g.circ(-2, -9, 2.2, '#2b2140'); g.poly([[8, -14], [12, 2], [14, 12], [18, 2], [14, -12]], '#e5316f', '#2b2140', 2); c.restore();
      g.text(tiles.size + (tiles.size === 1 ? ' island left' : ' islands left'), 225, 90, 26, '#fff', 'center', 'rgba(0,50,80,.5)'); if (level === 1) g.text('Move like a chess knight: two and one', 225, 700, 16, '#e7fbff');
    },
  };
});
