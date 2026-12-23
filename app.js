'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KINDS = {
  evidence:  {name:'Evidence and science', one:'Evidence', note:'Rests on finds and measurements that others can check.'},
  tradition: {name:'Ancient text or tradition', one:'Ancient text or tradition', note:'Shows what people told or wrote. The story itself need not have happened.'},
  claim:     {name:'Modern claim', one:'Modern claim', note:'Rests on the word of its author or channel. No independent evidence supports it.'},
  unconfirmed: {name:'Unconfirmed claim', one:'Unconfirmed claim', note:'Its maker says the films come from recovered files. This claim has not been confirmed.'}
};
const NOW = 2026, C = 60;
const baseU = y => { const a = NOW - y; return -Math.sign(a) * Math.log10(1 + Math.abs(a) / C); };
const baseY = u => { const a = C * (Math.pow(10, Math.abs(u)) - 1); return NOW + Math.sign(u) * a; };
// a source opened alone gets its own scale, stretched where it has many events
let WARP = null;
const lerp = (x, from, to) => {
  const n = from.length; if (x <= from[0] || x >= from[n - 1]) return x;
  let a = 0, b = n - 1; while (b - a > 1){ const m = (a + b) >> 1; if (from[m] <= x) a = m; else b = m; }
  return to[a] + (x - from[a]) / (from[b] - from[a]) * (to[b] - to[a]);
};
const uOf = y => WARP ? lerp(baseU(y), WARP.u, WARP.v) : baseU(y);
const yOf = u => baseY(WARP ? lerp(u, WARP.v, WARP.u) : u);
function setScale(l){
  WARP = null; UMAX = BMAX;
  if (l){
    const n = l.events.length, own = Math.max(.12, .5 - n / 100), at = new Map(), u = [BMIN], v = [BMIN];
    for (const e of l.events){ const k = baseU(e.from); at.set(k, (at.get(k) || 0) + 1); }
    let sum = 0;
    for (const [k, c] of [...at].sort((a, b) => a[0] - b[0])){ u.push(k); v.push(BMIN + own * (k - BMIN) + (1 - own) * (sum + c / 2) / n * (BMAX - BMIN)); sum += c; }
    u.push(BMAX); v.push(BMAX); WARP = {u, v}; UMAX = BMAX + 3;
  }
  for (const e of EV){ e.u0 = uOf(e.from); e.u1 = uOf(e.to ?? e.from); }
}
const ERAS = [
  ['Everything', -950e9, 7550], ['Before humans', -950e9, -1e6], ['First humans', -900000, -30000],
  ['Ice Age and Atlantis', -62000, -6500], ['Sumer and Egypt', -4300, -1000],
  ['After AD 1', -60, 1900], ['Since 1850', 1850, 2032], ['Forecasts', 1990, 7600]
];
const GROUPS = [[-Infinity,'Before 1 million years ago'],[-999999,'1 million to 50,000 years ago'],[-48000,'50,000 to 10,000 BC'],[-9999,'10,000 to 3000 BC'],[-2999,'3000 BC to AD 1'],[1,'AD 1 to 1800'],[1801,'1800 to today'],[NOW + 1,'Still to come']];
const reduced = matchMedia('(prefers-reduced-motion:reduce)');
const narrow = matchMedia('(max-width:1080px)');

let LAYERS = [], EV = [], THREADS = [], byId = {}, LANE = {}, ECHO = {}, PICS = {}, READ = {}, BOOKS = [];
const S = {view:'timeline', u0:0, u1:1, hidden:new Set(), thread:null, hover:null, event:null, solo:null, back:null, q:'', lines:true, est:true, open:new Set()};
const BMIN = baseU(-950e9) - .35, BMAX = baseU(7550) + .5, UMIN = BMIN, DMIN = .05;
let UMAX = BMAX;

const link = (text, url) => url ? `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(text)}</a>` : esc(text);
// pictures: a copy in img/ if this site ships one, otherwise straight from Wikimedia Commons
const HOSTED = !/\.github\.io$/.test(location.hostname);
const commons = (f, w) => `https://commons.wikimedia.org/wiki/${w ? 'Special:FilePath/' : 'File:'}${encodeURIComponent(f)}${w ? '?width=' + w : ''}`;
const img = (e, w, alt) => { const p = e.pic, far = commons(p[0], w), near = `img/${p.key}.jpg`; return `<img src="${esc(HOSTED ? near : far)}"${HOSTED ? ` data-far="${esc(far)}"` : ''} alt="${esc(alt)}" loading="lazy" decoding="async">`; };
const figure = e => { const p = e.pic; return p ? `<figure>${img(e, 500, p[1])}<figcaption>${esc(p[1])}.${/claim|unconfirmed/.test(e.layer.kind) ? ' Shown for orientation, not as evidence.' : ''} <a href="${esc(commons(p[0]))}" target="_blank" rel="noopener">${esc(p[2])}, ${esc(p[3])}</a></figcaption></figure>` : ''; };
document.addEventListener('error', ev => {
  const i = ev.target; if (i.tagName !== 'IMG') return;
  if (i.dataset.far){ i.src = i.dataset.far; delete i.dataset.far; } else (i.closest('figure') || i).remove();
}, true);
// where to read on: the source itself, a page about it, or the library record of the book
const more = e => [READ[e.id], ...BOOKS.filter(b => e.ref.includes(b[0])).map(b => [b[1], b[2]])].filter(Boolean);
const film = u => (u || '').match(/youtube\.com\/(?:watch\?v=|shorts\/)([\w-]+)$/)?.[1];
const films = (e, sep) => e.films.map(f => link(f[0], f[1])).join(sep);
const where = e => {
  const m = more(e), v = film(e.url);
  return `<div><dt>Where it says so</dt><dd>${link(e.ref, e.url)}</dd></div>` + (e.films?.length > 1 ? `<div><dt>Films</dt><dd>${films(e, '<br>')}</dd></div>` : '') + (m.length ? `<div><dt>Read more</dt><dd>${m.map(x => link(x[0], x[1])).join('<br>')}</dd></div>` : e.url ? '' : '<div><dt>Read more</dt><dd>There is no link for this text. Look it up in the source at the page or entry given.</dd></div>') +
    (v ? `<div class="film"><a class="btn" href="${esc(e.url)}" target="_blank" rel="noopener"${HOSTED ? '' : ` data-film="${v}"`}>${HOSTED ? 'Watch the film on YouTube' : 'Play the film here'}</a></div>` : '');
};
const sw = k => `<span class="sw" data-k="${k}"></span>`;
const visible = l => S.solo ? l.id === S.solo : !S.hidden.has(l.id);
const only = () => LAYERS.find(l => l.id === S.solo);
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const shown = e => visible(e.layer) && (S.est || !e.est);
const short = e => e.est ? 'Est. ' + e.when.replace(/^About/, 'about') : e.when;
const when = e => e.est ? 'Estimated: ' + e.when.replace(/^About/, 'about') : e.when;
const activeThread = () => S.hover || S.thread;
function matches(e){
  const t = activeThread();
  if (t && !(e.threads || []).includes(t)) return false;
  return !S.q || e.hay.includes(S.q);
}

/* ---------- drawing ---------- */
// Rows are worked out once for a zoom level. Moving sideways or scrolling keeps every event in its row.
let W = 800, raf = 0, stale = true, version = 0, aim = null, laidD = 0, ctx = document.createElement('canvas').getContext('2d');
const draw = keep => { if (keep !== true) stale = true; if (!raf) raf = requestAnimationFrame(() => { raf = 0; paint(); }); };
const px = u => (u - S.u0) / (S.u1 - S.u0) * W;

function measure(){
  version++;
  for (const e of EV){
    ctx.font = `${e.weight === 1 ? 600 : 400} 13px Archivo, system-ui, sans-serif`;
    const k = document.fonts?.check?.('13px Archivo') ? .97 : 1;
    e.lw = ctx.measureText(e.title).width * k + 18;
    ctx.font = '400 13px Archivo, system-ui, sans-serif';
    e.lw2 = Math.max(e.lw, ctx.measureText(short(e)).width * k + 18);
  }
}
function buildLanes(){
  const root = $('#lanes');
  root.querySelectorAll('.lane').forEach(n => n.remove());
  for (const l of LAYERS){
    const d = document.createElement('div');
    d.className = 'lane'; d.dataset.k = l.kind;
    d.innerHTML = `<button type="button" class="lname" data-solo="${l.id}" title="Open ${esc(l.name)} alone"><b>${esc(l.name)}<svg class="go" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5"/></svg></b><small>${sw(l.kind)}${esc(l.written)}</small></button><div class="lplot"></div><button type="button" class="btn fewer" data-row="${l.id}" hidden>Show fewer</button>`;
    const plot = d.children[1];
    for (const e of l.events){
      const b = document.createElement('button');
      b.type = 'button'; b.dataset.ev = e.id; b.className = 'ev' + (e.weight === 1 ? ' w1' : '') + (e.est ? ' est' : '');
      b.setAttribute('aria-label', `${e.title}. ${when(e)}. ${l.name}.`);
      b.innerHTML = `<i></i><span>${esc(e.title)}<em>${esc(short(e))}</em></span>`;
      e.el = b; plot.append(b);
    }
    LANE[l.id] = {row:d, plot, more:[], fewer:d.lastChild};
    root.append(d);
  }
  $('#srcnav').innerHTML = `<button type="button" data-solo="">All sources</button>` + LAYERS.map(l => `<button type="button" data-solo="${l.id}">${sw(l.kind)}<span>${esc(l.name)}</span></button>`).join('');
}
const rowsFor = l => l.events.length > 30 ? 4 : l.events.length > 12 ? 3 : 2;

// give an event its row, and its name a side
function seat(e, r, lab, flip, RH, filtering, shift = 0, wrap = 0){
  e.pos = {r, y:5 + r * RH}; e.lab = lab; e.flip = !!flip; e.shift = shift; e.wrap = wrap;
  const c = e.el.classList;
  c.toggle('span', e.isSpan); c.toggle('nolab', !lab); c.toggle('flip', e.flip); c.toggle('wrap', !!wrap);
  e.el.style.setProperty('--ww', wrap ? wrap + 'px' : 'auto'); if (!e.isSpan) e.el.style.width = '';
  look(e, filtering);
}
function look(e, filtering){ e.hit = !filtering || matches(e); e.el.classList.toggle('dim', filtering && !e.hit); e.el.classList.toggle('sel', e.id === S.event); }
const place = e => { e.x0 = px(e.u0); e.x1 = px(e.u1); e.isSpan = e.x1 - e.x0 >= 14; return e.vis = e.x1 >= -4 && e.x0 <= W + 4; };
// one source alone, or a row that was expanded: every event gets a name, on as many rows as that takes
function packOne(l, RH, filtering, view){
  const L = LANE[l.id], key = [version, W, RH, S.solo, S.est, (view[1] - view[0]).toFixed(6)].join();
  L.bins = []; L.strip = S.solo ? 18 : 12; L.RH = RH;
  if (L.key === key){ for (const e of l.events) if (e.pos) look(e, filtering); return; }
  L.key = key; L.rows = 1;
  const occ = [], es = l.events.filter(e => { e.pos = e.at = null; if (shown(e)) return true; e.el.hidden = true; return false; });
  es.forEach(place);
  const [lo, hi] = S.solo ? whole(l).map(px) : [px(UMIN), px(UMAX)];
  const free = (r, s, t) => !(occ[r] || []).some(o => t > o[0] && s < o[1]);
  for (const e of [...es.filter(e => e.vis), ...es.filter(e => !e.vis)]){
    const w = S.solo ? e.lw2 : e.lw, a = e.vis ? 0 : lo, b = e.vis ? W : Math.max(hi, e.x0 + w);
    let flip = false, shift = 0, wrap = 0, s, t;
    if (e.isSpan){
      shift = e.x0 < a ? a - e.x0 : Math.min(b - w - e.x0, 0);
      s = e.x0 + Math.min(shift, 0) - 3; t = Math.max(e.x1, e.x0 + shift + w) + 6;
    } else {
      flip = e.x0 + w > b && e.x0 - w > a;
      if (e.x0 + w > b && !flip){ flip = e.x0 - a > b - e.x0; wrap = Math.floor((flip ? e.x0 - a : b - e.x0) - 16); if (wrap < 90) wrap = 0; }
      const n = wrap ? wrap + 18 : w; s = flip ? e.x0 - n - 6 : e.x0 - 8; t = flip ? e.x0 + 8 : e.x0 + n + 6;
    }
    let r = 0; while (!free(r, s, t) || (wrap && !free(r + 1, s, t))) r++;
    (occ[r] ??= []).push([s, t]); if (wrap) (occ[r + 1] ??= []).push([s, t]);
    seat(e, r, true, flip, RH, filtering, shift, wrap);
    if (e.vis) L.rows = Math.max(L.rows, r + (wrap ? 2 : 1));
  }
}
// all sources: a few rows each, the most important events first; the rest are counted
function packLane(l, RH, filtering, need){
  const L = LANE[l.id]; L.key = null; L.RH = RH; L.strip = l.events.length > 2 ? 34 : 10;
  let R = rowsFor(l);
  const occ = Array.from({length:R}, () => []), end = [px(UMIN), px(UMAX)];
  const free = (r, a, b) => occ[r].every(o => b <= o[0] || a >= o[1]);
  const fits = (e, r) => { // room for the mark and its name, right of the mark or left of it
    const lo = e.vis ? 0 : end[0], hi = e.vis ? W : end[1], a = e.isSpan && e.vis ? Math.max(e.x0, 0) : e.x0;
    const s = e.isSpan ? e.x0 - 3 : e.x0 - 8, t = Math.max(e.isSpan ? e.x1 : e.x0 + 8, a + e.lw) + 6;
    if (a + e.lw <= hi && free(r, s, t)) return {box:[s, t], flip:false, shift:a - e.x0};
    if (!e.isSpan && a + e.lw > hi && e.x0 - e.lw > lo && free(r, e.x0 - e.lw - 6, e.x0 + 8)) return {box:[e.x0 - e.lw - 6, e.x0 + 8], flip:true, shift:0};
    return null;
  };
  const todo = l.events.filter(e => { e.pos = e.at = null; if (!shown(e)){ e.el.hidden = true; return false; } place(e); e.hit = !filtering || matches(e); return true; });
  todo.sort((a, b) => (b.id === S.event) - (a.id === S.event) || b.vis - a.vis || need.has(b) - need.has(a) || b.hit - a.hit || a.weight - b.weight || a.x0 - b.x0);
  const over = [];
  for (const e of todo){
    let done = false;
    // an event at the end of a line is never folded into a count: the row grows instead
    if (e.vis && need.has(e) && !occ.some((o, r) => fits(e, r))){ occ.push([]); R++; }
    if (e.hit) for (let r = 0; r < R && !done; r++){
      const f = fits(e, r); if (f){ occ[r].push(f.box); seat(e, r, true, f.flip, RH, filtering, f.shift); done = true; }
    }
    for (let r = 0; r < R && !done; r++){
      const s = e.x0 - 8, t = Math.max(e.x1, e.x0 + 8) + 2;
      if (free(r, s, t)){ occ[r].push([s, t]); seat(e, r, false, e.x0 + e.lw > W, RH, filtering); done = true; }
    }
    if (!done){ e.el.hidden = true; if (e.hit) over.push(e); }
  }
  L.rows = R;
  // events with no room are counted, not dropped
  L.bins = [];
  over.sort((a, b) => a.x0 - b.x0).forEach(e => {
    const x = e.vis ? Math.min(Math.max(e.x0, 16), W - 16) : e.x0, b = L.bins[L.bins.length - 1];
    if (b && x - b.x < 40) b.list.push(e); else L.bins.push({x, u:S.u0 + x / W * (S.u1 - S.u0), list:[e]});
  });
}
// put everything where the current view has it, without changing any row
function move(l){
  const L = LANE[l.id]; let rows = L.rows;
  for (const e of l.events){
    if (!e.pos) continue;
    const x0 = e.x0 = px(e.u0), x1 = e.x1 = px(e.u1), w = !e.lab ? 0 : e.wrap ? e.wrap + 18 : S.solo ? e.lw2 : e.lw;
    // the name of a long bar stays in sight while its bar does
    const slide = e.shift < 0 ? e.shift : Math.max(0, Math.min(4 - x0, Math.max(x1 - x0 - w, e.shift)));
    const a = e.isSpan ? x0 + slide : e.flip ? x0 - w - 6 : x0, off = Math.max(x1 + 8, a + w) < 0 || Math.min(x0 - 8, a) > W;
    e.on = x1 >= -4 && x0 <= W + 4; e.el.hidden = off;
    e.at = [e.isSpan && x0 < 0 ? Math.min(0, x1) : x0, e.pos.y + (e.isSpan ? L.RH - 4 : S.solo ? 11 : L.RH / 2)];
    if (off) continue;
    e.el.classList.toggle('out', !e.on);
    const left = e.isSpan ? Math.max(x0, -6) : x0;
    e.el.style.transform = `translate(${left.toFixed(1)}px,${e.pos.y}px)`;
    if (e.isSpan){
      const n = Math.max(Math.min(x1, W + 6) - left, 2);
      e.el.style.width = n + 'px'; e.el.style.setProperty('--w', n + 'px'); e.el.style.setProperty('--sl', (a - left).toFixed(1) + 'px');
    }
    if (e.on) rows = Math.max(rows, e.pos.r + (e.wrap ? 2 : 1));
  }
  L.rows = rows; const h = rows * L.RH + L.strip; if (L.h !== h) L.plot.style.height = (L.h = h) + 'px';
  while (L.more.length < L.bins.length){ const m = document.createElement('button'); m.type = 'button'; m.className = 'more'; L.plot.append(m); L.more.push(m); }
  L.more.forEach((m, i) => {
    const b = L.bins[i]; if (!b){ m.hidden = true; return; }
    let x = px(b.u); const on = x > -20 && x < W + 20; if (on) x = Math.min(Math.max(x, 16), W - 16);
    for (const e of b.list){ e.at = [x, h - 13]; e.on = on; }
    m.hidden = !on; if (!on) return;
    m.style.left = x.toFixed(1) + 'px';
    const t = '+' + b.list.length; if (m.textContent !== t || m.dataset.row !== l.id){ m.textContent = t; m.dataset.row = l.id; m.title = 'Expand this row to show all of them'; m.setAttribute('aria-label', `${b.list.length} more in ${l.name}. Expand the row.`); }
  });
}
function paint(){
  if (S.view !== 'timeline') return;
  const w = $('#axplot').clientWidth || W; if (w !== W){ W = w; stale = true; }
  if (stale){
    stale = false;
    const css = getComputedStyle(document.documentElement), RH = parseFloat(css.getPropertyValue(S.solo ? '--rs' : '--rh')) || 26;
    const filtering = !!(activeThread() || S.q), need = partners(), now = [S.u0, S.u1], view = aim || now;
    [S.u0, S.u1] = view; laidD = view[1] - view[0];
    for (const l of LAYERS){
      const L = LANE[l.id]; L.row.hidden = !visible(l);
      if (L.row.hidden) continue;
      const wide = !S.solo && S.open.has(l.id); L.row.classList.toggle('wide', wide); L.fewer.hidden = !wide;
      if (S.solo || wide) packOne(l, RH, filtering, view); else packLane(l, RH, filtering, need);
    }
    [S.u0, S.u1] = now;
  }
  for (const l of LAYERS) if (!LANE[l.id].row.hidden) move(l);
  axis(); lines();
}
function fmtTick(y){
  if (y === NOW) return 'Today';
  if (y > 0) return y < 1000 ? 'AD ' + y : String(y);
  const a = -y;
  if (a >= 1e12) return (a / 1e12).toLocaleString('en') + ' trillion years ago';
  if (a >= 1e9) return (a / 1e9).toLocaleString('en') + ' billion years ago';
  if (a >= 1e6) return (a / 1e6).toLocaleString('en') + ' million years ago';
  return (a >= 10000 ? a.toLocaleString('en') : a) + ' BC';
}
// dates on the axis, worked out for a stretch wider than the screen so that they glide along instead of changing
let TICKS = null;
function ticks(){
  const d = S.u1 - S.u0;
  if (TICKS && TICKS.w === W && TICKS.warp === WARP && Math.abs(TICKS.d / d - 1) < 1e-6 && S.u0 >= TICKS.a && S.u1 <= TICKS.b) return TICKS.out;
  const out = [], a = S.u0 - d * 1.2, b = S.u1 + d * 1.2, y0 = yOf(a), y1 = yOf(b), pos = y => (uOf(y) - a) / d * W;
  const tryAdd = y => {
    if (y < y0 || y > y1 || y === 0 || (WARP && y > 9000)) return;
    const x = pos(y), t = fmtTick(y), w = t.length * 7 + 18;
    if (out.some(o => x < o.x + o.w && o.x < x + w)) return;
    out.push({x, w, y, t, u:uOf(y)});
  };
  tryAdd(NOW);
  for (const m of [1, 5, 2]) for (const n of [12, 9, 6, 4, 11, 10, 8, 7, 5, 3]) tryAdd(-m * 10 ** n);
  for (const y of [1000, 1, 1500, 3000, 4000, 1800, 1900]) tryAdd(y);
  if (WARP){
    const ys = []; for (let u = a; u <= b; u += 24 / W * d) ys.push(yOf(u));
    for (let n = 11; n >= 0; n--) for (const m of [5, 2, 1]) for (const y of ys){
      const s = m * 10 ** n, k = Math.round(y / s) * s; // only where neighbouring steps are far enough apart to read
      if (Math.abs(pos(k + s) - pos(k)) > 34 || Math.abs(pos(k) - pos(k - s)) > 34) tryAdd(k);
    }
  } else for (let K = W / (d * Math.LN10 * 90), n = 9; n >= 0; n--) for (const m of [5, 2, 1]){
    const s = m * 10 ** n, reach = s * K - C; if (reach <= 0) continue;
    const p = Math.max(y0, NOW - reach), q = Math.min(y1, NOW + reach);
    let i = 0; for (let y = Math.ceil(p / s) * s; y <= q && i < 500; y += s, i++) tryAdd(y);
  }
  TICKS = {w:W, warp:WARP, d, a, b, out}; return out;
}
function axis(){
  const out = ticks().map(o => ({...o, x:px(o.u)})).filter(o => o.x > -30 && o.x < W);
  // a date fades as it reaches the edge
  const fade = o => Math.max(0, Math.min(1, 1 + o.x / 30, 1 + (W + 6 - o.x - o.w) / 30));
  $('#axplot').innerHTML = out.map(o => `<div class="tick${o.y === NOW ? ' now' : ''}" style="transform:translateX(${o.x.toFixed(1)}px)"><span style="opacity:${fade(o).toFixed(2)}">${o.t}</span></div>`).join('');
  const off = LANE[LAYERS[0].id] ? firstPlot().offsetLeft : 0;
  $('#grid').innerHTML = out.filter(o => o.x >= 0).map(o => `<line${o.y === NOW ? ' class="now"' : ''} x1="${(off + o.x).toFixed(1)}" x2="${(off + o.x).toFixed(1)}" y1="0" y2="100%"/>`).join('');
}
// the events that lines lead to: the parallels of the selected event, or every event of the thread being followed
function partners(){
  const t = activeThread(), sel = byId[S.event];
  if (S.solo) return new Set();
  if (t) return new Set(EV.filter(e => (e.threads || []).includes(t)));
  if (!sel) return new Set();
  const to = new Set((sel.threads || []).flatMap(k => nearest(k, sel)));
  if (sel.est) to.add(byId[sel.est.basis]);
  for (const e of EV) if (e.est && e.est.basis === sel.id) to.add(e);
  return to;
}
const firstPlot = () => (LAYERS.map(l => LANE[l.id]).find(L => !L.row.hidden) || LANE[LAYERS[0].id]).plot;
// thin lines join parallel events; the ones that belong to the selection are drawn stronger
function lines(){
  const svg = $('#threadSvg'), t = activeThread(), sel = byId[S.event];
  const base = {}; for (const l of LAYERS) if (visible(l)){ const p = LANE[l.id].plot; base[l.id] = [p.offsetLeft, p.offsetTop]; }
  const at = e => e && e.at && shown(e) ? [base[e.layer.id][0] + e.at[0], base[e.layer.id][1] + e.at[1]] : null;
  const curve = (a, b) => { const y = (a[1] + b[1]) / 2; return `M${a.map(n => n.toFixed(1)).join(' ')}C${a[0].toFixed(1)} ${y.toFixed(1)} ${b[0].toFixed(1)} ${y.toFixed(1)} ${b.map(n => n.toFixed(1)).join(' ')}`; };
  const join = (e, f) => { const a = at(e), b = at(f); return a && b && (e.on || f.on) ? curve(a, b) : ''; };
  const chain = (k, seen) => {
    let d = '', prev = null;
    for (const l of LAYERS){
      let es = l.events.filter(e => (e.threads || []).includes(k) && at(e) && (!seen || e.pos)); if (!es.length) continue;
      const w = Math.min(...es.map(e => e.weight)); es = es.filter(e => e.weight === w).sort((a, b) => a.u0 - b.u0);
      if (prev) for (const e of es) d += join(prev, e);
      prev = es[es.length - 1];
    }
    return d;
  };
  let faint = '', dash = '', hot = '';
  if (S.lines && !S.q && !t){
    for (const k of THREADS) faint += chain(k.key, true);
    for (const e of EV) if (e.est && e.pos && byId[e.est.basis].pos) dash += join(e, byId[e.est.basis]);
  }
  // a thread told by one source only runs from event to event
  if (t && new Set(inThread(t).map(e => e.layer)).size === 1) inThread(t).forEach((e, i, all) => { if (i) hot += join(all[i - 1], e); });
  else if (t) hot = chain(t);
  else if (sel) for (const e of partners()) hot += join(sel, e);
  // vertical guide at the date of the selected event, through every layer
  let guide = '';
  if (sel && shown(sel)){
    const off = firstPlot().offsetLeft, a = px(sel.u0), b = px(sel.u1);
    if (b >= 0 && a <= W){
      const x0 = off + Math.max(a, 0), x1 = off + Math.min(b, W);
      if (x1 - x0 > 3) guide += `<rect class="band" x="${x0.toFixed(1)}" width="${(x1 - x0).toFixed(1)}" y="0" height="100%"/>`;
      if (a >= 0) guide += `<line class="guide" x1="${x0.toFixed(1)}" x2="${x0.toFixed(1)}" y1="0" y2="100%"/>`;
      const right = a > W * .6;
      $('#axplot').insertAdjacentHTML('beforeend', `<div class="pin${right ? ' r' : ''}" style="${right ? `right:${(W - Math.max(a, 0)).toFixed(1)}px` : `left:${Math.max(a, 0).toFixed(1)}px`}">${esc(sel.when)}</div>`);
    }
  }
  svg.innerHTML = guide + `<path class="faint${sel ? ' low' : ''}" d="${faint}"/><path class="faint dash${sel ? ' low' : ''}" d="${dash}"/><path class="hot" d="${hot}"/>`;
}

/* ---------- moving ---------- */
let tween = 0;
// lay out again, but keep the event nearest to the middle where it is on the screen
function settle(still){
  if (S.view !== 'timeline') return draw();
  const mid = innerHeight * .5, tops = {}; let best = null, near = Infinity;
  for (const l of LAYERS){
    if (LANE[l.id].row.hidden) continue;
    const top = tops[l.id] = LANE[l.id].plot.getBoundingClientRect().top;
    for (const e of l.events) if (e.pos && e.on){ const y = top + e.pos.y, d = Math.abs(y - mid) + Math.abs(px(e.u0) - W / 2) * .5; if (y > 60 && y < innerHeight && d < near){ near = d; best = e; } }
  }
  const y0 = best && tops[best.layer.id] + best.pos.y, s0 = $('#stage').getBoundingClientRect().top;
  version++; stale = true; paint();
  if (!best || (still && s0 > 0)) return; // the zoom buttons stay under the finger
  const L = LANE[best.layer.id], y = L.plot.getBoundingClientRect().top + (best.pos ? best.pos.y : L.h - 24);
  if (Math.abs(y - y0) > 1) window.scrollBy(0, y - y0);
  const s = $('#stage').getBoundingClientRect().top; if (s0 <= 0 && s > 0) window.scrollBy(0, s);
}
// after zooming with fingers or wheel
function tidy(){
  if (Math.abs((S.u1 - S.u0) / laidD - 1) < 1e-6) return;
  const c = $('#lanes').classList; c.add('glide'); settle(); setTimeout(() => c.remove('glide'), 260);
}
// how: true glides there, 'live' follows fingers or wheel and is tidied afterwards, nothing goes there at once
function setView(a, b, how){
  let d = Math.min(Math.max(b - a, DMIN), UMAX - UMIN), m = (a + b) / 2;
  a = m - d / 2; b = m + d / 2;
  if (a < UMIN){ a = UMIN; b = a + d; } if (b > UMAX){ b = UMAX; a = b - d; }
  cancelAnimationFrame(tween); aim = null;
  if (how !== true || reduced.matches || S.view !== 'timeline'){
    S.u0 = a; S.u1 = b;
    if (how === 'live') return draw(true);
    eras();
    if (how === true) settle(true); else draw(Math.abs(d / laidD - 1) < 1e-6);
    return;
  }
  const s0 = S.u0, s1 = S.u1, t0 = performance.now();
  aim = [a, b]; settle(true); // rows change once, at the start; the rest is one smooth movement
  const step = t => {
    const p = Math.min((t - t0) / 380, 1), k = 1 - Math.pow(1 - p, 3);
    S.u0 = s0 + (a - s0) * k; S.u1 = s1 + (b - s1) * k; draw(true);
    if (p < 1) tween = requestAnimationFrame(step); else { S.u0 = a; S.u1 = b; aim = null; eras(); }
  };
  tween = requestAnimationFrame(step);
}
const zoomAt = (f, x, anim) => { const c = S.u0 + (S.u1 - S.u0) * x, d = (S.u1 - S.u0) * f; setView(c - d * x, c + d * (1 - x), anim); };
function fit(list, pad = .12, min = .35){
  if (!list.length) return;
  let a = Math.min(...list.map(e => e.u0)), b = Math.max(...list.map(e => e.u1)), d = Math.max(b - a, min);
  const m = (a + b) / 2; setView(m - d * (.5 + pad), m + d * (.5 + pad * 2), true);
}
function reveal(e){
  if (S.view !== 'timeline') return;
  const x = px(e.u0); draw();
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const d = S.u1 - S.u0;
    if (x < 10 || x > W * .9 || e.el.hidden) setView(e.u0 - Math.min(d, 1.4) * .4, e.u0 + Math.min(d, 1.4) * .6, true);
    const r = (S.solo ? e.el : LANE[e.layer.id].row).getBoundingClientRect(), bottom = narrow.matches ? innerHeight * .4 : innerHeight;
    if (r.top < 60 || r.bottom > bottom) window.scrollBy({top:r.top - Math.min(140, bottom / 3), behavior:reduced.matches ? 'auto' : 'smooth'});
  }));
}

/* ---------- controls ---------- */
function eras(){
  const l = only();
  $('#eras').innerHTML = ERAS.map((e, i) => {
    if (l && i && !l.events.some(x => shown(x) && x.from <= e[2] && (x.to ?? x.from) >= e[1])) return '';
    const [a, b] = eraRange(i), on = Math.abs(a - S.u0) < .02 && Math.abs(b - S.u1) < .02;
    return `<button type="button" class="era" data-era="${i}" aria-pressed="${on}">${e[0]}</button>`;
  }).join('');
}
// the full extent of one source, with room on the right for the last labels
function whole(l){
  const es = l.events.filter(shown), a = Math.min(...es.map(e => e.u0)), b = Math.max(...es.map(e => e.u1)), d = Math.max(b - a, .35);
  return [Math.max(a - d * .03, UMIN), Math.min(b + d * .14, UMAX)];
}
function eraRange(i){
  if (!i) return S.solo ? whole(only()) : [UMIN, UMAX];
  let a = uOf(ERAS[i][1]), b = uOf(ERAS[i][2]); const d = b - a; a = Math.max(a - d * .03, UMIN); b = Math.min(b + d * .03, UMAX); return [a, b];
}
function legend(){
  const one = only(); $('#legend').hidden = !!one && !one.events.some(e => e.est);
  $('#legend').innerHTML = (one ? [] : Object.entries(KINDS)).map(([k, v]) => {
    const on = LAYERS.some(l => l.kind === k && visible(l));
    return `<button type="button" class="kindbtn" data-kind="${k}" aria-pressed="${on}">${sw(k)}${v.name}</button>`;
  }).join('') + `<button type="button" class="kindbtn" data-flag="est" aria-pressed="${S.est}"><span class="sw dashed"></span>Estimated date</button>` + (one ? '' : `<button type="button" class="kindbtn" data-flag="lines" aria-pressed="${S.lines}"><svg class="lsw" viewBox="0 0 20 12" aria-hidden="true"><path d="M1 1C1 8 19 4 19 11"/></svg>Lines between parallels</button>`);
  const n = LAYERS.filter(visible).length;
  $('#layersN').textContent = n === LAYERS.length ? '' : `${n} of ${LAYERS.length}`;
  $('#layersPop').innerHTML = `<div class="acts"><button type="button" class="btn" data-all="1">Show all</button><button type="button" class="btn" data-all="0">Hide all</button></div>` +
    LAYERS.map(l => `<div class="prow"><label><input type="checkbox" data-tog="${l.id}"${visible(l) ? ' checked' : ''}>${sw(l.kind)}<span>${esc(l.name)} <small>${l.events.filter(e => !e.est).length + (l.sequence || []).length}</small></span></label><button type="button" data-solo="${l.id}" aria-label="Open ${esc(l.name)} alone">Only this</button></div>`).join('');
}
function status(){
  const el = $('#status'), n = LAYERS.filter(visible).length;
  const one = only(), all = one ? ' <button type="button" data-solo="">Show all sources</button>' : '';
  if (!n){ el.innerHTML = 'All sources are hidden. <button type="button" data-all="1">Show all sources</button>'; return; }
  if (S.q){
    const m = EV.filter(e => shown(e) && matches(e)).length;
    el.innerHTML = (m ? `${m} ${m === 1 ? 'event matches' : 'events match'} “${esc($('#q').value.trim())}”` : `No event matches “${esc($('#q').value.trim())}”`) + (one ? ` in ${esc(one.name)}.` : '') + ' <button type="button" data-clear="1">Clear search</button>' + all;
  } else el.innerHTML = one ? `<b>${esc(one.name)}</b> alone, ${plural(one.events.filter(shown).length, 'event')}.${narrow.matches ? ' <button type="button" data-about="1">About this source</button>' : ''}${all}` : '';
}
function refresh(){ legend(); status(); draw(); if (S.view === 'list') list(); }

/* ---------- list ---------- */
function list(){
  const es = EV.filter(e => shown(e) && matches(e)).sort((a, b) => a.from - b.from);
  let html = '', g = -1;
  for (const e of es){
    let i = GROUPS.length - 1; while (i > 0 && e.from < GROUPS[i][0]) i--;
    if (i !== g){ g = i; html += `<h3>${GROUPS[i][1]}</h3>`; }
    html += `<button type="button" class="item${e.id === S.event ? ' sel' : ''}" data-ev="${e.id}">${e.pic ? img(e, 120, '') : '<i></i>'}<span class="d">${esc(when(e))}</span><span class="t">${esc(e.title)}<small>${esc(e.ref)}</small></span><span class="s">${sw(e.layer.kind)}${esc(e.layer.name)}</span></button>`;
  }
  $('#listv').innerHTML = html || '<p class="none">Nothing to list. Clear the search or show more sources.</p>';
}

/* ---------- panel ---------- */
let TEXTS = []; const MORE = {}, long = id => `<p class="txt long" data-more="${id}">${esc(MORE[id] || '')}</p>`;
const row = (e, cur) => `<li><button type="button" data-ev="${e.id}"${cur ? ' aria-current="true"' : ''}>${sw(e.layer.kind)}<b>${esc(e.title)}</b><span>${esc(when(e))}</span><span>${esc(e.layer.name)}, ${esc(e.ref)}</span></button></li>`;
const basis = e => { const b = byId[e.est.basis]; return `<h3>How this date was estimated</h3><p class="muted">The source gives no date. ${esc(e.est.why)}</p><ul class="cmp">${row(b)}</ul>`; };
// what the other layers place closest to the same date
const around = e => {
  const es = LAYERS.filter(l => l !== e.layer && (S.solo || visible(l))).map(l => l.events.filter(x => (S.est || !x.est) && x.b1 - x.b0 < .6).map(x => [x, x.b0 <= e.b1 && x.b1 >= e.b0 ? 0 : Math.min(Math.abs(x.b0 - e.b1), Math.abs(x.b1 - e.b0))]).sort((a, b) => a[1] - b[1])[0])
    .filter(x => x && x[1] < .12).sort((a, b) => a[1] - b[1]).slice(0, 6).map(x => x[0]).sort((a, b) => a.from - b.from);
  return es.length ? `<h3>Around the same time</h3><ul class="cmp">${es.map(x => row(x)).join('')}</ul>` : '';
};
const echoes = e => ECHO[e.id] ? `<h3>Echoed in a story without dates</h3><ul>${ECHO[e.id].map(([l, s, w]) => `<li>${esc(l.name)}, ${esc(s.ref)}: ${esc(s.title)}. <span class="muted">${esc(w)}</span></li>`).join('')}</ul>` : '';
const inThread = k => EV.filter(e => (e.threads || []).includes(k) && (S.est || !e.est)).sort((a, b) => a.from - b.from);
// one entry per other layer: the one closest in time
const nearest = (k, e) => LAYERS.filter(l => l !== e.layer).map(l => l.events.filter(x => (x.threads || []).includes(k) && (S.est || !x.est)).sort((a, b) => Math.abs(a.b0 - e.b0) - Math.abs(b.b0 - e.b0))[0]).filter(Boolean).sort((a, b) => a.from - b.from);
const bar = back => `<div class="bar">${!back ? '<span></span>' : S.solo ? (S.event ? '<button type="button" data-about="1">About this source</button>' : '<button type="button" data-solo="">Show all sources</button>') : '<button type="button" data-home="1">All threads</button>'}<button type="button" class="close" data-close="1">Close</button></div>`;
function panel(open){
  const p = $('#panel'); let h;
  if (S.event){
    const e = byId[S.event], l = e.layer, i = l.events.indexOf(e), ts = (e.threads || []).map(k => THREADS.find(t => t.key === k));
    h = bar(true) + `<div class="src">${sw(l.kind)}<span>${esc(l.name)}</span></div><h2>${esc(e.title)}</h2><p class="when">${esc(when(e))}</p>${figure(e)}<p class="txt">${esc(e.text)}</p>${long(e.id)}${e.est ? basis(e) : ''}
    <dl>${where(e)}<div><dt>Kind of source</dt><dd>${KINDS[l.kind].one}. ${KINDS[l.kind].note}</dd></div></dl>` + around(e) + echoes(e) +
    ts.map(t => { let rs = nearest(t.key, e); const own = !rs.length; if (own) rs = inThread(t.key).filter(x => x !== e); return rs.length ? `<h3>${esc(t.title)}${own ? ': other entries' : ' in other layers'}</h3><ul class="cmp">${rs.map(x => row(x)).join('')}</ul>${`<p><button type="button" class="btn" data-thread="${t.key}">Follow this thread</button></p>`}` : ''; }).join('') +
    `<div class="nav"><button type="button" data-ev="${l.events[i - 1]?.id || ''}"${i ? '' : ' disabled'}>Earlier in this layer</button><button type="button" data-ev="${l.events[i + 1]?.id || ''}"${l.events[i + 1] ? '' : ' disabled'}>Later</button></div>`;
  } else if (S.solo){
    const l = only();
    h = bar(true) + `<div class="src">${sw(l.kind)}<span>${KINDS[l.kind].one}</span></div><h2>${esc(l.name)}</h2><p class="when">${esc(l.written)}</p><p class="muted">${esc(l.by)}</p><p class="txt">${esc(l.about)}</p><p class="txt muted">${esc(l.limits)}</p>
    <h3>Sources</h3><ul>${l.sources.map(s => `<li>${link(s[0], s[1] || BOOKS.find(b => s[0].includes(b[0]))?.[2])}</li>`).join('')}</ul>
    <h3>Events</h3><ul class="cmp">${l.events.filter(shown).map(x => row(x)).join('')}</ul>`;
  } else if (S.thread){
    const t = THREADS.find(x => x.key === S.thread), es = inThread(t.key);
    const sq = LAYERS.flatMap(l => (l.sequence || []).filter(s => (s.threads || []).includes(t.key) && !(s.est && S.est)).map(s => [l, s]));
    h = bar(true) + `<h2>${esc(t.title)}</h2><p class="when">${esc(t.subtitle)}</p><p class="txt">${esc(t.note)}</p><ul class="cmp">${es.map(x => row(x)).join('')}</ul>` +
      (sq.length ? `<h3>Told without a date</h3><ul>${sq.map(([l, s]) => `<li>${esc(s.title)}. <span class="muted">${esc(l.name)}, ${esc(s.ref)}</span></li>`).join('')}</ul>` : '');
  } else {
    h = `<div class="bar"><h2 style="margin:0">Follow one event</h2><button type="button" class="close" data-close="1">Close</button></div><p class="muted txt" style="margin-top:0">The same event returns in layer after layer with a new date and a new cause.</p><ul class="tidx">${THREADS.map(t => `<li><button type="button" data-thread="${t.key}"><b>${esc(t.title)}</b><span>${esc(t.subtitle)}</span></button></li>`).join('')}</ul>`;
  }
  p.innerHTML = h; p.scrollTop = 0; p.classList.toggle('open', !!open);
}
// redraw at once and scroll by as much as rows above the given element have grown
function hold(el, change){
  const y = el.getBoundingClientRect().top; change(); stale = true; paint();
  const d = el.getBoundingClientRect().top - y; if (Math.abs(d) > 1) window.scrollBy(0, d);
}
function expand(id, on){
  const L = LANE[id];
  hold(L.row, () => on ? S.open.add(id) : S.open.delete(id));
  if (on) L.fewer.focus({preventScroll:true}); else { const t = L.row.getBoundingClientRect().top; if (t < 70) window.scrollBy(0, t - 80); L.row.firstChild.focus({preventScroll:true}); }
}
function pick(id, from){
  const e = byId[id]; if (!e) return;
  if (S.solo && e.layer.id !== S.solo) setSolo(null, true);
  S.event = id; S.hover = null;
  if (e.est && !S.est){ S.est = true; legend(); }
  if (S.hidden.has(e.layer.id)){ S.hidden.delete(e.layer.id); legend(); }
  if (S.thread && !(e.threads || []).includes(S.thread)) setThread(null);
  panel(true); hash();
  if (S.view === 'list'){ document.querySelectorAll('.item').forEach(n => n.classList.toggle('sel', n.dataset.ev === id)); }
  else if (from === 'plot') hold(e.el, () => {}); else reveal(e);
}
// open one source alone, or go back to all of them
function setSolo(id, quiet){
  id = id || null; if (id === S.solo) return;
  const was = S.solo, y0 = scrollY; if (!was) S.back = y0;
  S.solo = id; setThread(null); if (S.event && byId[S.event].layer.id !== id && id) S.event = null;
  setScale(only()); cancelAnimationFrame(tween); aim = null; version++;
  $('#lanes').classList.toggle('solo', !!id); $('#srcnav').hidden = !id;
  document.querySelectorAll('#srcnav button').forEach(b => b.dataset.solo === (id || '') ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
  document.querySelectorAll('#seqs > [data-l], #srcs > [data-l]').forEach(n => { n.hidden = !!id && n.dataset.l !== id; });
  $('#undated').hidden = !!id && !only().sequence; $('#foldAll').hidden = !!id;
  // a source opened alone shows its story; afterwards the story is as it was
  for (const n of stories()){ if (n.dataset.l === was) n.open = n.was; if (n.dataset.l === id){ n.was = n.open; n.open = true; } }
  $('#hint').textContent = id ? HINT.one : HINT.all;
  setView(...(id ? whole(only()) : [UMIN, UMAX])); legend(); status(); if (S.view === 'list') list();
  if (quiet) return;
  if (!id) S.event = null;
  panel(false); hash(); stale = true; paint();
  if (id){
    const top = $('#stage').getBoundingClientRect().top; if (top < 0 || top > innerHeight * .6 || (y0 && top)) scrollTo({top:scrollY + top});
    const cur = $(`#srcnav [data-solo="${id}"]`); if (S.view === 'timeline'){ if (document.activeElement !== document.body) cur.focus({preventScroll:true}); const n = $('#srcnav'); n.scrollLeft = cur.offsetLeft - 16; }
  } else { scrollTo({top:S.back || 0}); if (S.view === 'timeline') LANE[was].row.firstChild.focus({preventScroll:true}); }
}
const HINT = {
  all:'Select a source name to open it alone. Drag to move. Pinch, or hold Ctrl or ⌘ and scroll, to zoom. The scale is compressed: each step to the left covers far more time than the one before it. Thin lines join parallel events. Select an event to see its own. A number such as +5 counts events that did not fit: select it to expand the row.',
  one:'Drag to move. Pinch, or hold Ctrl or ⌘ and scroll, to zoom. The scale is stretched where this source has many events, so equal distances are not equal spans of time. Select an event for its text, its page and its parallels in other sources.'
};
function setThread(k){ S.thread = k || null; $('#threadSel').value = k || ''; }
function follow(k){
  if (S.solo) setSolo(null, true);
  setThread(k); S.event = S.hover = null; S.q = ''; $('#q').value = '';
  panel(!!k); hash(); status();
  if (S.view === 'list') list(); else if (k){ fit(inThread(k).filter(e => visible(e.layer))); if (narrow.matches) $('#stage').scrollIntoView(); } else draw();
}
function home(){ setThread(null); S.event = null; panel(!narrow.matches); hash(); refresh(); }
function hash(){ try { history.replaceState(null, '', S.solo ? '#source-' + (S.event || S.solo) : S.event ? '#' + S.event : S.thread ? '#' + THREADS.find(t => t.key === S.thread).id : location.pathname + location.search); } catch {} }
function setMode(v){
  S.view = v; $('#board').hidden = v !== 'timeline'; $('#listv').hidden = v !== 'list'; $('#eras').hidden = v !== 'timeline';
  document.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === v));
  if (v === 'list') list(); else draw();
}

/* ---------- lower sections ---------- */
const compare = s => s.compare ? `<div class="like"><span>Compare with</span>${s.compare.map(c => `<p><button type="button" data-ev="${c.id}">${esc(byId[c.id].title)}</button>${esc(byId[c.id].when)}. ${esc(c.why)}</p>`).join('')}</div>` : '';
function lower(){
  $('#seqs').innerHTML = LAYERS.filter(l => l.sequence).map(l => `<details class="seq" data-l="${l.id}"><summary><svg class="tw" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5"/></svg>${sw(l.kind)}<h3>${esc(l.name)}</h3><span>${l.sequence.length} steps</span></summary><p>${esc(l.sequenceNote)}</p><ol class="steps">${l.sequence.map(s => `<li><b>${esc(s.title)}</b><p>${esc(s.text)}</p><details class="fuller"><summary>More</summary>${long(s.id)}</details><p class="ref">${s.films ? 'Films: ' + films(s, ', ') : link(s.ref, s.url)}</p>${s.est ? `<p class="estd"><button type="button" data-ev="${s.id}">Estimated: ${esc(s.est.when.replace(/^About/, 'about'))}</button></p>` : ''}${compare(s)}</li>`).join('')}</ol></details>`).join('');
  $('#srcs').innerHTML = LAYERS.map(l => `<article data-l="${l.id}"><h3>${sw(l.kind)}${esc(l.name)}</h3><p>${esc(l.about)}</p><p class="muted">${esc(l.limits)}</p><ul>${l.sources.map(s => `<li>${link(s[0], s[1] || BOOKS.find(b => s[0].includes(b[0]))?.[2])}</li>`).join('')}</ul></article>`).join('');
  $('#undated').hidden = $('#sources').hidden = false;
}

// each story folds on its own, and one button does all of them
const stories = () => [...document.querySelectorAll('#seqs > details')];
const foldLabel = () => { $('#foldAll').textContent = stories().every(n => n.open) ? 'Fold all' : 'Expand all'; };
document.addEventListener('toggle', foldLabel, true);

/* ---------- input ---------- */
let suppress = false;
document.addEventListener('click', ev => {
  const h = ev.target.closest('.seq > summary');
  // a long story folds from its fixed heading: keep that heading where it is
  if (h && h.parentNode.open){ const y = h.getBoundingClientRect().top; requestAnimationFrame(() => scrollBy(0, h.getBoundingClientRect().top - y)); }
  const f = ev.target.closest('[data-film]');
  if (f){ ev.preventDefault(); f.parentNode.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${f.dataset.film}?autoplay=1" title="Film" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>`; return; }
  const b = ev.target.closest('button'); const pop = $('#layersPop');
  if (!ev.target.closest('.pop') && !pop.hidden){ pop.hidden = true; $('#layersBtn').setAttribute('aria-expanded', 'false'); }
  if (!b) return;
  if (suppress && b.closest('.lanes')) return;
  const d = b.dataset;
  if (d.row) expand(d.row, b.classList.contains('more'));
  else if (d.ev) pick(d.ev, b.closest('.lplot') ? 'plot' : '');
  else if (d.solo !== undefined){ if (b.closest('#layersPop')){ pop.hidden = true; $('#layersBtn').setAttribute('aria-expanded', 'false'); } setSolo(d.solo); }
  else if (d.about){ S.event = null; panel(true); hash(); draw(); }
  else if (d.thread) follow(d.thread);
  else if (d.home) home();
  else if (d.close){ S.event = null; panel(false); hash(); draw(); }
  else if (d.era !== undefined) setView(...eraRange(+d.era), true);
  else if (d.view) setMode(d.view);
  else if (d.kind){ const ls = LAYERS.filter(l => l.kind === d.kind), on = ls.some(visible); ls.forEach(l => on ? S.hidden.add(l.id) : S.hidden.delete(l.id)); refresh(); }
  else if (d.flag){ S[d.flag] = !S[d.flag]; refresh(); }
  else if (d.all !== undefined){ if (S.solo) setSolo(null, true); S.hidden = d.all === '1' ? new Set() : new Set(LAYERS.map(l => l.id)); refresh(); }
  else if (d.clear){ $('#q').value = ''; S.q = ''; refresh(); $('#q').focus(); }
  else if (b.id === 'foldAll'){ const on = !stories().every(n => n.open); stories().forEach(n => { n.open = on; }); }
  else if (b.id === 'zin') zoomAt(.5, .5, true);
  else if (b.id === 'zout') zoomAt(2, .5, true);
  else if (b.id === 'layersBtn'){ pop.hidden = !pop.hidden; b.setAttribute('aria-expanded', String(!pop.hidden)); }
});
document.addEventListener('change', ev => {
  const t = ev.target;
  if (t.dataset.tog){ if (S.solo){ S.hidden = new Set(LAYERS.filter(l => l.id !== S.solo).map(l => l.id)); setSolo(null, true); S.event = null; panel(false); hash(); } t.checked ? S.hidden.delete(t.dataset.tog) : S.hidden.add(t.dataset.tog); const id = t.dataset.tog; refresh(); document.querySelector(`[data-tog="${id}"]`)?.focus(); }
  else if (t.id === 'threadSel') t.value ? follow(t.value) : home();
});
document.addEventListener('pointerover', ev => {
  if (ev.pointerType !== 'mouse' || S.view !== 'timeline') return;
  const b = ev.target.closest('.tidx [data-thread]'), k = b ? b.dataset.thread : null;
  if (k !== S.hover){ S.hover = k; draw(); }
});
document.addEventListener('keydown', ev => {
  if (ev.key === 'Escape'){
    if (!$('#layersPop').hidden){ $('#layersPop').hidden = true; $('#layersBtn').setAttribute('aria-expanded', 'false'); $('#layersBtn').focus(); }
    else if (S.solo){ if (S.event){ S.event = null; panel(false); hash(); draw(); } else setSolo(null); }
    else if (S.event || S.thread) home();
  }
});
function bind(){
  let t; $('#q').addEventListener('input', ev => { clearTimeout(t); t = setTimeout(() => {
    S.q = ev.target.value.trim().toLowerCase(); if (S.q && S.thread) setThread(null); S.event = null; refresh();
    const m = S.q ? EV.filter(e => shown(e) && matches(e)) : []; if (m.length && S.view === 'timeline') fit(m);
  }, 180); });
  $('#axplot').addEventListener('keydown', ev => {
    const d = (S.u1 - S.u0) * .15;
    if (ev.key === 'ArrowLeft') setView(S.u0 - d, S.u1 - d); else if (ev.key === 'ArrowRight') setView(S.u0 + d, S.u1 + d);
    else if (ev.key === '+' || ev.key === '=') zoomAt(.7, .5, true); else if (ev.key === '-') zoomAt(1.4, .5, true); else return;
    ev.preventDefault();
  });
  const at = x => { const r = $('#axplot').getBoundingClientRect(); return Math.min(Math.max((x - r.left) / r.width, 0), 1); };
  for (const el of [$('#lanes'), $('#axplot')]){
    const pts = new Map(); let start = null, rest = 0;
    el.addEventListener('wheel', ev => {
      if (ev.ctrlKey || ev.metaKey){ ev.preventDefault(); zoomAt(Math.exp(Math.max(-60, Math.min(60, ev.deltaY)) * .008), at(ev.clientX), 'live'); clearTimeout(rest); rest = setTimeout(() => { eras(); tidy(); }, 140); }
      else if (Math.abs(ev.deltaX) > Math.abs(ev.deltaY)){ ev.preventDefault(); const d = ev.deltaX / W * (S.u1 - S.u0); setView(S.u0 + d, S.u1 + d); }
    }, {passive:false});
    el.addEventListener('pointerdown', ev => {
      if (ev.button || ev.target.closest('.lname,.fewer,.srcnav')) return;
      pts.set(ev.pointerId, [ev.clientX, ev.clientY]); suppress = false; $('#lanes').classList.remove('glide'); grab();
    });
    const grab = () => { start = {p:[...pts.values()], u0:S.u0, u1:S.u1, on:suppress}; };
    el.addEventListener('pointermove', ev => {
      if (!pts.has(ev.pointerId)) return;
      const now = [ev.clientX, ev.clientY]; pts.set(ev.pointerId, now); const p = [...pts.values()], D = start.u1 - start.u0;
      if (p.length === 1){
        if (!start.on){
          const dx = Math.abs(now[0] - start.p[0][0]), dy = Math.abs(now[1] - start.p[0][1]), touch = ev.pointerType !== 'mouse';
          if (touch ? Math.hypot(dx, dy) < 10 : dx < 5) return;
          // a finger either scrolls the page or moves the timeline, never both
          if (touch && dx < dy * 1.3){ pts.delete(ev.pointerId); return; }
          start.on = suppress = true; if (touch) start.p = [now];
          el.classList.add('drag'); try { el.setPointerCapture(ev.pointerId); } catch {}
        }
        const d = -(now[0] - start.p[0][0]) / W * D; setView(start.u0 + d, start.u1 + d, 'live');
      } else {
        suppress = true;
        const s0 = Math.abs(start.p[0][0] - start.p[1][0]) || 1, s = Math.abs(p[0][0] - p[1][0]) || 1, nd = D * s0 / s;
        const c0 = start.u0 + D * at((start.p[0][0] + start.p[1][0]) / 2), x = at((p[0][0] + p[1][0]) / 2);
        setView(c0 - nd * x, c0 + nd * (1 - x), 'live');
      }
    });
    const up = ev => { if (!pts.delete(ev.pointerId)) return; el.classList.remove('drag'); if (pts.size) grab(); else { if (suppress){ eras(); tidy(); } setTimeout(() => { suppress = false; }, 0); } };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  }
  new ResizeObserver(() => draw()).observe($('#axplot'));
  document.fonts?.ready.then(() => { measure(); draw(); });
  narrow.addEventListener('change', () => { panel(false); draw(); });
  addEventListener('hashchange', fromHash);
}
function fromHash(){
  const h = decodeURIComponent(location.hash.slice(1)); if (!h) return;
  const o = h.match(/^source-([a-z]+)(?:\/\1)?(?:-(\w+))?$/);
  if (o && LAYERS.some(l => l.id === o[1])){ setSolo(o[1]); if (byId[o[1] + '-' + o[2]]) pick(o[1] + '-' + o[2]); return; }
  const t = THREADS.find(x => x.id === h);
  if (byId[h]) pick(h); else if (t) follow(t.key);
}

/* ---------- start ---------- */
const get = async p => { const r = await fetch(p); if (!r.ok) throw new Error(p + ': ' + r.status); return r.json(); };
(async () => {
  try {
    const ix = await get('data/index.json');
    THREADS = ix.threads; TEXTS = ix.texts || [];
    const [pics, links, ...ls] = await Promise.all(['images', 'links', ...ix.layers].map(id => get(`data/${id}.json`)));
    LAYERS = ls; READ = links.read; BOOKS = links.books;
    for (const [key, p] of Object.entries(pics)) for (const id of p[4]) PICS[id] = Object.assign(p, {key});
  } catch (err){
    $('#stage').innerHTML = `<p class="fail">The data files could not be loaded (${esc(err.message)}). Reload the page. If you opened index.html straight from a folder, start a local web server first, as the README describes.</p>`;
    return;
  }
  for (const l of LAYERS){
    for (const s of l.sequence || []) if (s.est) l.events.push({...s, ...s.est, est:s.est, weight:1});
    for (const e of l.events){
      e.layer = l; e.pic = PICS[e.id]; e.weight ??= 2; e.u0 = e.b0 = baseU(e.from); e.u1 = e.b1 = baseU(e.to ?? e.from);
      e.hay = [e.title, e.when, e.text, e.ref, l.name, ...(e.films || []).map(f => f[0])].join(' ').toLowerCase(); byId[e.id] = e; EV.push(e);
    }
    l.events.sort((a, b) => a.from - b.from);
  }
  for (const l of LAYERS) for (const s of l.sequence || []) for (const c of s.compare || []) (ECHO[c.id] ??= []).push([l, s, c.why]);
  const steps = LAYERS.reduce((n, l) => n + (l.sequence || []).length, 0);
  $('#counts').textContent = `${EV.filter(e => !e.est).length + steps} entries from ${LAYERS.length} accounts`;
  $('#threadSel').insertAdjacentHTML('beforeend', THREADS.map(t => `<option value="${t.key}">${esc(t.title)}</option>`).join(''));
  S.u0 = UMIN; S.u1 = UMAX;
  measure(); buildLanes(); eras(); legend(); panel(false); lower(); bind(); draw(); fromHash();
  // The longer descriptions come last, so the timeline does not wait for them.
  for (const f of TEXTS) fetch(`text/${f}.txt`).then(r => r.ok ? r.text() : '').then(t => {
    for (const m of t.matchAll(/^# (\S+)\n([^#]*)/gm)) MORE[m[1]] = m[2].trim();
    for (const p of document.querySelectorAll('[data-more]')) p.textContent = MORE[p.dataset.more] || '';
  }).catch(() => {});
})();
