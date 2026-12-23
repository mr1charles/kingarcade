// Soup Flies: swat the flies that land on your soup. Leave the ladybirds alone.
KA.run(g => {
  const CX = 225, CY = 410; let bugs, wait, combo, hits, swat;
  const add = () => { for (let k = 0; k < 20; k++) { const a = g.rnd(0, 6.28), r = Math.sqrt(Math.random()) * 150, x = CX + Math.cos(a) * r, y = CY + Math.sin(a) * r * 1.25; if (bugs.every(b => Math.hypot(b.x - x, b.y - y) > 64)) { const lady = g.t > 5 && Math.random() < .2; bugs.push({ x, y, lady, gold: !lady && Math.random() < .07, age: 0, life: (lady ? 1.7 : Math.max(.85, 2.3 - g.t * .022)), rot: g.rnd(0, 6.28), fx: g.pick([-60, 510]), fy: g.rnd(0, 800) }); return; } } };
  return {
    cursor: true, init() { bugs = []; wait = .5; combo = 0; hits = 0; swat = null; g.lives = 5; },
    tap(x, y) {
      swat = { x, y, t: .16 }; let b, bd = 46; for (const q of bugs) { const d = Math.hypot(q.x - x, q.y - y); if (d < bd && q.age > .12) { bd = d; b = q; } }
      if (!b) { combo = 0; g.sfx('thud'); return; } bugs = bugs.filter(q => q !== b);
      if (b.lady) { combo = 0; g.burst(b.x, b.y, ['#e5484d', '#222'], 14); g.lose(b.x, b.y, 'Not the ladybird!'); return; }
      combo++; hits++; const p = (b.gold ? 10 : 1) * (1 + Math.min(4, combo / 10 | 0)); g.score += p; g.sfx(b.gold ? 'coin' : 'pop', combo % 12); g.burst(b.x, b.y, b.gold ? ['#ffe14a', '#fff'] : ['#ff9a4d', '#7ed0ff'], 12); g.float('+' + p, b.x, b.y - 20, b.gold ? '#ffe14a' : '#fff');
    },
    update(dt) {
      wait -= dt; if (wait <= 0) { add(); if (g.t > 25 && Math.random() < .3) add(); wait = Math.max(.27, .95 - g.t * .0125); } if (swat && (swat.t -= dt) <= 0) swat = null;
      for (const b of [...bugs]) { b.age += dt; if (b.age > b.life) { bugs.splice(bugs.indexOf(b), 1); if (!b.lady) { combo = 0; if (g.lose(b.x, b.y, 'Slurp! It drank some')) return; } } } g.hud(combo > 4 ? 'Combo ' + combo : '');
    },
    draw() {
      const c = g.c; g.bg('#2f7f86', '#1f5b66'); for (let y = 0; y < 13; y++) for (let x = 0; x < 8; x++) if ((x + y) % 2) g.rect(x * 64 - 20, y * 64 - 10, 64, 64, 0, 'rgba(255,255,255,.07)');
      g.oval(CX, CY + 16, 214, 262, 'rgba(0,0,0,.25)'); g.oval(CX, CY, 212, 258, '#f6efe2'); g.oval(CX, CY, 194, 238, '#e3d6c0'); g.oval(CX, CY + 4, 186, 229, '#e8622c'); g.oval(CX - 20, CY - 30, 140, 170, 'rgba(255,170,80,.25)');
      for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 40 + i * 13; g.oval(CX + Math.cos(a + g.t * .06) * r, CY + Math.sin(a + g.t * .06) * r * 1.2, 11, 6, i % 3 ? '#4c9a4a' : '#f5cf6b', a); } g.rect(396, 150, 20, 300, 10, '#cfd8dd'); g.oval(406, 150, 26, 40, '#dfe7ea');
      for (const b of bugs) {
        const k = Math.min(1, b.age / .16), x = g.lerp(b.fx, b.x, k), y = g.lerp(b.fy, b.y, k), left = 1 - b.age / b.life; c.save(); c.translate(x, y); if (!b.lady && k === 1) { c.beginPath(); c.arc(0, 0, 30, -1.57, -1.57 + 6.283 * left); c.strokeStyle = left < .35 ? '#fff' : 'rgba(255,255,255,.4)'; c.lineWidth = 4; c.stroke(); } c.rotate(b.rot + Math.sin(g.t * 20 + b.x) * .06);
        if (b.lady) { g.circ(0, -13, 9, '#1c1c1f'); g.circ(0, 2, 18, '#e5232b'); g.line(0, -15, 0, 20, '#1c1c1f', 3); for (const p of [[-8, -4], [8, -4], [-8, 8], [8, 8]]) g.circ(p[0], p[1], 3.6, '#1c1c1f'); }
        else { const w = Math.sin(g.t * 70) * .3; for (let i = -1; i < 2; i++) { g.line(-14, i * 7, 14, i * 7, '#15151a', 2); } g.oval(-12, 5, 9, 17, 'rgba(230,245,255,.75)', .6 + w); g.oval(12, 5, 9, 17, 'rgba(230,245,255,.75)', -.6 - w); g.oval(0, 3, 9, 14, b.gold ? '#ffc526' : '#26262e'); g.circ(0, -12, 9, b.gold ? '#ffd95c' : '#34343f'); g.circ(-5, -14, 4.5, '#d8343c'); g.circ(5, -14, 4.5, '#d8343c'); } c.restore();
      }
      if (swat) { c.save(); c.translate(swat.x, swat.y); c.rotate(-.5); g.line(0, 30, 0, 190, '#ffd23f', 9); g.rect(-32, -36, 64, 72, 12, 'rgba(255,79,160,.85)', '#fff', 3); for (let i = -1; i < 2; i++) { g.line(i * 16, -28, i * 16, 28, 'rgba(255,255,255,.5)', 2); g.line(-24, i * 18, 24, i * 18, 'rgba(255,255,255,.5)', 2); } c.restore(); }
    },
  };
});
