// Checks the data files and their translations. Run: node check.mjs
// After translating new or changed texts, run: node check.mjs --stamp
import {readFileSync, readdirSync, writeFileSync, existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import './lang.js';
const read = f => JSON.parse(readFileSync(new URL(`data/${f}`, import.meta.url)));
const errors = [], bad = (where, what) => errors.push(`${where}: ${what}`);
const index = read('index.json'), keys = new Set(index.threads.map(t => t.key)), ids = new Set(), scale = new Set(), used = new Set();
const kinds = ['evidence', 'tradition', 'claim', 'unconfirmed'];
const files = readdirSync(new URL('data/', import.meta.url)).filter(f => !['index.json', 'images.json', 'links.json'].includes(f)).map(f => f.replace('.json', ''));
for (const f of files) if (!index.layers.includes(f)) bad(f, 'not listed in data/index.json');
let events = 0, steps = 0; const compare = [], links = read('links.json'), pics = read('images.json'), pictured = new Set();
for (const id of index.layers){
  const l = read(`${id}.json`);
  if (l.id !== id) bad(id, 'id does not match the file name');
  if (!kinds.includes(l.kind)) bad(id, `unknown kind "${l.kind}"`);
  for (const k of ['name', 'written', 'by', 'about', 'limits']) if (!l[k]) bad(id, `missing ${k}`);
  if (!l.sources?.length) bad(id, 'no sources');
  for (const e of [...l.events, ...(l.sequence || [])]){
    if (ids.has(e.id)) bad(e.id, 'id used twice'); ids.add(e.id); if (e.from !== undefined || e.est) scale.add(e.id);
    for (const k of ['title', 'ref', 'text']) if (!e[k]) bad(e.id, `missing ${k}`);
    if (!e.url && !links.read[e.id] && !links.books.some(b => e.ref.includes(b[0])) && !/\bp{1,2}\. ?\d|\bpage |entry “/.test(e.ref)) bad(e.id, 'needs a link, or a book with its page');
    if (e.url && !/^https:\/\//.test(e.url)) bad(e.id, 'url must start with https://');
    for (const f of e.films || []) if (f.length !== 2 || !/^https:\/\//.test(f[1])) bad(e.id, 'each film needs a title and an https link');
    for (const c of e.compare || []) compare.push([e.id, c]);
    if (e.est){ compare.push([e.id, {id:e.est.basis, why:e.est.why}]); if (typeof e.est.from !== 'number' || !e.est.when) bad(e.id, 'est needs from and when'); }
    for (const t of e.threads || []) keys.has(t) ? used.add(t) : bad(e.id, `unknown thread "${t}"`);
  }
  for (const e of l.events){
    events++;
    if (!e.when) bad(e.id, 'missing when');
    if (typeof e.from !== 'number') bad(e.id, 'from must be a year');
    if (e.to !== undefined && e.to < e.from) bad(e.id, 'to is earlier than from');
  }
  steps += (l.sequence || []).length;
}
for (const [id, c] of compare) if (!scale.has(c.id) || !c.why) bad(id, `compare "${c.id}" needs the id of an entry on the scale and a why`);
for (const [id, l] of Object.entries(links.read)) if (!ids.has(id) || !/^https:\/\//.test(l[1])) bad('links.json', `"${id}" needs a known event id and an https link`);
for (const [key, p] of Object.entries(pics)){
  if (p.length !== 5 || p.some(x => !x?.length)) bad('images.json', `"${key}" needs a file, caption, author, licence and events`);
  for (const id of p[4]) !ids.has(id) ? bad('images.json', `"${key}" names unknown event "${id}"`) : pictured.has(id) ? bad('images.json', `"${id}" has two pictures`) : pictured.add(id);
}
const long = new Map(), full = new Map();
for (const f of index.texts){
  for (const m of readFileSync(new URL(`text/${f}.txt`, import.meta.url), 'utf8').matchAll(/^# (\S+)\n([^#]*)/gm)){
    if (!ids.has(m[1])) bad(`text/${f}.txt`, `unknown entry "${m[1]}"`);
    if (long.has(m[1])) bad(`text/${f}.txt`, `"${m[1]}" is there twice`);
    long.set(m[1], m[2].trim().split(/\s+/).length); full.set(m[1], m[2].trim());
  }
}
for (const id of ids) if (!(long.get(id) >= 30)) bad(id, 'needs a longer description of at least 30 words in text/');
for (const k of keys) if (!used.has(k)) bad('index.json', `thread "${k}" has no events`);

/* ---------- translations ---------- */
// Every text, with its lines in English. A translation has the same lines in the same order; the first letter of a line may be a sign (~ = +).
const {LANGS, UI, ref, leftDate, parse} = globalThis.L10N, NAME = {en:'English', ru:'Russian', es:'Spanish'}, langs = Object.keys(LANGS).filter(l => l !== 'en'), units = new Map(), dates = new Map(), refs = new Map();
for (const id of index.layers){
  const l = read(`${id}.json`);
  units.set('layer.' + id, [l.name, l.written, l.by, l.about, l.limits, ...l.sources.map(s => '+ ' + s[0]), ...(l.sequenceNote ? [l.sequenceNote] : [])]);
  for (const e of [...l.events, ...(l.sequence || [])]){
    units.set(e.id, [e.title, e.text, full.get(e.id) || '', ...(e.est ? ['~ ' + e.est.why] : []), ...(e.compare || []).map(c => '= ' + c.why)]);
    for (const w of [e.when, e.est?.when]) if (w) dates.set(w, e.id);
    refs.set(e.ref, e.id);
  }
}
for (const t of index.threads) units.set('thread.' + t.key, [t.title, t.subtitle, t.note]);
for (const [key, p] of Object.entries(pics)) units.set('pic.' + key, [p[1]]);
const sign = s => /^[~=+] /.test(s) ? s[0] : '', year = s => (s.replace(/(\d),(?=\d{3}(?!\d))/g, '$1').replace(/(\d)[ \u00a0](?=\d{3}(?!\d))/g, '$1').match(/\d{3,}/g) || []).sort().join(' ');
const hash = lines => createHash('sha256').update(lines.join('\n')).digest('hex').slice(0, 8), told = {};
for (const l of langs){
  const got = told[l] = new Map(), name = NAME[l] || l;
  for (const f of index.lang){
    const file = new URL(`lang/${l}/${f}.txt`, import.meta.url); if (!existsSync(file)){ bad(`lang/${l}/${f}.txt`, 'is missing'); continue; }
    for (const [id, lines] of parse(readFileSync(file, 'utf8'))){
      if (id === 'pics'){ for (const x of lines){ const i = x.indexOf(' | '); got.set('pic.' + x.slice(0, i), [x.slice(i + 3)]); } continue; }
      if (got.has(id)) bad(`lang/${l}/${f}.txt`, `"${id}" is there twice`); got.set(id, lines);
    }
  }
  for (const f of readdirSync(new URL(`lang/${l}/`, import.meta.url))) if (!index.lang.includes(f.replace('.txt', ''))) bad(`lang/${l}/${f}`, 'not listed under "lang" in data/index.json');
  for (const [id, en] of units){
    const t = got.get(id);
    if (!t) bad(id, `has no ${name} translation`);
    else if (t.length !== en.length || t.some((x, i) => sign(x) !== sign(en[i]))) bad(id, `the ${name} translation needs ${en.length} lines in the same order as the English text`);
    else t.forEach((x, i) => { if (year(x) !== year(en[i])) bad(id, `numbers differ in ${name}, line ${i + 1}: ${year(en[i]) || 'none'} / ${year(x) || 'none'}`); });
  }
  for (const id of got.keys()) if (!units.has(id)) bad(`lang/${l}`, `unknown entry "${id}"`);
  for (const [w, id] of dates){ const left = leftDate(w, l); if (left.length) bad(id, `the date "${w}" is not translated into ${name} (${left.join(', ')}): add it to PHRASE in lang.js`); }
  for (const [r, id] of refs){ const left = []; ref(r, l, left); if (left.length) bad(id, `the reference "${r}" is not translated into ${name} (${left.join(', ')}): add the title to KEEP or the words to REF in lang.js`); }
  for (const k in UI.en) if (!(k in UI[l])) bad('lang.js', `"${k}" has no ${name} text`);
}
// lang/source.json remembers which English text each translation was made from
const store = new URL('lang/source.json', import.meta.url), old = existsSync(store) ? Object.fromEntries(Object.entries(JSON.parse(readFileSync(store, 'utf8'))).map(([k, v]) => [k, v.split(' ')])) : {}, now = {};
for (const [id, en] of units) now[id] = [hash(en), ...langs.map(l => hash(told[l].get(id) || []))];
if (process.argv.includes('--stamp')){
  for (const id in now) if (old[id] && old[id][0] !== now[id][0]) langs.forEach((l, i) => { if (old[id][i + 1] === now[id][i + 1]) bad(id, `the English text changed, but the ${NAME[l]} translation did not`); });
  if (!errors.length) writeFileSync(store, '{\n' + Object.entries(now).map(([k, v]) => `"${k}":"${v.join(' ')}"`).join(',\n') + '\n}\n');
} else for (const id in now){
  if (!old[id]) bad(id, 'is new: translate it, then run node check.mjs --stamp');
  else if (old[id][0] !== now[id][0]) bad(id, 'the English text changed after it was translated: update lang/ru and lang/es, then run node check.mjs --stamp');
}

if (errors.length){ console.error(errors.join('\n')); process.exit(1); }
console.log(`${index.layers.length} layers, ${events} dated events, ${steps} undated steps, ${keys.size} threads, ${Object.keys(pics).length} pictures on ${pictured.size} entries, all in ${Object.keys(LANGS).map(l => NAME[l]).join(', ')}. No problems found.`);
