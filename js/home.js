// Homepage: game of the day, shelves, search, categories, sorting and the how-to-play box.
(() => {
  const $ = s => document.querySelector(s), G = KA.games, LEVEL = ['', 'Easy', 'Easy', 'Medium', 'Hard', 'Brutal'], url = g => `games/${g.id}/`, by = id => G.find(g => g.id === id);
  const cover = (g, lazy = true) => `<img src="assets/covers/${g.id}.webp" alt="" width="360" height="450"${lazy ? ' loading="lazy"' : ''}>`;
  const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20S4 15 4 9a4 4 0 0 1 8-1.5A4 4 0 0 1 20 9c0 6-8 11-8 11z"/></svg>', ASK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 9a3.5 3.5 0 1 1 5 3.2c-1 .6-1.5 1.2-1.5 2.3M12 18.5v.1"/></svg>';
  const now = new Date(), day = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 864e5), T = G[day % G.length];
  $('#today').href = $('#playnow').href = url(T); $('#today').style.setProperty('--c', T.color);
  $('#today').innerHTML = `${cover(T, false)}<div><small>Game of the day</small><h2>${T.title}</h2><p>${T.line}</p><span class="btn">Play</span></div>`;
  $('#random').onclick = () => { location.href = url(G[Math.random() * G.length | 0]); };

  let cat = new URLSearchParams(location.search).get('cat') || 'All'; if (!['All', 'Favorites', ...KA.cats].includes(cat)) cat = 'All';
  const plays = () => KA.store.get('plays', {}), SORT = {
    popular: (a, b) => (plays()[b.id] || 0) - (plays()[a.id] || 0), new: (a, b) => b.added.localeCompare(a.added), hard: (a, b) => b.diff - a.diff, quick: (a, b) => a.mins - b.mins,
    mobile: (a, b) => (b.touch ?? 1) - (a.touch ?? 1),
  };
  function shelves() {
    const strip = (el, list, sub) => { $(el).hidden = !list.length; $(el + ' .strip').innerHTML = list.map(g => `<a href="${url(g)}" style="--c:${g.color}">${cover(g)}${g.title}<small>${sub(g)}</small></a>`).join(''); };
    strip('#recent', KA.store.get('recent', []).map(by).filter(Boolean), g => g.cat);
    strip('#scores', Object.entries(KA.store.get('best', {})).map(([id]) => by(id)).filter(Boolean), g => KA.fmt(KA.best(g.id)));
  }
  function render() {
    $('#cats').innerHTML = ['All', 'Favorites', ...KA.cats].map(c => `<button type="button" aria-pressed="${c === cat}">${c}</button>`).join('');
    const q = $('#q').value.trim().toLowerCase(), list = G.filter(g => (cat === 'All' || cat === 'Favorites' && KA.isFav(g.id) || g.cat === cat || g.also.includes(cat)) && (!q || [g.title, g.line, g.cat, ...g.also, ...g.how].join(' ').toLowerCase().includes(q))).sort(SORT[$('#sort').value]);
    $('#empty').hidden = !!list.length; $('#empty').textContent = cat === 'Favorites' && !q ? 'No favorites yet. Tap the heart on a game to keep it here.' : 'No game matches that. Try another word.';
    $('#grid').innerHTML = list.map(g => `<article class="card" style="--c:${g.color}" data-id="${g.id}"><a href="${url(g)}"><h3>${g.title}</h3>${cover(g)}<div class="meta"><p>${g.line}</p><span>${g.cat} · ${LEVEL[g.diff]} · ${g.mins} min</span></div></a><div class="foot"><b>${KA.best(g.id) ? 'Best ' + KA.fmt(KA.best(g.id)) : ''}</b><button class="ico ask" type="button" aria-label="How to play ${g.title}">${ASK}</button><button class="ico heart" type="button" aria-pressed="${KA.isFav(g.id)}" aria-label="Favorite ${g.title}">${HEART}</button></div></article>`).join('');
  }
  $('#cats').onclick = e => { const b = e.target.closest('button'); if (!b) return; cat = b.textContent; history.replaceState(null, '', cat === 'All' ? location.pathname : '?cat=' + cat); const x = $('#cats').scrollLeft; render(); $('#cats').scrollLeft = x; };
  $('#q').oninput = render; $('#sort').onchange = render;
  $('#grid').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const g = by(b.closest('.card').dataset.id);
    if (b.matches('.heart')) { b.setAttribute('aria-pressed', KA.toggleFav(g.id)); if (cat === 'Favorites') render(); return; }
    const d = $('#how'); d.style.setProperty('--c', g.color); d.innerHTML = `<h2>${g.title}</h2><ul class="how">${g.how.map(h => `<li>${h}</li>`).join('')}</ul><p>Keyboard: ${g.keys}.</p><div class="row"><a class="btn" href="${url(g)}">Play</a><button class="btn ghost" type="button" data-share>Share</button><button class="btn ghost" type="button" data-close>Close</button></div>`; d.showModal();
    d.onclick = ev => { if (ev.target === d || ev.target.matches('[data-close]')) d.close(); if (ev.target.matches('[data-share]')) KA.share(`Play ${g.title} free on KingArcade.`, new URL(url(g), location.href).href); };
  });
  if (matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) {
    $('#grid').addEventListener('pointermove', e => { const k = e.target.closest('.card'); if (!k) return; const r = k.getBoundingClientRect(); k.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 12 + 'deg'); k.style.setProperty('--rx', (.5 - (e.clientY - r.top) / r.height) * 9 + 'deg'); });
    $('#grid').addEventListener('pointerout', e => { const k = e.target.closest('.card'); if (k && !k.contains(e.relatedTarget)) { k.style.removeProperty('--rx'); k.style.removeProperty('--ry'); } });
  }
  addEventListener('pageshow', () => { shelves(); render(); });
})();
