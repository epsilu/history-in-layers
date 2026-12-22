'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KINDS = {
  evidence:  {name:'Evidence and science', one:'Evidence', note:'Rests on finds and measurements that others can check.'},
  tradition: {name:'Ancient text or tradition', one:'Ancient text or tradition', note:'Shows what people told or wrote. The story itself need not have happened.'},
  claim:     {name:'Modern claim', one:'Modern claim', note:'Rests on the word of its author or channel. No independent evidence supports it.'},
  fiction:   {name:'Fiction', one:'Fiction', note:'Presented by its maker as an AI-generated story.'}
};
const NOW = 2026, C = 60;
const uOf = y => { const a = NOW - y; return -Math.sign(a) * Math.log10(1 + Math.abs(a) / C); };
const yOf = u => { const a = C * (Math.pow(10, Math.abs(u)) - 1); return NOW + Math.sign(u) * a; };
const ERAS = [
  ['Everything', -950e9, 7550], ['Before humans', -950e9, -1e6], ['First humans', -900000, -30000],
  ['Ice Age and Atlantis', -62000, -6500], ['Sumer and Egypt', -4300, -1000],
  ['After AD 1', -60, 1900], ['Since 1850', 1850, 2032], ['Forecasts', 1990, 7600]
];
const GROUPS = [[-Infinity,'Before 1 million years ago'],[-999999,'1 million to 50,000 years ago'],[-48000,'50,000 to 10,000 BC'],[-9999,'10,000 to 3000 BC'],[-2999,'3000 BC to AD 1'],[1,'AD 1 to 1800'],[1801,'1800 to today'],[NOW + 1,'Still to come']];
const reduced = matchMedia('(prefers-reduced-motion:reduce)');
const narrow = matchMedia('(max-width:1080px)');

let LAYERS = [], EV = [], THREADS = [], byId = {}, LANE = {}, ECHO = {};
const S = {view:'timeline', u0:0, u1:1, hidden:new Set(), thread:null, hover:null, event:null, layer:null, q:'', lines:true, est:true};
const UMIN = uOf(-950e9) - .35, UMAX = uOf(7550) + .5, DMIN = .05;

const link = (text, url) => url ? `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(text)}</a>` : esc(text);
const sw = k => `<span class="sw" data-k="${k}"></span>`;
const visible = l => !S.hidden.has(l.id);
const shown = e => visible(e.layer) && (S.est || !e.est);
const when = e => e.est ? 'Estimated: ' + e.when.replace(/^About/, 'about') : e.when;
const activeThread = () => S.hover || S.thread;
function matches(e){
  const t = activeThread();
  if (t && !(e.threads || []).includes(t)) return false;
  return !S.q || e.hay.includes(S.q);
}

/* ---------- drawing ---------- */
let W = 800, raf = 0, ctx = document.createElement('canvas').getContext('2d');
const draw = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; paint(); }); };
const px = u => (u - S.u0) / (S.u1 - S.u0) * W;

function measure(){
  for (const e of EV){
    ctx.font = `${e.weight === 1 ? 600 : 400} 13px Archivo, system-ui, sans-serif`;
    e.lw = ctx.measureText(e.title).width * (document.fonts?.check?.('13px Archivo') ? .97 : 1) + 18;
  }
}
function buildLanes(){
  const root = $('#lanes');
  root.querySelectorAll('.lane').forEach(n => n.remove());
  for (const l of LAYERS){
    const d = document.createElement('div');
    d.className = 'lane'; d.dataset.k = l.kind;
    d.innerHTML = `<button type="button" class="lname" data-layer="${l.id}"><b>${esc(l.name)}</b><small>${sw(l.kind)}${esc(l.written)}</small></button><div class="lplot"></div>`;
    const plot = d.lastChild;
    for (const e of l.events){
      const b = document.createElement('button');
      b.type = 'button'; b.dataset.ev = e.id; b.className = 'ev' + (e.weight === 1 ? ' w1' : '') + (e.est ? ' est' : '');
      b.setAttribute('aria-label', `${e.title}. ${when(e)}. ${l.name}.`);
      b.innerHTML = `<i></i><span>${esc(e.title)}</span>`;
      e.el = b; plot.append(b);
    }
    LANE[l.id] = {row:d, plot, more:[]};
    root.append(d);
  }
}
const rowsFor = l => l.events.length > 30 ? 4 : l.events.length > 12 ? 3 : 2;

function paint(){
  if (S.view !== 'timeline') return;
  W = $('#axplot').clientWidth || W;
  const RH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--rh')) || 26;
  const filtering = !!(activeThread() || S.q);
  for (const l of LAYERS){
    const L = LANE[l.id]; L.row.hidden = !visible(l);
    if (L.row.hidden) continue;
    const R = rowsFor(l), strip = l.events.length > 2 ? 24 : 0;
    L.plot.style.height = R * RH + strip + 10 + 'px';
    const occ = Array.from({length:R}, () => []);
    const free = (r, a, b) => occ[r].every(o => b <= o[0] || a >= o[1]);
    const todo = [];
    for (const e of l.events){
      e.pos = e.at = null;
      if (!shown(e)){ e.el.hidden = true; continue; }
      const x0 = px(e.u0), x1 = px(e.u1);
      if (x1 < -4 || x0 > W + 4){ e.el.hidden = true; continue; }
      e.x0 = x0; e.x1 = x1; e.isSpan = x1 - x0 >= 14;
      e.hit = !filtering || matches(e);
      todo.push(e);
    }
    todo.sort((a, b) => (b.id === S.event) - (a.id === S.event) || b.hit - a.hit || a.weight - b.weight || a.x0 - b.x0);
    const over = [];
    const put = (e, r, lab, flip) => {
      e.pos = {r, y:5 + r * RH}; e.at = [Math.max(e.x0, 0), e.pos.y + (e.isSpan ? RH - 4 : RH / 2)]; e.el.hidden = false;
      const c = e.el.classList;
      c.toggle('span', e.isSpan); c.toggle('nolab', !lab); c.toggle('flip', !!flip);
      c.toggle('dim', filtering && !e.hit); c.toggle('sel', e.id === S.event);
      const left = e.isSpan ? Math.max(e.x0, -6) : e.x0;
      e.el.style.transform = `translate(${left.toFixed(1)}px,${e.pos.y}px)`;
      if (e.isSpan){
        const w = Math.min(e.x1, W + 6) - left;
        e.el.style.width = w + 'px'; e.el.style.setProperty('--w', w + 'px');
        e.el.style.setProperty('--sl', (left < 4 ? 4 - left : 0) + 'px');
      } else e.el.style.width = '';
    };
    for (const e of todo){
      let done = false;
      if (e.hit){
        const a = Math.max(e.x0, e.isSpan ? 0 : -10);
        for (let r = 0; r < R && !done; r++){
          const s = e.isSpan ? a - 3 : e.x0 - 8, t = Math.max(e.isSpan ? e.x1 : e.x0 + 8, a + e.lw) + 6;
          if (a + e.lw <= W && free(r, s, t)){ occ[r].push([s, t]); put(e, r, true); done = true; }
          else if (!e.isSpan && a + e.lw > W && e.x0 - e.lw > 0 && free(r, e.x0 - e.lw - 6, e.x0 + 8)){ occ[r].push([e.x0 - e.lw - 6, e.x0 + 8]); put(e, r, true, true); done = true; }
        }
      }
      for (let r = 0; r < R && !done; r++){
        const s = e.x0 - 8, t = Math.max(e.x1, e.x0 + 8) + 2;
        if (free(r, s, t)){ occ[r].push([s, t]); put(e, r, false, e.x0 + e.lw > W); done = true; }
      }
      if (!done){ e.el.hidden = true; if (e.hit) over.push(e); }
    }
    // events with no room are counted, not dropped
    const bins = [];
    over.sort((a, b) => a.x0 - b.x0).forEach(e => {
      const x = Math.min(Math.max(e.x0, 16), W - 16), b = bins[bins.length - 1];
      if (b && x - b.x < 40){ b.list.push(e); } else bins.push({x, list:[e]});
    });
    while (L.more.length < bins.length){ const m = document.createElement('button'); m.type = 'button'; m.className = 'more'; L.plot.append(m); L.more.push(m); }
    L.more.forEach((m, i) => {
      const b = bins[i]; m.hidden = !b; if (!b) return;
      for (const e of b.list) e.at = [b.x, L.plot.clientHeight - 13];
      m.textContent = '+' + b.list.length; m.style.left = b.x + 'px'; m._list = b.list;
      m.setAttribute('aria-label', `${b.list.length} more in ${l.name}. Zoom in.`);
    });
  }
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
function axis(){
  const out = [], y0 = yOf(S.u0), y1 = yOf(S.u1);
  const tryAdd = y => {
    if (y < y0 || y > y1 || y === 0) return;
    const x = px(uOf(y)), t = fmtTick(y), w = t.length * 7 + 18;
    if (out.some(o => x < o.x + o.w && o.x < x + w)) return;
    if (x + w > W + 6) return;
    out.push({x, w, y, t});
  };
  tryAdd(NOW);
  for (const m of [1, 5, 2]) for (const n of [12, 9, 6, 4, 11, 10, 8, 7, 5, 3]) tryAdd(-m * 10 ** n);
  for (const y of [1000, 1, 1500, 3000, 4000, 1800, 1900]) tryAdd(y);
  const K = W / ((S.u1 - S.u0) * Math.LN10 * 90);
  for (let n = 9; n >= 0; n--) for (const m of [5, 2, 1]){
    const s = m * 10 ** n, reach = s * K - C; if (reach <= 0) continue;
    const a = Math.max(y0, NOW - reach), b = Math.min(y1, NOW + reach);
    let i = 0; for (let y = Math.ceil(a / s) * s; y <= b && i < 200; y += s, i++) tryAdd(y);
  }
  $('#axplot').innerHTML = out.map(o => `<div class="tick${o.y === NOW ? ' now' : ''}" style="transform:translateX(${o.x.toFixed(1)}px)">${o.t}</div>`).join('');
  const off = LANE[LAYERS[0].id] ? firstPlot().offsetLeft : 0;
  $('#grid').innerHTML = out.map(o => `<line${o.y === NOW ? ' class="now"' : ''} x1="${(off + o.x).toFixed(1)}" x2="${(off + o.x).toFixed(1)}" y1="0" y2="100%"/>`).join('');
}
const firstPlot = () => (LAYERS.map(l => LANE[l.id]).find(L => !L.row.hidden) || LANE[LAYERS[0].id]).plot;
// thin lines join parallel events; the ones that belong to the selection are drawn stronger
function lines(){
  const svg = $('#threadSvg'), t = activeThread(), sel = byId[S.event];
  const at = e => e && e.at && shown(e) ? [LANE[e.layer.id].plot.offsetLeft + e.at[0], LANE[e.layer.id].plot.offsetTop + e.at[1]] : null;
  const curve = (a, b) => { const y = (a[1] + b[1]) / 2; return `M${a.map(n => n.toFixed(1)).join(' ')}C${a[0].toFixed(1)} ${y.toFixed(1)} ${b[0].toFixed(1)} ${y.toFixed(1)} ${b.map(n => n.toFixed(1)).join(' ')}`; };
  const join = (a, b) => { a = at(a); b = at(b); return a && b ? curve(a, b) : ''; };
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
  if (t) hot = chain(t);
  else if (sel){
    const to = new Set((sel.threads || []).flatMap(k => nearest(k, sel)));
    if (sel.est) to.add(byId[sel.est.basis]);
    for (const e of EV) if (e.est && e.est.basis === sel.id) to.add(e);
    for (const e of to) hot += join(sel, e);
  }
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
function setView(a, b, anim){
  let d = Math.min(Math.max(b - a, DMIN), UMAX - UMIN), m = (a + b) / 2;
  a = m - d / 2; b = m + d / 2;
  if (a < UMIN){ a = UMIN; b = a + d; } if (b > UMAX){ b = UMAX; a = b - d; }
  cancelAnimationFrame(tween);
  if (!anim || reduced.matches || S.view !== 'timeline'){ S.u0 = a; S.u1 = b; eras(); draw(); return; }
  const s0 = S.u0, s1 = S.u1, t0 = performance.now();
  const step = t => {
    const p = Math.min((t - t0) / 380, 1), k = 1 - Math.pow(1 - p, 3);
    S.u0 = s0 + (a - s0) * k; S.u1 = s1 + (b - s1) * k; draw();
    if (p < 1) tween = requestAnimationFrame(step); else eras();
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
    const r = LANE[e.layer.id].row.getBoundingClientRect(), bottom = narrow.matches ? innerHeight * .4 : innerHeight;
    if (r.top < 60 || r.bottom > bottom) window.scrollBy({top:r.top - Math.min(140, bottom / 3), behavior:reduced.matches ? 'auto' : 'smooth'});
  }));
}

/* ---------- controls ---------- */
function eras(){
  $('#eras').innerHTML = ERAS.map((e, i) => {
    const [a, b] = eraRange(i), on = Math.abs(a - S.u0) < .02 && Math.abs(b - S.u1) < .02;
    return `<button type="button" class="era" data-era="${i}" aria-pressed="${on}">${e[0]}</button>`;
  }).join('');
}
function eraRange(i){
  if (!i) return [UMIN, UMAX];
  let a = uOf(ERAS[i][1]), b = uOf(ERAS[i][2]); const d = b - a; a = Math.max(a - d * .03, UMIN); b = Math.min(b + d * .03, UMAX); return [a, b];
}
function legend(){
  $('#legend').innerHTML = Object.entries(KINDS).map(([k, v]) => {
    const on = LAYERS.some(l => l.kind === k && visible(l));
    return `<button type="button" class="kindbtn" data-kind="${k}" aria-pressed="${on}">${sw(k)}${v.name}</button>`;
  }).join('') + `<button type="button" class="kindbtn" data-flag="est" aria-pressed="${S.est}"><span class="sw dashed"></span>Estimated date</button><button type="button" class="kindbtn" data-flag="lines" aria-pressed="${S.lines}"><svg class="lsw" viewBox="0 0 20 12" aria-hidden="true"><path d="M1 1C1 8 19 4 19 11"/></svg>Lines between parallels</button>`;
  const n = LAYERS.filter(visible).length;
  $('#layersN').textContent = n === LAYERS.length ? '' : `${n} of ${LAYERS.length}`;
  $('#layersPop').innerHTML = `<div class="acts"><button type="button" class="btn" data-all="1">Show all</button><button type="button" class="btn" data-all="0">Hide all</button></div>` +
    LAYERS.map(l => `<label>${`<input type="checkbox" data-tog="${l.id}"${visible(l) ? ' checked' : ''}>`}${sw(l.kind)}${esc(l.name)}<small>${l.events.filter(e => !e.est).length + (l.sequence || []).length}</small></label>`).join('');
}
function status(){
  const el = $('#status'), n = LAYERS.filter(visible).length;
  if (!n){ el.innerHTML = 'All layers are hidden. <button type="button" data-all="1">Show all layers</button>'; return; }
  if (S.q){
    const m = EV.filter(e => shown(e) && matches(e)).length;
    el.innerHTML = (m ? `${m} ${m === 1 ? 'event matches' : 'events match'} “${esc($('#q').value.trim())}”` : `No event matches “${esc($('#q').value.trim())}”`) + ' <button type="button" data-clear="1">Clear search</button>';
  } else el.textContent = '';
}
function refresh(){ legend(); status(); draw(); if (S.view === 'list') list(); }

/* ---------- list ---------- */
function list(){
  const es = EV.filter(e => shown(e) && matches(e)).sort((a, b) => a.from - b.from);
  let html = '', g = -1;
  for (const e of es){
    let i = GROUPS.length - 1; while (i > 0 && e.from < GROUPS[i][0]) i--;
    if (i !== g){ g = i; html += `<h3>${GROUPS[i][1]}</h3>`; }
    html += `<button type="button" class="item${e.id === S.event ? ' sel' : ''}" data-ev="${e.id}"><span class="d">${esc(when(e))}</span><span class="t">${esc(e.title)}<small>${esc(e.ref)}</small></span><span class="s">${sw(e.layer.kind)}${esc(e.layer.name)}</span></button>`;
  }
  $('#listv').innerHTML = html || '<p class="none">Nothing to list. Clear the search or show more layers.</p>';
}

/* ---------- panel ---------- */
const row = (e, cur) => `<li><button type="button" data-ev="${e.id}"${cur ? ' aria-current="true"' : ''}>${sw(e.layer.kind)}<b>${esc(e.title)}</b><span>${esc(when(e))}</span><span>${esc(e.layer.name)}, ${esc(e.ref)}</span></button></li>`;
const basis = e => { const b = byId[e.est.basis]; return `<h3>How this date was estimated</h3><p class="muted">The source gives no date. ${esc(e.est.why)}</p><ul class="cmp">${row(b)}</ul>`; };
// what the other layers place closest to the same date
const around = e => {
  const es = LAYERS.filter(l => l !== e.layer && visible(l)).map(l => l.events.filter(x => shown(x) && x.u1 - x.u0 < .6).map(x => [x, x.u0 <= e.u1 && x.u1 >= e.u0 ? 0 : Math.min(Math.abs(x.u0 - e.u1), Math.abs(x.u1 - e.u0))]).sort((a, b) => a[1] - b[1])[0])
    .filter(x => x && x[1] < .12).sort((a, b) => a[1] - b[1]).slice(0, 6).map(x => x[0]).sort((a, b) => a.from - b.from);
  return es.length ? `<h3>Around the same time</h3><ul class="cmp">${es.map(x => row(x)).join('')}</ul>` : '';
};
const echoes = e => ECHO[e.id] ? `<h3>Echoed in a story without dates</h3><ul>${ECHO[e.id].map(([l, s, w]) => `<li>${esc(l.name)}, ${esc(s.ref)}: ${esc(s.title)}. <span class="muted">${esc(w)}</span></li>`).join('')}</ul>` : '';
const inThread = k => EV.filter(e => (e.threads || []).includes(k) && (S.est || !e.est)).sort((a, b) => a.from - b.from);
// one entry per other layer: the one closest in time
const nearest = (k, e) => LAYERS.filter(l => l !== e.layer).map(l => l.events.filter(x => (x.threads || []).includes(k) && (S.est || !x.est)).sort((a, b) => Math.abs(a.u0 - e.u0) - Math.abs(b.u0 - e.u0))[0]).filter(Boolean).sort((a, b) => a.from - b.from);
const bar = back => `<div class="bar">${back ? '<button type="button" data-home="1">All threads</button>' : '<span></span>'}<button type="button" class="close" data-close="1">Close</button></div>`;
function panel(open){
  const p = $('#panel'); let h;
  if (S.event){
    const e = byId[S.event], l = e.layer, i = l.events.indexOf(e), ts = (e.threads || []).map(k => THREADS.find(t => t.key === k));
    h = bar(true) + `<div class="src">${sw(l.kind)}<span>${esc(l.name)}</span></div><h2>${esc(e.title)}</h2><p class="when">${esc(when(e))}</p><p class="txt">${esc(e.text)}</p>${e.est ? basis(e) : ''}
    <dl><div><dt>Where it says so</dt><dd>${link(e.ref, e.url)}</dd></div><div><dt>Kind of source</dt><dd>${KINDS[l.kind].one}. ${KINDS[l.kind].note}</dd></div></dl>` + around(e) + echoes(e) +
    ts.map(t => { const rs = nearest(t.key, e); return rs.length ? `<h3>${esc(t.title)} in other layers</h3><ul class="cmp">${rs.map(x => row(x)).join('')}</ul>${`<p><button type="button" class="btn" data-thread="${t.key}">Follow this thread</button></p>`}` : ''; }).join('') +
    `<div class="nav"><button type="button" data-ev="${l.events[i - 1]?.id || ''}"${i ? '' : ' disabled'}>Earlier in this layer</button><button type="button" data-ev="${l.events[i + 1]?.id || ''}"${l.events[i + 1] ? '' : ' disabled'}>Later</button></div>`;
  } else if (S.layer){
    const l = LAYERS.find(x => x.id === S.layer);
    h = bar(true) + `<div class="src">${sw(l.kind)}<span>${KINDS[l.kind].one}</span></div><h2>${esc(l.name)}</h2><p class="when">${esc(l.written)}</p><p class="muted">${esc(l.by)}</p><p class="txt">${esc(l.about)}</p><p class="txt muted">${esc(l.limits)}</p>
    <p class="row"><button type="button" class="btn" data-only="${l.id}">Show only this layer</button><button type="button" class="btn" data-hide="${l.id}">Hide</button></p>
    <h3>Sources</h3><ul>${l.sources.map(s => `<li>${link(s[0], s[1])}</li>`).join('')}</ul>
    <h3>Events</h3><ul class="cmp">${l.events.map(x => row(x)).join('')}</ul>`;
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
function pick(id, from){
  const e = byId[id]; if (!e) return;
  S.event = id; S.layer = null; S.hover = null;
  if (e.est && !S.est){ S.est = true; legend(); }
  if (S.hidden.has(e.layer.id)){ S.hidden.delete(e.layer.id); legend(); }
  if (S.thread && !(e.threads || []).includes(S.thread)) setThread(null);
  panel(true); hash();
  if (S.view === 'list'){ document.querySelectorAll('.item').forEach(n => n.classList.toggle('sel', n.dataset.ev === id)); }
  else if (from === 'plot') draw(); else reveal(e);
}
function setThread(k){ S.thread = k || null; $('#threadSel').value = k || ''; }
function follow(k){
  setThread(k); S.event = S.layer = S.hover = null; S.q = ''; $('#q').value = '';
  panel(!!k); hash(); status();
  if (S.view === 'list') list(); else if (k){ fit(inThread(k).filter(e => visible(e.layer))); if (narrow.matches) $('#stage').scrollIntoView(); } else draw();
}
function home(){ setThread(null); S.event = S.layer = null; panel(!narrow.matches); hash(); refresh(); }
function hash(){ try { history.replaceState(null, '', S.event ? '#' + S.event : S.thread ? '#' + THREADS.find(t => t.key === S.thread).id : location.pathname + location.search); } catch {} }
function setMode(v){
  S.view = v; $('#board').hidden = v !== 'timeline'; $('#listv').hidden = v !== 'list'; $('#eras').hidden = v !== 'timeline';
  document.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === v));
  if (v === 'list') list(); else draw();
}

/* ---------- lower sections ---------- */
const compare = s => s.compare ? `<div class="like"><span>Compare with</span>${s.compare.map(c => `<p><button type="button" data-ev="${c.id}">${esc(byId[c.id].title)}</button>${esc(byId[c.id].when)}. ${esc(c.why)}</p>`).join('')}</div>` : '';
function lower(){
  $('#seqs').innerHTML = LAYERS.filter(l => l.sequence).map(l => `<div class="seq"><h3>${sw(l.kind)}${esc(l.name)}</h3><p>${esc(l.sequenceNote)}</p><ol class="steps">${l.sequence.map(s => `<li><b>${esc(s.title)}</b><p>${esc(s.text)}</p><p class="ref">${link(s.ref, s.url)}</p>${s.est ? `<p class="estd"><button type="button" data-ev="${s.id}">Estimated: ${esc(s.est.when.replace(/^About/, 'about'))}</button></p>` : ''}${compare(s)}</li>`).join('')}</ol></div>`).join('');
  $('#srcs').innerHTML = LAYERS.map(l => `<article><h3>${sw(l.kind)}${esc(l.name)}</h3><p>${esc(l.about)}</p><p class="muted">${esc(l.limits)}</p><ul>${l.sources.map(s => `<li>${link(s[0], s[1])}</li>`).join('')}</ul></article>`).join('');
  $('#undated').hidden = $('#sources').hidden = false;
}

/* ---------- input ---------- */
let suppress = false;
document.addEventListener('click', ev => {
  const b = ev.target.closest('button'); const pop = $('#layersPop');
  if (!ev.target.closest('.pop') && !pop.hidden){ pop.hidden = true; $('#layersBtn').setAttribute('aria-expanded', 'false'); }
  if (!b) return;
  if (suppress && b.closest('.lanes')) return;
  const d = b.dataset;
  if (b.classList.contains('more')){
    const l = b._list, a = Math.min(...l.map(e => e.u0)), z = Math.max(...l.map(e => e.u0));
    if (S.u1 - S.u0 <= DMIN * 1.5) pick(l[0].id); else { const w = Math.max((z - a) * 1.6, Math.min((S.u1 - S.u0) / 4, .5), DMIN), m = (a + z) / 2; setView(m - w / 2, m + w / 2, true); }
  }
  else if (d.ev) pick(d.ev, b.closest('.lplot') ? 'plot' : '');
  else if (d.layer){ S.layer = d.layer; S.event = null; panel(true); draw(); }
  else if (d.thread) follow(d.thread);
  else if (d.home) home();
  else if (d.close){ $('#panel').classList.remove('open'); S.event = null; draw(); }
  else if (d.era !== undefined) setView(...eraRange(+d.era), true);
  else if (d.view) setMode(d.view);
  else if (d.kind){ const ls = LAYERS.filter(l => l.kind === d.kind), on = ls.some(visible); ls.forEach(l => on ? S.hidden.add(l.id) : S.hidden.delete(l.id)); refresh(); }
  else if (d.flag){ S[d.flag] = !S[d.flag]; refresh(); }
  else if (d.all !== undefined){ S.hidden = d.all === '1' ? new Set() : new Set(LAYERS.map(l => l.id)); refresh(); }
  else if (d.only){ S.hidden = new Set(LAYERS.filter(l => l.id !== d.only).map(l => l.id)); refresh(); fit(LAYERS.find(l => l.id === d.only).events); }
  else if (d.hide){ S.hidden.add(d.hide); home(); }
  else if (d.clear){ $('#q').value = ''; S.q = ''; refresh(); $('#q').focus(); }
  else if (b.id === 'zin') zoomAt(.5, .5, true);
  else if (b.id === 'zout') zoomAt(2, .5, true);
  else if (b.id === 'layersBtn'){ pop.hidden = !pop.hidden; b.setAttribute('aria-expanded', String(!pop.hidden)); }
});
document.addEventListener('change', ev => {
  const t = ev.target;
  if (t.dataset.tog){ t.checked ? S.hidden.delete(t.dataset.tog) : S.hidden.add(t.dataset.tog); const id = t.dataset.tog; refresh(); document.querySelector(`[data-tog="${id}"]`)?.focus(); }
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
    else if (S.event || S.layer || S.thread) home();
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
    const pts = new Map(); let start = null;
    el.addEventListener('wheel', ev => {
      if (ev.ctrlKey || ev.metaKey){ ev.preventDefault(); zoomAt(Math.exp(Math.max(-60, Math.min(60, ev.deltaY)) * .008), at(ev.clientX)); }
      else if (Math.abs(ev.deltaX) > Math.abs(ev.deltaY)){ ev.preventDefault(); const d = ev.deltaX / W * (S.u1 - S.u0); setView(S.u0 + d, S.u1 + d); }
    }, {passive:false});
    el.addEventListener('pointerdown', ev => {
      if (ev.button || ev.target.closest('.lname')) return;
      pts.set(ev.pointerId, ev.clientX); suppress = false; grab();
    });
    const grab = () => { const xs = [...pts.values()]; start = {xs, u0:S.u0, u1:S.u1, moved:start?.moved && pts.size > 1}; };
    el.addEventListener('pointermove', ev => {
      if (!pts.has(ev.pointerId)) return;
      pts.set(ev.pointerId, ev.clientX); const xs = [...pts.values()], D = start.u1 - start.u0;
      if (xs.length === 1){
        const dx = xs[0] - start.xs[0]; if (!suppress && Math.abs(dx) < 5) return;
        if (!suppress){ suppress = true; el.classList.add('drag'); try { el.setPointerCapture(ev.pointerId); } catch {} }
        const d = -dx / W * D; setView(start.u0 + d, start.u1 + d);
      } else {
        suppress = true;
        const s0 = Math.abs(start.xs[0] - start.xs[1]) || 1, s = Math.abs(xs[0] - xs[1]) || 1, nd = D * s0 / s;
        const c0 = start.u0 + D * at((start.xs[0] + start.xs[1]) / 2), x = at((xs[0] + xs[1]) / 2);
        setView(c0 - nd * x, c0 + nd * (1 - x));
      }
    });
    const up = ev => { if (!pts.delete(ev.pointerId)) return; el.classList.remove('drag'); if (pts.size) grab(); else { eras(); setTimeout(() => { suppress = false; }, 0); } };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  }
  new ResizeObserver(draw).observe($('#axplot'));
  document.fonts?.ready.then(() => { measure(); draw(); });
  narrow.addEventListener('change', () => { panel(false); draw(); });
  addEventListener('hashchange', fromHash);
}
function fromHash(){
  const h = decodeURIComponent(location.hash.slice(1)); if (!h) return;
  const t = THREADS.find(x => x.id === h);
  if (byId[h]) pick(h); else if (t) follow(t.key);
}

/* ---------- start ---------- */
const get = async p => { const r = await fetch(p); if (!r.ok) throw new Error(p + ': ' + r.status); return r.json(); };
(async () => {
  try {
    const ix = await get('data/index.json');
    THREADS = ix.threads;
    LAYERS = await Promise.all(ix.layers.map(id => get(`data/${id}.json`)));
  } catch (err){
    $('#stage').innerHTML = `<p class="fail">The data files could not be loaded (${esc(err.message)}). Reload the page. If you opened index.html straight from a folder, start a local web server first, as the README describes.</p>`;
    return;
  }
  for (const l of LAYERS){
    for (const s of l.sequence || []) if (s.est) l.events.push({...s, ...s.est, est:s.est, weight:1});
    for (const e of l.events){
      e.layer = l; e.weight ??= 2; e.u0 = uOf(e.from); e.u1 = uOf(e.to ?? e.from);
      e.hay = [e.title, e.when, e.text, e.ref, l.name].join(' ').toLowerCase(); byId[e.id] = e; EV.push(e);
    }
    l.events.sort((a, b) => a.from - b.from);
  }
  for (const l of LAYERS) for (const s of l.sequence || []) for (const c of s.compare || []) (ECHO[c.id] ??= []).push([l, s, c.why]);
  const steps = LAYERS.reduce((n, l) => n + (l.sequence || []).length, 0);
  $('#counts').textContent = `${EV.filter(e => !e.est).length + steps} entries from ${LAYERS.length} accounts`;
  $('#threadSel').insertAdjacentHTML('beforeend', THREADS.map(t => `<option value="${t.key}">${esc(t.title)}</option>`).join(''));
  S.u0 = UMIN; S.u1 = UMAX;
  measure(); buildLanes(); eras(); legend(); panel(false); lower(); bind(); draw(); fromHash();
})();
