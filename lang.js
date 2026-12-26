'use strict';
/* Languages of the page: the words of the page itself, and the rules that turn dates and page references into Russian and Spanish.
   The texts of the entries are in lang/ru and lang/es. The page and check.mjs both load this file. */
(() => {
const LANGS = {en:'English', ru:'Русский', es:'Español'};

/* ---------- words of the page ---------- */
const few = (n, a, b, c) => { const d = n % 10, h = n % 100; return d === 1 && h !== 11 ? a : d > 1 && d < 5 && (h < 12 || h > 14) ? b : c; };
const UI = {
en:{
  title:'History in layers', lede:' of the human past on one scale. Each entry shows what a source says and where it says it. It is not proof that the event happened.',
  counts:(n, m) => `${n} entries from ${m} accounts`, language:'Language', view:'View', timeline:'Timeline', list:'List', searchLabel:'Search events', search:'Search events and sources', follow:'Follow one event', sources:'Sources',
  eras:'Jump to a period', kinds:'Kinds of source', zoomOut:'Zoom out', zoomIn:'Zoom in', axis:'Time axis. Arrow keys move, plus and minus zoom.', listLabel:'List of events', details:'Details',
  undated:'Stories without dates', undatedIntro:'Some accounts give an order of events but no years. Select a source to open or fold its story. Where another source has a matching event, the step also sits on the timeline at an estimated date, drawn with a dashed outline.',
  expandAll:'Expand all', foldAll:'Fold all', limits:'Sources and limits',
  hintAll:'Select a source name to open it alone. Drag to move. Pinch, or hold Ctrl or ⌘ and scroll, to zoom. The scale is compressed: each step to the left covers far more time than the one before it. Thin lines join parallel events. Select an event to see its own. A number such as +5 counts events that did not fit: select it to expand the row.',
  hintOne:'Drag to move. Pinch, or hold Ctrl or ⌘ and scroll, to zoom. The scale is stretched where this source has many events, so equal distances are not equal spans of time. Select an event for its text, its page and its parallels in other sources.',
  kind:{evidence:['Evidence and science', 'Evidence', 'Rests on finds and measurements that others can check.'], tradition:['Ancient text or tradition', 'Ancient text or tradition', 'Shows what people told or wrote. The story itself need not have happened.'], claim:['Modern claim', 'Modern claim', 'Rests on the word of its author or channel. No independent evidence supports it.'], unconfirmed:['Unconfirmed claim', 'Unconfirmed claim', 'Its maker says the films come from recovered files. This claim has not been confirmed.']},
  era:['Everything', 'Before humans', 'First humans', 'Ice Age and Atlantis', 'Sumer and Egypt', 'After AD 1', 'Since 1850', 'Forecasts'],
  group:['Before 1 million years ago', '1 million to 50,000 years ago', '50,000 to 10,000 BC', '10,000 to 3000 BC', '3000 BC to AD 1', 'AD 1 to 1800', '1800 to today', 'Still to come'],
  today:'Today', estDate:'Estimated date', lines:'Lines between parallels', estShort:w => 'Est. ' + w, estLong:w => 'Estimated: ' + w,
  open:s => `Open ${s} alone`, fewer:'Show fewer', all:'All sources', showAllSources:'Show all sources', moreTitle:'Expand this row to show all of them', moreIn:(n, s) => `${n} more in ${s}. Expand the row.`,
  of:(n, m) => `${n} of ${m}`, showAll:'Show all', hideAll:'Hide all', only:'Only this', hidden:'All sources are hidden.', clear:'Clear search',
  found:(n, q, s) => (n ? `${n} ${n === 1 ? 'event matches' : 'events match'} “${q}”` : `No event matches “${q}”`) + (s ? ` in ${s}.` : ''), alone:(s, n) => `${s} alone, ${n} event${n === 1 ? '' : 's'}.`, about:'About this source',
  nothing:'Nothing to list. Clear the search or show more sources.', where:'Where it says so', films:'Films', readMore:'Read more', noLink:'There is no link for this text. Look it up in the source at the page or entry given.', watch:'Watch the film on YouTube', play:'Play the film here', kindOf:'Kind of source',
  orient:'Shown for orientation, not as evidence.', how:'How this date was estimated', noDate:'The source gives no date.', around:'Around the same time', echoed:'Echoed in a story without dates', other:s => `${s}: other entries`, inOther:s => `${s} in other layers`, followThis:'Follow this thread',
  earlier:'Earlier in this layer', later:'Later', threads:'All threads', close:'Close', events:'Events', told:'Told without a date', followIntro:'The same event returns in layer after layer with a new date and a new cause.', steps:n => `${n} steps`, more:'More', compare:'Compare with', film:'Film',
  fail:s => `The data files could not be loaded (${s}). Reload the page. If you opened index.html straight from a folder, start a local web server first, as the README describes.`, noLang:s => `${s} could not be loaded. Try again.`
},
ru:{
  title:'История в слоях', lede:' о прошлом человечества на одной шкале. Каждая запись показывает, что говорит источник и где он это говорит. Это не доказательство, что событие было.',
  counts:(n, m) => `${n} ${few(n, 'запись', 'записи', 'записей')} из ${m} ${few(m, 'источника', 'источников', 'источников')}`, language:'Язык', view:'Вид', timeline:'Шкала', list:'Список', searchLabel:'Поиск событий', search:'Поиск событий', follow:'Проследить событие', sources:'Источники',
  eras:'Перейти к периоду', kinds:'Виды источников', zoomOut:'Отдалить', zoomIn:'Приблизить', axis:'Ось времени. Стрелки сдвигают, плюс и минус меняют масштаб.', listLabel:'Список событий', details:'Подробности',
  undated:'Истории без дат', undatedIntro:'Некоторые источники дают порядок событий, но не годы. Выберите источник, чтобы раскрыть или свернуть его историю. Где у другого источника есть похожее событие, шаг стоит и на шкале, на оценочной дате, с пунктирным контуром.',
  expandAll:'Раскрыть все', foldAll:'Свернуть все', limits:'Источники и оговорки',
  hintAll:'Выберите название источника, чтобы открыть его отдельно. Тяните, чтобы двигаться. Чтобы менять масштаб, сводите и разводите пальцы или прокручивайте, удерживая Ctrl или ⌘. Шкала сжата: каждый шаг влево охватывает намного больше времени, чем предыдущий. Тонкие линии соединяют параллельные события. Выберите событие, чтобы увидеть его линии. Число вроде +5 показывает, сколько событий не поместилось: выберите его, чтобы раскрыть строку.',
  hintOne:'Тяните, чтобы двигаться. Чтобы менять масштаб, сводите и разводите пальцы или прокручивайте, удерживая Ctrl или ⌘. Шкала растянута там, где у этого источника много событий, поэтому равные расстояния не значат равного времени. Выберите событие, чтобы увидеть его текст, страницу и параллели в других источниках.',
  kind:{evidence:['Свидетельства и наука', 'Свидетельства', 'Опирается на находки и измерения, которые могут проверить другие.'], tradition:['Древний текст или предание', 'Древний текст или предание', 'Показывает, что люди рассказывали или писали. Сама история не обязательно происходила.'], claim:['Современное утверждение', 'Современное утверждение', 'Держится на слове автора или контактёра. Независимых доказательств нет.'], unconfirmed:['Неподтверждённое утверждение', 'Неподтверждённое утверждение', 'Автор говорит, что фильмы сделаны из восстановленных файлов. Это утверждение не подтверждено.']},
  era:['Всё время', 'До людей', 'Первые люди', 'Ледниковье и Атлантида', 'Шумер и Египет', 'Наша эра', 'С 1850 года', 'Прогнозы'],
  group:['Раньше 1 млн лет назад', 'От 1 млн до 50 000 лет назад', '50 000–10 000 до н. э.', '10 000–3000 до н. э.', 'От 3000 до н. э. до начала н. э.', 'От начала н. э. до 1800', 'С 1800 до сегодня', 'Ещё впереди'],
  today:'Сегодня', estDate:'Оценочная дата', lines:'Линии между параллелями', estShort:w => 'Оценка: ' + w, estLong:w => 'Оценка: ' + w,
  open:s => `Открыть отдельно: ${s}`, fewer:'Свернуть строку', all:'Все источники', showAllSources:'Показать все источники', moreTitle:'Раскрыть строку и показать все события', moreIn:(n, s) => `${s}: ещё ${n}. Раскрыть строку.`,
  of:(n, m) => `${n} из ${m}`, showAll:'Показать все', hideAll:'Скрыть все', only:'Только этот', hidden:'Все источники скрыты.', clear:'Очистить поиск',
  found:(n, q, s) => (n ? `По запросу «${q}» ${few(n, 'найдено', 'найдены', 'найдено')} ${n} ${few(n, 'событие', 'события', 'событий')}` : `По запросу «${q}» ничего не найдено`) + (s ? `. Источник: ${s}.` : '.'), alone:(s, n) => `Открыт один источник: ${s}, ${n} ${few(n, 'событие', 'события', 'событий')}.`, about:'Об этом источнике',
  nothing:'Список пуст. Очистите поиск или покажите больше источников.', where:'Где это сказано', films:'Фильмы', readMore:'Подробнее', noLink:'Ссылки на этот текст нет. Ищите в источнике на указанной странице или в указанной статье.', watch:'Смотреть фильм на YouTube', play:'Показать фильм здесь', kindOf:'Вид источника',
  orient:'Показано для наглядности, не как доказательство.', how:'Как оценена дата', noDate:'Источник не даёт даты.', around:'Около того же времени', echoed:'Отголоски в истории без дат', other:s => `${s}: другие записи`, inOther:s => `${s}: в других слоях`, followThis:'Проследить эту линию',
  earlier:'Раньше в этом слое', later:'Позже', threads:'Все линии', close:'Закрыть', events:'События', told:'Рассказано без даты', followIntro:'Одно и то же событие возвращается из слоя в слой с новой датой и новой причиной.', steps:n => `${n} ${few(n, 'шаг', 'шага', 'шагов')}`, more:'Подробнее', compare:'Сравните', film:'Фильм',
  fail:s => `Не удалось загрузить файлы данных (${s}). Обновите страницу. Если вы открыли index.html прямо из папки, сначала запустите локальный веб-сервер, как описано в README.`, noLang:s => `Не удалось загрузить язык: ${s}. Попробуйте ещё раз.`
},
es:{
  title:'La historia en capas', lede:' del pasado humano en una sola escala. Cada entrada muestra lo que dice una fuente y dónde lo dice. No es prueba de que el suceso ocurriera.',
  counts:(n, m) => `${n} entradas de ${m} fuentes`, language:'Idioma', view:'Vista', timeline:'Línea', list:'Lista', searchLabel:'Buscar sucesos', search:'Buscar sucesos', follow:'Seguir un suceso', sources:'Fuentes',
  eras:'Ir a un período', kinds:'Tipos de fuente', zoomOut:'Alejar', zoomIn:'Acercar', axis:'Eje del tiempo. Las flechas mueven; más y menos cambian la escala.', listLabel:'Lista de sucesos', details:'Detalles',
  undated:'Historias sin fechas', undatedIntro:'Algunas fuentes dan un orden de sucesos pero no años. Seleccione una fuente para abrir o plegar su historia. Donde otra fuente tiene un suceso parecido, el paso está también en la línea del tiempo, en una fecha estimada y con contorno discontinuo.',
  expandAll:'Abrir todas', foldAll:'Plegar todas', limits:'Fuentes y límites',
  hintAll:'Seleccione el nombre de una fuente para abrirla sola. Arrastre para moverse. Para cambiar la escala, pellizque o mantenga pulsada la tecla Ctrl o ⌘ y desplácese. La escala está comprimida: cada paso a la izquierda abarca mucho más tiempo que el anterior. Las líneas finas unen sucesos paralelos. Seleccione un suceso para ver las suyas. Un número como +5 cuenta los sucesos que no cabían: selecciónelo para abrir la fila.',
  hintOne:'Arrastre para moverse. Para cambiar la escala, pellizque o mantenga pulsada la tecla Ctrl o ⌘ y desplácese. La escala se estira donde esta fuente tiene muchos sucesos, así que distancias iguales no son tiempos iguales. Seleccione un suceso para ver su texto, su página y sus paralelos en otras fuentes.',
  kind:{evidence:['Pruebas y ciencia', 'Pruebas', 'Se apoya en hallazgos y mediciones que otros pueden comprobar.'], tradition:['Texto antiguo o tradición', 'Texto antiguo o tradición', 'Muestra lo que la gente contaba o escribía. La historia misma no tuvo por qué ocurrir.'], claim:['Afirmación moderna', 'Afirmación moderna', 'Se apoya en la palabra de su autor o canal. Ninguna prueba independiente la respalda.'], unconfirmed:['Afirmación sin confirmar', 'Afirmación sin confirmar', 'Su autor dice que las películas vienen de archivos recuperados. Esta afirmación no se ha confirmado.']},
  era:['Todo', 'Antes de los humanos', 'Primeros humanos', 'Glaciación y Atlántida', 'Sumeria y Egipto', 'Después de Cristo', 'Desde 1850', 'Previsiones'],
  group:['Hace más de 1 millón de años', 'Hace 1 millón a 50 000 años', '50 000 a 10 000 a. C.', '10 000 a 3000 a. C.', '3000 a. C. a 1 d. C.', '1 a 1800 d. C.', '1800 hasta hoy', 'Aún por venir'],
  today:'Hoy', estDate:'Fecha estimada', lines:'Líneas entre paralelos', estShort:w => 'Est.: ' + w, estLong:w => 'Estimación: ' + w,
  open:s => `Abrir solo ${s}`, fewer:'Mostrar menos', all:'Todas las fuentes', showAllSources:'Mostrar todas las fuentes', moreTitle:'Abrir esta fila para verlos todos', moreIn:(n, s) => `${n} más en ${s}. Abrir la fila.`,
  of:(n, m) => `${n} de ${m}`, showAll:'Mostrar todas', hideAll:'Ocultar todas', only:'Solo esta', hidden:'Todas las fuentes están ocultas.', clear:'Borrar la búsqueda',
  found:(n, q, s) => (n ? `${n} ${n === 1 ? 'suceso coincide' : 'sucesos coinciden'} con “${q}”` : `Ningún suceso coincide con “${q}”`) + (s ? ` en ${s}.` : '.'), alone:(s, n) => `Solo ${s}, ${n} suceso${n === 1 ? '' : 's'}.`, about:'Sobre esta fuente',
  nothing:'No hay nada que mostrar. Borre la búsqueda o muestre más fuentes.', where:'Dónde lo dice', films:'Películas', readMore:'Leer más', noLink:'No hay enlace para este texto. Búsquelo en la fuente, en la página o entrada indicada.', watch:'Ver la película en YouTube', play:'Ver la película aquí', kindOf:'Tipo de fuente',
  orient:'Se muestra como orientación, no como prueba.', how:'Cómo se estimó esta fecha', noDate:'La fuente no da fecha.', around:'Por la misma época', echoed:'Ecos en una historia sin fechas', other:s => `${s}: otras entradas`, inOther:s => `${s} en otras capas`, followThis:'Seguir este hilo',
  earlier:'Antes en esta capa', later:'Después', threads:'Todos los hilos', close:'Cerrar', events:'Sucesos', told:'Contado sin fecha', followIntro:'El mismo suceso vuelve capa tras capa con una fecha nueva y una causa nueva.', steps:n => `${n} paso${n === 1 ? '' : 's'}`, more:'Más', compare:'Comparar con', film:'Película',
  fail:s => `No se pudieron cargar los archivos de datos (${s}). Vuelva a cargar la página. Si abrió index.html directamente desde una carpeta, inicie antes un servidor web local, como explica el README.`, noLang:s => `No se pudo cargar el idioma: ${s}. Inténtelo de nuevo.`
}};

/* ---------- tools ---------- */
// 10,500 becomes 10 500; 9,000 becomes 9000; 13.8 becomes 13,8
const num = s => s.replace(/\d{1,3}(?:,\d{3})+/g, m => { const d = m.replace(/,/g, ''); return d.length < 5 ? d : d.replace(/\B(?=(\d{3})+$)/g, ' '); });
const comma = s => s.replace(/(\d)\.(\d)/g, '$1,$2');
// keep numbers, units and page signs on one line
const nb = s => { for (let i = 0; i < 2; i++) s = s.replace(/(^|[^\d])(\d{1,3}) (?=\d{3}(?!\d))/g, '$1$2\u00a0'); return s.replace(/до н\. э\./g, 'до\u00a0н.\u00a0э.').replace(/([\d\u00a0]) ?н\. э\./g, '$1\u00a0н.\u00a0э.').replace(/\u00a0{2,}/g, '\u00a0').replace(/(\d) ([ad])\. C\./g, '$1\u00a0$2.\u00a0C.').replace(/(^|[ (])(с|pp?)\. (?=[\dA-Z])/g, '$1$2.\u00a0'); };
const cap = s => s.replace(/^[«“]?[a-zа-яёáéíóúñ]/, c => c.toUpperCase());
// inside a longer line a date starts with a small letter, unless it is a name or a Roman number
const lower = (s, l) => l === 'en' ? s.replace(/^About/, 'about') : /^Dryas/.test(s) ? s : s.replace(/^[A-ZА-ЯÁÉ](?=[a-zа-яёáéíóú \u00a0])/, c => c.toLowerCase());
const MONTH = 'January February March April May June July August September October November December Spring Summer Autumn Winter'.split(' ');
const RU1 = 'январь февраль март апрель май июнь июль август сентябрь октябрь ноябрь декабрь весна лето осень зима'.split(' ');
const RU2 = 'января февраля марта апреля мая июня июля августа сентября октября ноября декабря'.split(' ');
const ES1 = 'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre primavera verano otoño invierno'.split(' ');
const M = MONTH.join('|'), roman = n => ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'][+n] || n;
const run = (s, rules) => rules.reduce((t, [a, b]) => t.replace(a, b), s);
const ord = '(\\d+)(?:st|nd|rd|th)';

/* ---------- dates ---------- */
// parts of a date that no rule covers. A new wording needs a line here: English, Russian, Spanish.
const PHRASE = [
  ['a later estimate', 'более поздняя оценка', 'una estimación posterior'],
  ['9000 years before Solon', 'за 9000 лет до Солона', '9000 años antes de Solón'],
  ['Copies of about 1800 BC', 'Копии около 1800 до н. э.', 'Copias de hacia 1800 a. C.'],
  ['Copied about AD 350 to 400', 'Переписано около 350–400 н. э.', 'Copiado hacia 350 a 400 d. C.'],
  ['For about 1 million years', 'Около 1 млн лет подряд', 'Durante cerca de 1 millón de años'],
  ['Younger Dryas', 'Поздний дриас', 'Dryas Reciente'],
  ['Reign of Akhenaten', 'Правление Эхнатона', 'Reinado de Akenatón'],
  ['for almost 13 years', 'почти 13 лет', 'durante casi 13 años'],
  ['for 28 years', '28 лет', 'durante 28 años'],
  ['1600s and November 1999', 'XVII век и ноябрь 1999', 'Siglo XVII y noviembre de 1999'],
  ['Since the 1800s', 'С XIX века', 'Desde el siglo XIX'],
  ['1930s to 1940s', '1930–1940-е', 'Décadas de 1930 y 1940'],
  ['400 to 500 years from the 1990s', '400–500 лет начиная с 1990-х', '400 a 500 años desde la década de 1990'],
  ['2001 and the years after', '2001 и последующие годы', '2001 y los años siguientes'],
  ['From about 3 million years ago', 'Начало около 3 млн лет назад', 'Desde hace unos 3 millones de años'],
  ['dated from chronicles', 'дата по хроникам', 'fechado por crónicas'],
  ['the war in the Caucasus', 'Кавказская война', 'la guerra del Cáucaso'],
  ['the conquest of the islands', 'завоевание островов', 'la conquista de las islas'],
  ['3.7 million to 848 800 years ago', '3,7 млн – 848 800 лет назад', 'Hace 3,7 millones a 848 800 años']
];
const D = '\\d[\\d ]*', RU_DATE = [
  [/\bbillion years\b/g, 'млрд лет'], [/\bmillion years\b/g, 'млн лет'], [/\byears\b/g, 'лет'], [/ ago\b/g, ' назад'],
  [/\bMid-(\d+)s\b/, 'Середина $1-х'], [/\bLate (\d+)s\b/, 'Конец $1-х'], [/\bEarly (\d+)s\b/, 'Начало $1-х'], [/\b(\d{4})s\b/g, '$1-е'],
  [new RegExp(`\\bEarly ${ord} century`), (m, a) => `Начало ${roman(a)} века`], [new RegExp(`\\bLate ${ord} century`), (m, a) => `Конец ${roman(a)} века`],
  [new RegExp(`${ord} to ${ord} century`), (m, a, b) => `${roman(a)}–${roman(b)} века`], [new RegExp(`${ord} century`), (m, a) => `${roman(a)} век`], [new RegExp(`${ord} millennium`), (m, a) => `${roman(a)} тысячелетие`],
  [new RegExp(`(\\d{1,2}) (${M})(?: (?=\\d{4}))?`, 'g'), (m, d, a) => `${d} ${RU2[MONTH.indexOf(a)]}${/ $/.test(m) ? ' ' : ''}`], [new RegExp(`\\b(${M})\\b`, 'g'), m => RU1[MONTH.indexOf(m)]],
  [/\bShortly before\b/, 'незадолго до'], [/\bMore than\b/i, 'более'], [/\bBetween\b/i, 'между'], [/\bAfter\b/i, 'после'], [/\bBefore\b/i, 'до'], [/\bForecast for\b/i, 'прогноз на'], [/\bBy about\b/i, 'примерно к'], [/\bBy\b/i, 'к'], [/\bFrom about\b/i, 'примерно с'], [/\bFrom\b/i, 'с'], [/\babout\b/gi, 'около'],
  [/\bor\b/g, 'или'], [/\band\b/g, 'и'],
  [new RegExp(`\\bAD (${D}\\d|\\d) to (\\d+)`, 'g'), '$1–$2 н. э.'], [new RegExp(`\\bAD (${D}\\d|\\d)`, 'g'), '$1 н. э.'], [/\bBC\b/g, 'до н. э.'], [/(\d) лет до н/, '$1 лет до н'],
  [new RegExp(`((?:${RU1.concat(RU2).join('|')}) \\d+) to `, 'g'), '$1 – '], [/(\d) to (?=\d)/g, '$1–'], [/ to /g, ' – '],
  [/(\d)–(\d+) (января|февраля|марта|апреля|мая|июня|июля|августа|сентября|октября|ноября|декабря)/g, '$1–$2 $3']
];
const ES_DATE = [
  [/^(about |more than |shortly before )?(.*) years ago$/i, (m, a, b) => `Hace ${/about/i.test(a || '') ? /^1 /.test(b) ? 'cerca de ' : 'unos ' : /more/i.test(a || '') ? 'más de ' : ''}${b} AÑOS`],
  [/ billion AÑOS/, ' mil millones de años'], [/(^|[^\d,])1 million AÑOS/, '$11 millón de años'], [/ million AÑOS/, ' millones de años'], [/ AÑOS/, ' años'], [/\bbillion years\b/g, 'mil millones de años'], [/(^|[^\d,])1 million years\b/g, '$11 millón de años'], [/\bmillion years\b/g, 'millones de años'], [/\byears\b/g, 'años'],
  [/\bMid-(\d+)s\b/, 'Mediados de la década de $1'], [/\bLate (\d+)s\b/, 'Finales de la década de $1'], [/\bEarly (\d+)s\b/, 'Principios de la década de $1'], [/\b(\d{4})s\b/g, 'Década de $1'],
  [new RegExp(`\\bEarly ${ord} century`), (m, a) => `Principios del siglo ${roman(a)}`], [new RegExp(`\\bLate ${ord} century`), (m, a) => `Finales del siglo ${roman(a)}`],
  [new RegExp(`${ord} to ${ord} century`), (m, a, b) => `Siglos ${roman(a)} a ${roman(b)}`], [new RegExp(`${ord} century`), (m, a) => `Siglo ${roman(a)}`], [new RegExp(`${ord} millennium`), (m, a) => `${roman(a)} milenio`],
  [new RegExp(`(\\d{1,2}) (${M})`, 'g'), (m, d, a) => `${d} de ${ES1[MONTH.indexOf(a)]}`], [new RegExp(`\\b(${M})\\b`, 'g'), m => ES1[MONTH.indexOf(m)]], [new RegExp(`(${ES1.join('|')}) (?=\\d)`, 'g'), '$1 de '],
  [/\bShortly before\b/, 'poco antes de'], [/\bMore than\b/i, 'más de'], [/\bBetween\b/i, 'entre'], [/\bAfter\b/i, 'después de'], [/\bBefore\b/i, 'antes de'], [/\bForecast for\b/i, 'previsto para'], [/\bBy about\b/i, 'a más tardar hacia'], [/\bBy\b/i, 'a más tardar en'], [/\bFrom about\b/i, 'desde hacia'], [/\bFrom\b/i, 'desde'], [/\babout\b/gi, 'hacia'],
  [/\bor\b/g, 'o'], [/\band\b/g, 'y'],
  [new RegExp(`\\bAD (${D}\\d|\\d) to (\\d+)`, 'g'), '$1 a $2 d. C.'], [new RegExp(`\\bAD (${D}\\d|\\d)`, 'g'), '$1 d. C.'], [/\bBC\b/g, 'a. C.'], [/ to /g, ' a ']
];
const at = {ru:1, es:2};
function when(s, l){
  if (l === 'en' || !s) return s;
  let first = true;
  return nb(num(s).split(', ').map(p => {
    const x = PHRASE.find(r => r[0] === p); let t = x ? x[at[l]] : run(comma(p), l === 'ru' ? RU_DATE : ES_DATE);
    t = first ? cap(t) : x ? t : lower(t, l); first = false; return t;
  }).join(', '));
}

/* ---------- references ---------- */
// names of books, papers, films and shows that stay as they are in every language
const KEEP = ['A History of the Ancient Near East', 'Proceedings of the Royal Society A', 'Les papyrus de la mer Rouge I', 'The Oxford History of Ancient Egypt', 'Israel’s History and the History of Israel', 'The Historical Figure of Jesus', 'Nicaea and Its Legacy', 'A Most Holy War', 'The Trial of the Templars', 'The Mammals of Madagascar',
  'Naval History and Heritage Command', 'Beyond 2012', 'Royal Inscriptions of Mesopotamia, Early Periods', 'The Lagash-Umma Border Conflict', 'Sumerian and Akkadian Royal Inscriptions', 'Law Collections from Mesopotamia and Asia Minor', 'An Ur III Manuscript of the Sumerian King List', 'Atra-hasis', 'Enuma Elish', 'Mesopotamian Cosmic Geography', 'Enki and Ninmah', 'Cuneiform Digital Library Initiative',
  'The Wars of Gods and Men', 'I Rode a Flying Saucer', 'Cosmic Disclosure', 'Ancient Civilizations', 'Missing Links', 'Hidden Origins', 'The History of the Anunnaki', 'The History of Lemuria', 'Initiation', 'Plate Tectonics', 'Planck Collaboration', 'Quaternary Science Reviews', 'Current Anthropology', 'Science Advances', 'Gondwana Research',
  'Angelic Realities', 'Masters Templar Stewardship', 'Dance For', 'Dance for Life', 'Keylontic Dictionary', 'Voyagers II', 'Voyagers I', 'APIN Systems', 'Ascension Mechanics', 'MCEO Master Study Sequence', '12 Tribes Class 1', 'The Real Christmas Story', 'Kathara Level 4', 'Kathara Level 1', 'Doorways Through Time', 'Sliders-2', 'Sliders-4', 'Project Camelot', 'L/L Research',
  'Borenthasala', 'Blue Dragons', 'Amenti Mission', 'Aurora Races', 'Celesmiac', 'Moda AdhurA',
  'Escape from Eden', 'Tree of Life', 'The Watchers', 'The Great Flood', 'The Atman Wars', 'Cymatic Weapons', 'Cymatic Destruction', 'Fan Mail', 'Batch 01'].sort((a, b) => b.length - a.length);
// whole phrases, longest first: English, Russian, Spanish
const REF = [
  ['UNESCO World Heritage List', 'Список Всемирного наследия ЮНЕСКО,', 'Lista del Patrimonio Mundial de la UNESCO,'],
  ['Royal Asiatic Society test', 'Проверка Королевского азиатского общества', 'Prueba de la Royal Asiatic Society'],
  ['Calculated from 25 772 years', 'Рассчитано по периоду 25 772 года', 'Calculado con un período de 25 772 años'],
  ['Ptolemy, Almagest', 'Птолемей, «Альмагест»', 'Ptolomeo, Almagesto'], ['Newton, Principia, book', 'Ньютон, «Начала», книга', 'Newton, Principia, libro'],
  ['Inana hymns', 'гимны Инанне', 'himnos a Inanna'], ['Weld-Blundell Prism', 'призма Уэлда-Бланделла', 'prisma Weld-Blundell'],
  ['Preface; Tablet', 'Предисловие; скрижаль', 'Prefacio; Tablilla'], ['Preface', 'Предисловие', 'Prefacio'], ['tablet', 'табличка', 'tablilla'],
  ['King List', 'Царский список', 'Lista de Reyes'], ['from line', 'со строки', 'desde la línea'], ['lines', 'строки', 'líneas'], ['first dynasty of Uruk', 'первая династия Урука', 'primera dinastía de Uruk'], ['to the dynasty of Isin', 'до династии Исина', 'hasta la dinastía de Isin'],
  ['Epic of Gilgamesh, Old Babylonian version', 'Эпос о Гильгамеше, старовавилонская версия', 'Epopeya de Gilgamesh, versión paleobabilónica'], ['Book of the Dead', 'Книга мёртвых', 'Libro de los Muertos'], ['Shatapatha Brahmana', '«Шатапатха-брахмана»', 'Shatapatha Brahmana'],
  ['Plato, Phaedo', 'Платон, «Федон»', 'Platón, Fedón'], ['1 Enoch', '1 Енох', '1 Enoc'], ['Book of the Watchers', 'Книга Стражей', 'Libro de los Vigilantes'], ['Laws of Manu', 'Законы Ману', 'Leyes de Manu'], ['Hypostasis of the Archons, Nag Hammadi Codex', '«Ипостась архонтов», Наг-Хаммади, кодекс', 'Hipóstasis de los arcontes, Nag Hammadi, códice'],
  ['Timaeus', '«Тимей»', 'Timeo'], ['Critias', '«Критий»', 'Critias'], ['Phaedrus', '«Федр»', 'Fedro'], ['US National Park Service', 'Служба национальных парков США', 'Servicio de Parques Nacionales de EE. UU.'], ['part one', 'часть первая', 'primera parte'],
  ['after Secret Doctrine', 'по «Тайной доктрине»', 'según La doctrina secreta'], ['Secret Doctrine', '«Тайная доктрина»', 'La doctrina secreta'], ['in Arther’s table', 'в таблице Arther', 'en la tabla de Arther'], ['Later Theosophical chronology', 'Более поздняя теософская хронология', 'Cronología teosófica posterior'], ['Blavatsky', 'Блаватская', 'Blavatsky'],
  ['Readings summarised by Godwin', 'Чтения в изложении Годвина', 'Lecturas resumidas por Godwin'], ['Reading', 'Чтение', 'Lectura'], ['Association for Research and Enlightenment', 'Ассоциация исследований и просветления', 'Asociación para la Investigación y la Iluminación'],
  ['Time Chart', 'таблица времён', 'cuadro cronológico'], ['Sitchin', 'Ситчин', 'Sitchin'], ['Sessions', 'Сеансы', 'Sesiones'], ['Session', 'Сеанс', 'Sesión'],
  ['Letters to Morris K. Jessup', 'Письма Моррису К. Джессупу', 'Cartas a Morris K. Jessup'], ['Meier, contact notes', 'Майер, записи о контактах', 'Meier, notas de contactos'], ['FBI file on Majestic 12', 'Дело ФБР о Majestic 12', 'Archivo del FBI sobre Majestic 12'], ['MUFON conference', 'Конференция MUFON', 'Conferencia de MUFON'],
  ['Company history', 'История компании', 'Historia de la empresa'], ['Corey Goode', 'Кори Гуд', 'Corey Goode'], ['Matías De Stefano', 'Матиас Де Стефано', 'Matías De Stefano'], ['Michael Tellinger', 'Майкл Теллинджер', 'Michael Tellinger'], ['Gregg Braden', 'Грегг Брейден', 'Gregg Braden'],
  ['Copyright page', 'Страница с выходными данными', 'Página de créditos'], ['introduction', 'введение', 'introducción'], ['in the audiobook', 'в аудиокниге', 'en el audiolibro'], ['chapter', 'глава', 'capítulo'], ['of the file', 'файла', 'del archivo'],
  ['The Deep Book', '«Глубинная книга»', 'El Libro Profundo'], ['V. A. Rybnikov, Black Sea Atlantis', 'В. А. Рыбников, «Черноморская Атлантида»', 'V. A. Rybnikov, La Atlántida del mar Negro'], ['Perminov, historical atlas', 'Перминов, исторический атлас', 'Perminov, atlas histórico'],
  ['“Secrets of the Old Dolmen”, article kept with his books', '«Тайны старого дольмена», статья в папке с его книгами', '“Secretos del viejo dolmen”, artículo guardado con sus libros'], ['“The last answer of Vladimir Pyatibrat”, text file', '«Последний ответ Владимира Пятибрата», текстовый файл', '“La última respuesta de Vladimir Pyatibrat”, archivo de texto'],
  ['Forum Stezya', 'Форум «Стезя»', 'Foro Stezya'], ['Forum Lozhki', 'Форум «Ложки»', 'Foro Lozhki'], ['archive of', 'архив', 'archivo de'], ['V. Pyatibrat and the Matrix', 'В. Пятибрат и Матрица', 'V. Pyatibrat y Matrix'], ['Interview of', 'интервью', 'entrevista del'], ['interview of', 'интервью', 'entrevista del'],
  ['BTCX notes on GitHub', 'Заметки BTCX на GitHub', 'Notas de BTCX en GitHub'], ['Files', 'Файлы', 'Archivos'], ['File', 'Файл', 'Archivo'], ['part', 'часть', 'parte'], ['(ed.)', '(ред.)', '(ed.)'], ['et al.', 'и др.', 'y otros']
];
const quote = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const REFX = REF.map(r => [new RegExp((/^\w/.test(r[0]) ? '\\b' : '') + quote(r[0]) + (/\w$/.test(r[0]) ? '\\b' : ''), 'g'), r[1], r[2]]);
function ref(s, l, left){
  if (l === 'en' || !s) return s;
  const ru = l === 'ru', held = []; let t = num(s);
  const m = t.match(/^Genesis (\d+) to (\d+)$/); if (m) return ru ? `Бытие ${m[1]}–${m[2]}` : `Génesis ${m[1]} a ${m[2]}`;
  for (const k of KEEP) t = t.split(k).join(`\u0001${held.push(k) - 1}\u0002`);
  t = t.replace(/(\u0001\d+\u0002) ([Mm]anual|[Hh]andbook)/g, (m, a, b) => (ru ? /man/i.test(b) ? 'руководство ' : 'справочник ' : 'manual ') + a);
  t = t.replace(/(\u0001\d+\u0002) interview, /g, ru ? 'интервью $1, ' : 'entrevista de $1, ').replace(/entry “([^”]*)”/g, (m, a) => ru ? `${/^\d|^V\./.test(a) ? 'запись' : 'статья'} «${a}»` : `entrada “${a}”`);
  for (const r of REFX) t = t.replace(r[0], r[at[l]]);
  t = t.replace(new RegExp(`(\\d{1,2}) (${M}) (\\d{4})`, 'g'), (m, d, a, y) => ru ? `${d} ${RU2[MONTH.indexOf(a)]} ${y}` : `${d} de ${ES1[MONTH.indexOf(a)]} de ${y}`).replace(new RegExp(`\\b(${M}) (\\d{4})`, 'g'), (m, a, y) => ru ? `${RU1[MONTH.indexOf(a)]} ${y}` : `${ES1[MONTH.indexOf(a)]} de ${y}`);
  t = t.replace(/\bp\. (\d+) on\b/g, ru ? 'с. $1 и далее' : 'p. $1 y siguientes').replace(/([\da-z]) to (?=\d)/g, ru ? '$1–' : '$1 a ').replace(/ and /g, ru ? ' и ' : ' y ');
  if (ru) t = t.replace(/\bpp?\. /g, 'с. ').replace(/\bpage (?=[A-Z])/g, 'с. '); else t = t.replace(/\bpage (?=[A-Z])/g, 'página ');
  if (left) left.push(...(t.match(/\b(the|of|in|on|to|from|by|with|and|after|before|page|book|chapter|manual|handbook|file|entry|line|session|reading|interview|article|archive|notes|letter|volume|introduction|appendix|preface|tablet|part|slide|table|map|film|episode)\b/gi) || []).filter(w => !(l === 'es' && /^manual$/i.test(w))));
  return nb(cap(t.replace(/\u0001(\d+)\u0002/g, (m, i) => held[i])));
}
// English words left over in a date
const leftDate = (s, l) => (when(s, l).match(l === 'ru' ? /[A-Za-z]{2,}/g : /\b(about|years?|ago|to|the|of|from|after|before|by|in|and|for|or|AD|BC|early|late|mid|century|million|billion|January|February|March|April|May|June|July|August|September|October|November|December)\b/gi) || []).filter(w => !/^[IVX]+$/.test(w));

/* ---------- links, films and picture credits ---------- */
const LABEL = {ru:[[/^The paper$/, 'Статья'], [/^The interview$/, 'Интервью'], [/^Wikipedia: /, 'Википедия на английском: '], [/^Phaedo at /, '«Федон» на сайте '], [/^Phaedrus at /, '«Федр» на сайте '], [/\(library record\)/, '(запись в каталоге библиотеки)']],
  es:[[/^The paper$/, 'El artículo'], [/^The interview$/, 'La entrevista'], [/^Wikipedia: /, 'Wikipedia en inglés: '], [/^Phaedo at /, 'Fedón en '], [/^Phaedrus at /, 'Fedro en '], [/\(library record\)/, '(ficha de biblioteca)']]};
const FILM = {ru:[[/^File (?=\d)/, 'Файл '], [/, part (?=\d)/, ', часть '], [/, clip$/, ', отрывок']], es:[[/^File (?=\d)/, 'Archivo '], [/, part (?=\d)/, ', parte '], [/, clip$/, ', fragmento']]};
const CREDIT = {ru:[[/^Author unknown$/, 'Автор неизвестен'], [/^Public domain$/, 'общественное достояние'], [/^No known restrictions$/, 'ограничения не известны'], [/^Photo: /, 'Фото: '], [/^Uploaded by /, 'Загрузка: '], [/^Transcription: /, 'Прорисовка: '], [/^Hopi artist, name not recorded$/, 'Художник хопи, имя не записано'], [/, edited by /, ', обработка: '], [/ and others$/, ' и др.'], [/ and the /, ' и '], [/ and /, ' и ']],
  es:[[/^Author unknown$/, 'Autor desconocido'], [/^Public domain$/, 'dominio público'], [/^No known restrictions$/, 'sin restricciones conocidas'], [/^Photo: /, 'Foto: '], [/^Uploaded by /, 'Subido por '], [/^Transcription: /, 'Transcripción: '], [/^Hopi artist, name not recorded$/, 'Artista hopi, nombre no registrado'], [/, edited by /, ', editado por '], [/ and others$/, ' y otros'], [/ and the /, ' y '], [/ and /, ' y ']]};
const by = set => (s, l) => l === 'en' ? s : run(s, set[l]);

/* ---------- translated texts ---------- */
// "# id" starts a part; its lines follow in a fixed order. See the README.
const parse = s => { const out = new Map(); let cur; for (const x of s.split(/\r?\n/)){ if (x.startsWith('# ')) out.set(x.slice(2).trim(), cur = []); else if (x.trim() && cur) cur.push(x.trim()); } return out; };

/* ---------- axis ---------- */
function tick(y, now, l){
  if (y === now) return UI[l].today;
  const a = Math.abs(y), n = a >= 1e12 ? a / 1e12 : a >= 1e9 ? a / 1e9 : a / 1e6, unit = a >= 1e12 ? 0 : a >= 1e9 ? 1 : 2;
  if (y > 0) return y >= 1000 ? String(y) : l === 'en' ? 'AD ' + y : l === 'ru' ? y + ' н. э.' : y + ' d. C.';
  if (l === 'en') return a >= 1e6 ? n.toLocaleString('en') + [' trillion', ' billion', ' million'][unit] + ' years ago' : (a >= 10000 ? a.toLocaleString('en') : a) + ' BC';
  const g = String(a).replace(/\B(?=(\d{3})+$)/g, a < 10000 ? '' : ' ');
  if (l === 'ru') return a >= 1e6 ? `${comma(String(n))} ${['трлн', 'млрд', 'млн'][unit]} лет назад` : g + ' до н. э.';
  return a < 1e6 ? g + ' a. C.' : unit === 1 ? `Hace ${n * 1000} mill. de años` : `Hace ${comma(String(n))} ${unit ? n === 1 ? 'millón' : 'millones' : n === 1 ? 'billón' : 'billones'} de años`;
}

globalThis.L10N = {LANGS, UI, when, ref, leftDate, lower, nb, parse, tick, label:by(LABEL), film:by(FILM), credit:by(CREDIT)};
})();
