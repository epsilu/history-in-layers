// Checks the data files. Run: node check.mjs
import {readFileSync, readdirSync} from 'node:fs';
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
const long = new Map();
for (const f of index.texts){
  for (const m of readFileSync(new URL(`text/${f}.txt`, import.meta.url), 'utf8').matchAll(/^# (\S+)\n([^#]*)/gm)){
    if (!ids.has(m[1])) bad(`text/${f}.txt`, `unknown entry "${m[1]}"`);
    if (long.has(m[1])) bad(`text/${f}.txt`, `"${m[1]}" is there twice`);
    long.set(m[1], m[2].trim().split(/\s+/).length);
  }
}
for (const id of ids) if (!(long.get(id) >= 30)) bad(id, 'needs a longer description of at least 30 words in text/');
for (const k of keys) if (!used.has(k)) bad('index.json', `thread "${k}" has no events`);
if (errors.length){ console.error(errors.join('\n')); process.exit(1); }
console.log(`${index.layers.length} layers, ${events} dated events, ${steps} undated steps, ${keys.size} threads, ${Object.keys(pics).length} pictures on ${pictured.size} entries. No problems found.`);
