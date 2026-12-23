// Saved data shared by the arcade and every game. Everything stays in this browser (localStorage).
window.KA = window.KA || {};
KA.store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem('ka:' + k)); return v ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('ka:' + k, JSON.stringify(v)); } catch { /* private mode or full: play on without saving */ } },
};
KA.best = id => KA.store.get('best', {})[id] ?? 0;
KA.saveBest = (id, score) => {
  const all = KA.store.get('best', {}), old = all[id] ?? 0;
  if (score <= old) return false;
  all[id] = score; KA.store.set('best', all); return true;
};
KA.addRecent = id => {
  KA.store.set('recent', [id, ...KA.store.get('recent', []).filter(x => x !== id)].slice(0, 8));
  const p = KA.store.get('plays', {}); p[id] = (p[id] ?? 0) + 1; KA.store.set('plays', p);
};
KA.isFav = id => KA.store.get('fav', []).includes(id);
KA.toggleFav = id => {
  const f = KA.store.get('fav', []), on = !f.includes(id);
  KA.store.set('fav', on ? [id, ...f] : f.filter(x => x !== id)); return on;
};
KA.fmt = n => n >= 1e12 ? (n / 1e12).toFixed(2) + 'T' : n >= 1e9 ? (n / 1e9).toFixed(2) + 'B' : n >= 1e6 ? (n / 1e6).toFixed(2) + 'M' : Math.floor(n).toLocaleString('en-US');
KA.toast = msg => {
  let t = document.getElementById('toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); }
  t.textContent = msg; t.classList.add('on'); clearTimeout(KA._t); KA._t = setTimeout(() => t.classList.remove('on'), 2200);
};
KA.copy = async text => {
  try { await navigator.clipboard.writeText(text); }
  catch { const a = document.createElement('textarea'); a.value = text; a.style.position = 'fixed'; a.style.opacity = 0; document.body.append(a); a.select(); document.execCommand('copy'); a.remove(); }
  KA.toast('Copied. Paste it anywhere.');
};
KA.share = async (text, url) => {
  if (navigator.share) { try { await navigator.share({ title: 'KingArcade', text, url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  KA.copy(text + ' ' + url);
};
