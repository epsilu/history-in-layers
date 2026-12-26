# History in layers

An interactive timeline that sets sixteen accounts of the human past side by side on one scale, from 950 billion years ago to AD 7549. Every entry names its source, with a page, session, line or file number where there is one.

An entry records what a source says. It is not a statement that the event happened. Each layer is marked as one of four kinds:

| Kind | Layers |
|---|---|
| Evidence and science | Archaeology and science, Precession of the equinoxes |
| Ancient text or tradition | Sumerian and Akkadian texts, Other ancient texts, Plato, Hopi tradition |
| Modern claim | Theosophy, Edgar Cayce, Emerald Tablets of Thoth, Zecharia Sitchin, The Ra Material, UFO literature, Gaia, Ashayana Deane, Vladimir Pyatibrat |
| Unconfirmed claim | The Atman Files |

All summaries are written in our own words. No text or images are copied from the books, films or readings.

## Languages

The page is in English, Russian and Spanish, 541 entries in each. The drop-down under Sources changes the language. The page remembers the choice, and a link can carry it: `?lang=ru`, `?lang=es` or `?lang=en`. Without a choice the page follows the language of the browser.

English is the original. The translations of all entries, stories, source descriptions and picture captions are in `lang/ru` and `lang/es`. `lang.js` holds the words of the page itself and turns dates and page references into both languages by rule. Titles of books, papers and films stay in the original language, and most linked pages are in English.

## Pictures and links

155 pictures illustrate 387 of the 541 entries. They show a real place, object, map or artwork that the entry names or that is close to it. They are not evidence that the event happened. All come from Wikimedia Commons, are in the public domain or under a free licence, and carry their author, licence and a link to the file page. Entries about treaties, energies or beings that nobody can photograph have no picture.

Every entry opens with one to three sentences and continues with a longer description. These are in `text/`.

Every entry has a link, or the book and the page or entry where it stands.

## Expand a row

A number such as +5 counts events that did not fit in a row. Select it and the row grows until each of them has its own line. "Show fewer" closes it. When you select an event, the events its lines lead to are always shown one by one.

## Open one source

Select a source name on the timeline to open it alone. All its events then show with their dates, on a scale stretched where that source has many events. "All sources" brings the others back. A source has its own link, for example `#source-atman` or `#source-deane`; the ids are the file names in `data/`.

## Run it

There is no build step. The page loads its data with `fetch`, so it needs a web server:

```
python3 -m http.server 8000
```

Then open http://localhost:8000.

To put it online with GitHub Pages, go to Settings, Pages, choose "Deploy from a branch", then the `main` branch and the root folder.

## Files

```
index.html        page structure
style.css         layout, light and dark colours
app.js            drawing, zoom, search, threads, details
lang.js           words of the page in three languages, rules for dates and references
data/index.json   order of the layers, the threads that link them, the text and language files
data/<layer>.json one file per source
data/images.json  pictures: file on Wikimedia Commons, caption, author, licence, entries
data/links.json   pages to read on, for entries whose own source is a printed book
text/*.txt        longer descriptions: a line "# id", then the text
lang/ru, lang/es  translations: a line "# id", then the lines described below
lang/source.json  remembers which English text each translation was made from
check.mjs         checks the data files and the translations: node check.mjs
```

## Add an event

Add an object to `events` in the layer's file:

```json
{
  "id": "cayce-10",
  "title": "Short name of the event",
  "when": "About 10,500 BC",
  "from": -10500,
  "to": -10000,
  "ref": "Reading 378-16",
  "url": "https://example.org/source",
  "text": "One to three sentences in your own words.",
  "threads": ["pyramid"],
  "weight": 1
}
```

Then add a longer description in one of the files in `text/`: a line with `# cayce-10` and the text below it, without the # sign inside the text.

Then translate it. **A new or changed entry is not complete until it is in Russian and in Spanish.** Add a part with the same id to a file in `lang/ru` and to one in `lang/es`:

```
# cayce-10
Title
The text of one to three sentences, on one line
The longer description, on one line
~ why the date was estimated (only if the entry has "est")
= why it is compared (one line for each item in "compare", in the same order)
```

Source descriptions, threads and picture captions are in `site.txt`, under `# layer.<id>`, `# thread.<key>` and `# pics`.

Then run `node check.mjs --stamp`. It refuses an entry that has no translation, that has other numbers than the English text, or whose English text changed while a translation did not. If a date or a reference uses new words, it says which list in `lang.js` needs them. `node check.mjs` alone finds the same problems without storing anything.

- `from` and `to` are calendar years. Negative means BC. For "years ago", subtract from 2000. Leave out `to` for a single date.
- `when` is the date as the source gives it.
- `threads` uses the `key` values in `data/index.json`.
- `url` is the page of the source. If there is none, give the page or entry in `ref`, or add a page to read on in `data/links.json`.
- If an entry rests on several films, list them in `films` as `["title", "link"]` pairs. The Atman layer uses this to cover all 56 uploads.
- To add a picture, add the event's `id` to an entry in `data/images.json`, or add a new entry with a freely licensed file. If a folder `img/` holds `<key>.jpg`, copies of the site outside GitHub Pages use that file first.
- `weight` decides which labels show first: 1 is major, 2 is normal and can be left out, 3 is minor.

If a source gives an order but no dates, put its steps in `sequence` instead of `events`. They appear under "Stories without dates", where each source opens and folds on its own. A step can have a `compare` list with the `id` of a dated event it echoes and a short `why`. If a matching event has a date, add `est` with `from`, `to`, `when`, `basis` (the id of that event) and `why`: the step then also appears on the timeline, marked as an estimate.

## Add a layer

Copy an existing file in `data/`, change its `id`, set `kind` to `evidence`, `tradition`, `claim` or `unconfirmed`, add the id to `layers` in `data/index.json`, and add its description to `lang/ru/site.txt` and `lang/es/site.txt`. Run `node check.mjs --stamp` before you commit.

## Known limits

- Near Eastern dates follow the Middle Chronology.
- Page numbers for *Voyagers II* refer to the second edition (2002). The whole book was searched for dates. *Voyagers I* was searched through the automatic transcript of an audiobook, so its entries give a chapter and a time in place of a page. *Masters Templar Stewardship* is a scan, read with text recognition and checked by eye where a date was used; its page numbers are the printed ones. All PDF files and pictures in the collection used for Deane were searched for dates. Exercises, symbols and prayers carry none and are not listed.
- Claims that blame hidden bloodlines or groups for wars, attacks, epidemics and named disasters are left out.
- The Gaia layer rests on public show pages, episode summaries and articles. The episodes were not watched.
- Cayce's three dates for Atlantis follow Joscelyn Godwin's summary of the readings.
- The date when the Emerald Tablets first appeared is disputed.
- Hopi clans tell the story of the four worlds in different ways. This layer follows Frank Waters' 1963 book.
