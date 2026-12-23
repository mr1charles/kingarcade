// Lemon Empire: tap lemons, buy helpers, sell the company when you like. The company is saved between visits.
KA.run(g => {
  const UP = [['Squeezer', 15, .5, '#19d3c5'], ['Lemon stand', 120, 4, '#ff7a2f'], ['Juice truck', 1300, 30, '#ff4fa0'], ['Orchard', 15000, 220, '#7ee05a'], ['Robot pickers', 190000, 1800, '#9b7bff'], ['Moon lemons', 2.8e6, 16000, '#5fb4ff']];
  let S, pop, drops, saveT, sellAsk;
  const cost = i => Math.ceil(UP[i][1] * 1.15 ** S.n[i]), rate = () => S.n.reduce((s, n, i) => s + n * UP[i][2], 0) * (1 + S.stars * .1), per = () => (1 + S.tapLv * 1 + rate() * .04) * (1 + S.stars * .1), tapCost = () => Math.ceil(50 * 4 ** S.tapLv);
  const save = () => KA.store.set('lemon', { ...S, at: Date.now() }), fresh = stars => ({ cash: 0, total: 0, n: UP.map(() => 0), tapLv: 0, stars });
  const rowY = i => 408 + i * 53;
  return {
    init() { const o = KA.store.get('lemon', null); S = o && Array.isArray(o.n) && o.n.length === UP.length ? o : fresh(0); pop = 0; drops = []; saveT = 0; sellAsk = 0; const away = S.at ? g.clamp((Date.now() - S.at) / 1000, 0, 7200) : 0; if (away > 30 && rate() > 0) { const e = rate() * away * .5; S.cash += e; S.total += e; g.float('While away: +' + KA.fmt(e), 225, 120, '#2b5d1e', 22); } g.score = S.total; },
    key(k) { if (k === 'space' || k === 'enter') this.tap(225, 230); else if (k >= '1' && k <= '6') this.tap(300, rowY(+k - 1) + 20); },
    tap(x, y) {
      if (sellAsk) { if (y > 420 && y < 480) { if (x < 225) { const earned = S.total; const stars = S.stars + Math.max(1, Math.floor(Math.log10(Math.max(10, earned)))); S = fresh(stars); save(); g.score = earned; g.sold = 1; g.end('Company sold. +' + stars * 10 + '% forever'); } else sellAsk = 0; } return; }
      if (Math.hypot(x - 225, y - 235) < 105) { const v = per(); S.cash += v; S.total += v; pop = 1; g.sfx('pop', Math.random() * 5 | 0); g.float('+' + KA.fmt(Math.max(1, v)), x + g.rnd(-30, 30), y - 40, '#fff', 24); g.burst(x, y, ['#ffe14a', '#fff7b0'], 7, 200); return; }
      if (y > 356 && y < 400) { if (x < 225) { if (S.cash >= tapCost()) { S.cash -= tapCost(); S.tapLv++; g.sfx('coin'); save(); } else g.sfx('tick'); } else if (S.total >= 1000) { sellAsk = 1; } else { g.float('Earn 1,000 first', 330, 350, '#7a1f1f', 18); } return; }
      UP.forEach((u, i) => { if (y > rowY(i) && y < rowY(i) + 48) { if (S.cash >= cost(i)) { S.cash -= cost(i); S.n[i]++; g.sfx('coin'); g.burst(60, rowY(i) + 24, u[3], 10, 140); save(); } else g.sfx('tick'); } });
    },
    update(dt) { const e = rate() * dt; S.cash += e; S.total += e; g.score = S.total; pop = Math.max(0, pop - dt * 6); saveT += dt; if (saveT > 4) { saveT = 0; save(); } if (rate() > 0 && drops.length < 24 && Math.random() < dt * Math.min(12, 1 + Math.log2(1 + rate()))) drops.push({ x: g.rnd(10, 440), y: -20, v: g.rnd(90, 190), r: g.rnd(0, 6) }); for (const d of drops) { d.y += d.v * dt; d.r += dt * 2; } drops = drops.filter(d => d.y < 350); g.hud(KA.fmt(rate()) + ' / sec'); },
    draw() {
      const c = g.c, lemon = (x, y, s, r) => { c.save(); c.translate(x, y); c.rotate(r); g.oval(0, 0, s * 1.22, s * .92, '#f2b705'); g.oval(-s * .05, -s * .06, s * 1.12, s * .82, '#ffe14a'); g.oval(s * 1.18, 0, s * .16, s * .2, '#f2b705'); g.oval(-s * .35, -s * .35, s * .34, s * .14, 'rgba(255,255,255,.6)', -.5); c.restore(); };
      g.bg('#ffef9e', '#9ddf6f'); for (let i = 0; i < 12; i++) { const a = i * .5236 + g.t * .08; g.poly([[225, 235], [225 + Math.cos(a) * 600, 235 + Math.sin(a) * 600], [225 + Math.cos(a + .26) * 600, 235 + Math.sin(a + .26) * 600]], 'rgba(255,255,255,.28)'); } for (const d of drops) lemon(d.x, d.y, 9, d.r);
      g.text(KA.fmt(S.cash), 225, 62, 46, '#4b3a00'); g.text('lemons to spend', 225, 98, 15, '#4b3a00'); g.oval(225, 336, 90, 12, 'rgba(0,0,0,.14)'); lemon(225, 235, 82 * (1 + pop * .12), -.35 + Math.sin(g.t * 1.4) * .05); g.poly([[262, 160], [300, 128], [318, 150], [280, 172]], '#4c9a2a'); g.circ(200, 228, 6, '#4b3a00'); g.circ(246, 228, 6, '#4b3a00'); c.beginPath(); c.arc(223, 242, 16, .3, 2.84); c.strokeStyle = '#4b3a00'; c.lineWidth = 5; c.lineCap = 'round'; c.stroke();
      const btn = (x, y, w, h, on, col) => { g.rect(x, y + 4, w, h, 12, 'rgba(60,50,0,.35)'); g.rect(x, y, w, h, 12, on ? '#fffdf0' : '#e6e3bf'); if (col) g.rect(x + 8, y + 8, h - 16, h - 16, 9, col); };
      btn(14, 356, 205, 42, S.cash >= tapCost()); g.text('Stronger tap', 116, 370, 14, '#33420c'); g.text(KA.fmt(tapCost()), 116, 387, 13, S.cash >= tapCost() ? '#2c7a1f' : '#9a5b35'); btn(231, 356, 205, 42, S.total >= 1000); g.text('Sell company', 333, 370, 14, '#33420c'); g.text(S.stars ? '+' + S.stars * 10 + '% bonus active' : 'bank your score', 333, 387, 11, '#6b6a3a');
      UP.forEach((u, i) => { const y = rowY(i), ok = S.cash >= cost(i); btn(14, y, 422, 46, ok, u[3]); g.text(S.n[i], 37, y + 24, S.n[i] > 99 ? 12 : 16, '#fff'); g.text(u[0], 66, y + 16, 16, '#33420c', 'left'); g.text('+' + KA.fmt(u[2]) + (u[2] < 1 ? '.5' : '') + ' / sec', 66, y + 34, 11, '#6b6a3a', 'left'); g.text(KA.fmt(cost(i)), 424, y + 24, 17, ok ? '#2c7a1f' : '#9a5b35', 'right'); });
      if (sellAsk) { g.rect(0, 0, 450, 800, 0, 'rgba(40,40,0,.6)'); g.rect(35, 300, 380, 210, 22, '#fffdf0'); g.text('Sell for a score of', 225, 335, 18, '#33420c'); g.text(KA.fmt(S.total) + '?', 225, 370, 32, '#2c7a1f'); g.text('You start again with a bonus.', 225, 400, 13, '#6b6a3a'); g.rect(55, 425, 160, 55, 14, '#2c7a1f'); g.text('Sell', 135, 453, 20); g.rect(235, 425, 160, 55, 14, '#9a5b35'); g.text('Keep it', 315, 453, 20); }
    },
  };
});
