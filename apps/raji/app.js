import { $, download, el, icon, start, store } from '../../assets/base.js';
import { pack, unpack } from '../../assets/pack.js';
import { cleanDeck, dayOf, daysBetween, dueCards, forecast, makeCards, newCard, review, streak } from './study.js';

const TEXTS = {
  ar: { title: 'راجع', heading: 'ألصق درسك، وراجعه قبل أن تنساه', intro: 'يحوّل راجع الدرس إلى بطاقات أسئلة، ثم يعرض كل بطاقة في اليوم المناسب: الصعبة تعود بسرعة، والسهلة تبتعد.', due: 'للمراجعة اليوم', total: 'كل البطاقات', streak: 'أيام متتالية',
    decks: 'دروسي', newDeck: 'درس جديد', name: 'اسم الدرس', lesson: 'نص الدرس', lessonHint: 'ألصق الدرس هنا. أفضل النتائج مع أسطر مثل «المصطلح: معناه» أو سؤال وتحته جوابه.', make: 'اصنع البطاقات', sample: 'درس تجريبي', noCards: 'لم أجد جملًا صالحة. جرّب نصًا أطول، أو اكتب «المصطلح: معناه» في كل سطر.',
    check: 'راجع البطاقات قبل حفظها', checkHelp: 'صُنعت بقواعد لغوية بسيطة وليس بذكاء اصطناعي، فصحّح أو احذف ما لا يناسبك.', front: 'السؤال', back: 'الجواب', remove: 'حذف', addCard: 'بطاقة جديدة', save: 'حفظ', cancel: 'إلغاء', open: 'فتح', studyNow: 'راجع الآن', done: 'لا شيء اليوم',
    exam: 'تاريخ الامتحان (اختياري)', examHelp: 'لن تتأخر أي بطاقة إلى ما بعد اليوم الذي يسبق الامتحان.', left: 'بقي للامتحان', week: 'الأيام السبعة القادمة', edit: 'تعديل البطاقات', share: 'مشاركة الدرس', shareHelp: 'الرابط يحمل البطاقات دون نتائجك.', copied: 'نُسخ الرابط', tooLong: 'الدرس طويل على رابط واحد. استعمل «حفظ ملف».', file: 'حفظ ملف', import: 'فتح ملف', deleteDeck: 'حذف الدرس', sure: 'هل تريد حذف هذا الدرس ونتائجه؟', bad: 'هذا الملف أو الرابط غير صالح.', full: 'تعذر الحفظ في هذا المتصفح. احفظ ملفًا الآن.',
    show: 'أظهر الجواب', grades: ['نسيت', 'صعب', 'جيد', 'سهل'], again: 'بعد قليل', keys: 'لوحة المفاتيح: مسافة لإظهار الجواب، ثم 1 إلى 4', finished: 'أحسنت، انتهت مراجعة اليوم', reviewed: 'بطاقات راجعتها', remembered: 'تذكرتها من أول مرة', home: 'الرئيسية', local: 'دروسك محفوظة في هذا المتصفح فقط. احفظ ملفًا إن أردت نقلها إلى جهاز آخر.',
    cards: (n) => (n === 1 ? 'بطاقة واحدة' : n === 2 ? 'بطاقتان' : n <= 10 ? `${n} بطاقات` : `${n} بطاقة`),
    days: (n) => (n === 1 ? 'يوم واحد' : n === 2 ? 'يومان' : n <= 10 ? `${n} أيام` : `${n} يومًا`),
    sampleName: 'تاريخ وعلوم (مثال)', sampleText: 'اندلعت ثورة التحرير الجزائرية في أول نوفمبر 1954.\nانعقد مؤتمر الصومام في 20 أوت 1956 ونظّم الثورة سياسيًا وعسكريًا.\nاستقلت الجزائر في 5 جويلية 1962 بعد 132 سنة من الاستعمار.\nالخلية هي أصغر وحدة بنائية ووظيفية في الكائن الحي.\nالتركيب الضوئي: عملية تصنع بها النباتات غذاءها باستعمال ضوء الشمس\nما هي عاصمة الجزائر؟\nمدينة الجزائر' },
  en: { title: 'Raji', heading: 'Paste your lesson, review it before you forget', intro: 'Raji turns a lesson into question cards, then shows each card on the right day: hard ones come back soon, easy ones wait longer.', due: 'To review today', total: 'Cards', streak: 'Days in a row',
    decks: 'My lessons', newDeck: 'New lesson', name: 'Lesson name', lesson: 'Lesson text', lessonHint: 'Paste the lesson here. Lines like “term: meaning”, or a question with its answer below, work best.', make: 'Make the cards', sample: 'Sample lesson', noCards: 'No usable sentences found. Try a longer text, or write “term: meaning” on each line.',
    check: 'Check the cards before saving', checkHelp: 'They are made with simple language rules, not AI, so correct or remove what does not suit you.', front: 'Question', back: 'Answer', remove: 'Remove', addCard: 'New card', save: 'Save', cancel: 'Cancel', open: 'Open', studyNow: 'Review now', done: 'Nothing today',
    exam: 'Exam date (optional)', examHelp: 'No card will wait past the day before the exam.', left: 'Until the exam', week: 'The next seven days', edit: 'Edit the cards', share: 'Share the lesson', shareHelp: 'The link carries the cards, not your results.', copied: 'Link copied', tooLong: 'The lesson is too long for one link. Use “Save file”.', file: 'Save file', import: 'Open file', deleteDeck: 'Delete the lesson', sure: 'Delete this lesson and its results?', bad: 'This file or link is not valid.', full: 'This browser could not save. Save a file now.',
    show: 'Show the answer', grades: ['Forgot', 'Hard', 'Good', 'Easy'], again: 'Soon', keys: 'Keyboard: space shows the answer, then 1 to 4', finished: 'Well done, today’s review is finished', reviewed: 'Cards reviewed', remembered: 'Remembered first time', home: 'Home', local: 'Your lessons are saved in this browser only. Save a file to move them to another device.',
    cards: (n) => (n === 1 ? '1 card' : `${n} cards`),
    days: (n) => (n === 1 ? '1 day' : `${n} days`),
    sampleName: 'Biology (sample)', sampleText: 'Photosynthesis: how plants make food using sunlight\nThe cell is the smallest living unit of an organism.\nWater boils at 100 degrees Celsius at sea level.\nWhich gas do plants release?\nOxygen' },
};
let t, lang, decks = {}, log = {}, view = { page: 'home' }, note = '', unsaved = false;

const today = () => dayOf(new Date());
const newId = () => [...crypto.getRandomValues(new Uint32Array(2))].map((n) => n.toString(36)).join('');
const save = () => { unsaved = !store.set('raji', { decks, log }); };
const go = (next) => { view = next; note = ''; render(); scrollTo(0, 0); };
const button = (text, onclick, className = '', name = '') => el('button', { type: 'button', className, onclick }, name && icon(name), text);
const field = (label, input) => el('label', { className: 'field' }, el('span', { textContent: label }), input);

function load() {
  const saved = store.get('raji', {});
  decks = Object.fromEntries(Object.entries(saved.decks ?? {}).map(([id, d]) => [id, cleanDeck(d, today())]).filter(([, d]) => d));
  log = Object.fromEntries(Object.entries(saved.log ?? {}).filter(([day, n]) => /^\d{4}-\d{2}-\d{2}$/.test(day) && Number.isFinite(n)));
}
function receive(raw) {
  const deck = cleanDeck(raw, today());
  if (!deck) { note = t.bad; view = { page: 'home' }; return; }
  view = { page: 'edit', deck }; // the person sees the cards before anything is saved
}
async function openLink() {
  const data = /^#d=(.+)$/.exec(location.hash)?.[1];
  if (!data) return;
  history.replaceState(null, '', location.pathname);
  try { receive(await unpack(data)); } catch { receive(null); }
}

function home() {
  const all = Object.values(decks).flatMap((d) => d.cards), name = el('input', { required: true, maxLength: 80 }), text = el('textarea', { required: true, maxLength: 60000, placeholder: t.lessonHint, oninput: (e) => { e.target.dir = e.target.value ? 'auto' : ''; } });
  const make = (title, lesson) => { const cards = makeCards(lesson); if (cards.length) go({ page: 'edit', deck: { name: title, exam: '', cards: cards.map((c) => newCard(c, today())) } }); else { problem.textContent = t.noCards; } };
  const problem = el('p', { className: 'bad', role: 'alert' });
  return [
    el('div', { className: 'intro' }, el('h1', { textContent: t.heading }), el('p', { className: 'lead muted', textContent: t.intro })),
    note && el('p', { className: 'card bad', role: 'alert', textContent: note }),
    all.length > 0 && el('div', { className: 'tiles' }, [[t.due, all.filter((c) => c.due <= today()).length], [t.total, all.length], [t.streak, streak(log, today())]].map(([k, v]) => el('div', { className: 'card' }, el('strong', { textContent: v }), el('span', { className: 'muted small', textContent: k })))),
    all.length > 0 && el('section', { className: 'decks' }, el('h2', { textContent: t.decks }), Object.entries(decks).map(([id, d]) => { const due = dueCards(d, today()).length; return el('article', { className: 'card deck row between' }, el('div', {}, el('h3', { textContent: d.name, dir: 'auto' }), el('p', { className: 'muted small', textContent: `${t.cards(d.cards.length)}${d.exam > today() ? ` · ${t.left}: ${t.days(daysBetween(today(), d.exam))}` : ''}` })), el('div', { className: 'row' }, el('span', { className: 'pill', textContent: due ? `${t.due}: ${due}` : t.done }), due > 0 && button(t.studyNow, () => study(id), 'primary'), button(t.open, () => go({ page: 'deck', id })))); })),
    el('form', { className: 'card stack', onsubmit: (e) => { e.preventDefault(); make(name.value.trim() || '—', text.value); } }, el('h2', { textContent: t.newDeck }), field(t.name, name), field(t.lesson, text), problem,
      el('div', { className: 'row' }, el('button', { className: 'primary', textContent: t.make }), button(t.sample, () => make(t.sampleName, t.sampleText)), el('label', { className: 'button' }, t.import, el('input', { type: 'file', accept: '.json,application/json', className: 'hidden-input', onchange: async (e) => { try { receive(JSON.parse(await e.target.files[0].text())); } catch { receive(null); } render(); } })))),
    el('p', { className: 'muted small', textContent: t.local }),
  ];
}

function edit() {
  const { deck, id } = view, name = el('input', { value: deck.name, maxLength: 80, required: true }), exam = el('input', { type: 'date', value: deck.exam, min: today() });
  const keep = () => { deck.name = name.value; deck.exam = exam.value; };
  const box = (card, key, label) => el('textarea', { value: card[key], 'aria-label': label, placeholder: label, dir: 'auto', maxLength: key === 'front' ? 500 : 1000, oninput: (e) => { card[key] = e.target.value; } });
  return [el('h1', { textContent: t.check }), !id && el('p', { className: 'muted', textContent: t.checkHelp }),
    el('form', { className: 'card stack', onsubmit: (e) => { e.preventDefault(); keep(); const clean = cleanDeck(deck, today()); if (!clean) return; const key = id ?? newId(); decks[key] = clean; void navigator.storage?.persist?.(); save(); go({ page: 'deck', id: key }); } },
      field(t.name, name), field(t.exam, exam), el('p', { className: 'muted small', textContent: t.examHelp }),
      el('div', {}, deck.cards.map((card, i) => el('div', { className: 'edit' }, box(card, 'front', t.front), box(card, 'back', t.back), el('button', { type: 'button', 'aria-label': `${t.remove} ${i + 1}`, title: t.remove, onclick: () => { keep(); deck.cards.splice(i, 1); render(); } }, icon('trash'))))),
      el('div', { className: 'row' }, el('button', { className: 'primary', textContent: t.save, disabled: !deck.cards.length }), button(t.addCard, () => { keep(); deck.cards.push(newCard({ front: '', back: '' }, today())); render(); $('.edit:last-child textarea').focus(); }), button(t.cancel, () => go(id ? { page: 'deck', id } : { page: 'home' }))))];
}

function deckPage() {
  const { id } = view, deck = decks[id], due = dueCards(deck, today()).length, week = forecast(deck.cards, today()), top = Math.max(1, ...week.map((d) => d.count));
  const weekday = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-DZ' : 'en-GB', { weekday: 'short', timeZone: 'UTC' }), status = el('p', { className: 'muted small', role: 'status', textContent: t.shareHelp });
  const plain = { name: deck.name, cards: deck.cards.map(({ front, back }) => ({ front, back })) };
  return [
    el('div', { className: 'row between' }, el('div', {}, el('h1', { textContent: deck.name, dir: 'auto' }), el('p', { className: 'muted', textContent: `${t.cards(deck.cards.length)}${deck.exam > today() ? ` · ${t.left}: ${t.days(daysBetween(today(), deck.exam))}` : ''}` })), el('div', { className: 'row' }, due ? button(`${t.studyNow} (${due})`, () => study(id), 'primary') : el('span', { className: 'pill', textContent: t.done }), button(t.home, () => go({ page: 'home' })))),
    unsaved && el('p', { className: 'card bad', role: 'alert', textContent: t.full }),
    el('section', { className: 'card' }, el('h2', { textContent: t.week }), el('div', { className: 'week' }, week.map((d) => el('div', {}, el('b', { textContent: d.count }), el('i', { style: `height:${(90 * d.count) / top}px` }), el('span', { className: 'muted small', textContent: weekday.format(new Date(d.day)) }))))),
    el('div', { className: 'row' }, button(t.edit, () => go({ page: 'edit', id, deck: structuredClone(deck) })),
      button(t.share, async () => { const link = `${location.origin}${location.pathname}#d=${await pack(plain)}`; if (link.length > 16000) { status.textContent = t.tooLong; return; } if (navigator.share) navigator.share({ title: deck.name, url: link }).catch(() => {}); else try { await navigator.clipboard.writeText(link); status.textContent = t.copied; } catch { prompt(t.share, link); } }),
      button(t.file, () => download('raji.json', JSON.stringify(deck, null, 1), 'application/json')), button(t.deleteDeck, () => { if (confirm(t.sure)) { delete decks[id]; save(); go({ page: 'home' }); } })), status,
  ];
}

function study(id) {
  const queue = dueCards(decks[id], today());
  go({ page: 'study', id, queue, total: queue.length, shown: false, again: new Set(), done: 0 });
}
function answer(grade) {
  const { id, queue, again } = view, card = queue.shift(), next = review(card, grade, today(), decks[id].exam), at = decks[id].cards.indexOf(card);
  decks[id].cards[at] = next;
  if (grade === 0) { again.add(at); queue.splice(Math.min(3, queue.length), 0, next); } else view.done++;
  log[today()] = (log[today()] ?? 0) + 1;
  view.shown = false; save(); render();
}
function studyPage() {
  const { id, queue, total, shown, again, done } = view, card = queue[0];
  if (!card) return [el('section', { className: 'card study' }, el('h1', { textContent: t.finished }), el('p', { textContent: `${t.reviewed}: ${total}` }), el('p', { textContent: `${t.remembered}: ${total - again.size}` })), el('div', { className: 'row' }, button(t.open, () => go({ page: 'deck', id }), 'primary'), button(t.home, () => go({ page: 'home' })))];
  const when = (grade) => { const n = review(card, grade, today(), decks[id].exam).interval; return n ? t.days(n) : t.again; };
  return [el('div', { className: 'row between' }, el('span', { className: 'muted', dir: 'auto', textContent: decks[id].name }), el('b', { dir: 'ltr', textContent: `${done} / ${total}` })), el('div', { className: 'meter' }, el('i', { style: `width:${(100 * done) / total}%` })),
    el('section', { className: 'card study', 'aria-live': 'polite' }, el('p', { className: 'front', dir: 'auto', textContent: card.front }), shown && el('p', { className: 'back', dir: 'auto', textContent: card.back })),
    shown ? el('div', { className: 'grades' }, t.grades.map((g, i) => el('button', { type: 'button', onclick: () => answer(i) }, g, el('small', { textContent: when(i) })))) : button(t.show, () => { view.shown = true; render(); }, 'primary'),
    el('div', { className: 'row between' }, el('p', { className: 'muted small', textContent: t.keys }), button(t.home, () => go({ page: 'home' })))];
}

addEventListener('keydown', (e) => {
  if (view.page !== 'study' || !view.queue.length || e.ctrlKey || e.metaKey || e.altKey) return;
  if (!view.shown && e.key === ' ') { e.preventDefault(); view.shown = true; render(); } else if (view.shown && /^[1-4]$/.test(e.key)) answer(Number(e.key) - 1);
});
function render() {
  const pages = { home, edit, deck: deckPage, study: studyPage };
  $('#app').replaceChildren(...pages[view.page]().flat().filter(Boolean));
}
load();
start(TEXTS, (texts, l) => { t = texts; lang = l; render(); });
addEventListener('hashchange', async () => { await openLink(); render(); });
addEventListener('storage', (e) => { if (e.key === 'raji' && view.page !== 'study' && view.page !== 'edit') { load(); if (view.id && !decks[view.id]) view = { page: 'home' }; render(); } });
await openLink();
render();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
