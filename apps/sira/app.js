import { $, download, el, start, store } from '../../assets/base.js';
import { cleanCv, emptyCv, emptyEntry, exampleCv, split } from './cv.js';

const TEXTS = {
  ar: { title: 'سيرة: صانع السيرة الذاتية', note: 'تُحفظ معلوماتك في هذا المتصفح فقط ولا تُرسل إلى أي خادم. للحصول على PDF، اضغط طباعة ثم «حفظ كـ PDF».', print: 'طباعة أو PDF', example: 'مثال', clear: 'مسح الكل', sure: 'هل تريد مسح كل المعلومات؟', replace: 'سيُستبدل ما كتبته. هل تريد المتابعة؟', save: 'حفظ ملف', load: 'فتح ملف', bad: 'هذا الملف غير صالح', cvLang: 'لغة السيرة', color: 'اللون', about: 'معلومات شخصية', name: 'الاسم الكامل', role: 'المهنة', email: 'البريد', phone: 'الهاتف', city: 'المدينة', link: 'موقع أو حساب', summary: 'نبذة', skills: 'المهارات (بينها فاصلة)', languages: 'اللغات (بينها فاصلة)', work: 'الخبرة', study: 'الدراسة', entryTitle: 'العنوان', place: 'المؤسسة', dates: 'الفترة', details: 'التفاصيل', add: 'إضافة', remove: 'حذف' },
  en: { title: 'Sira: CV maker', note: 'Your details stay in this browser and are never sent to a server. For a PDF, press Print and choose “Save as PDF”.', print: 'Print or PDF', example: 'Example', clear: 'Clear all', sure: 'Clear everything?', replace: 'This replaces what you wrote. Continue?', save: 'Save file', load: 'Open file', bad: 'This file is not valid', cvLang: 'CV language', color: 'Colour', about: 'About you', name: 'Full name', role: 'Job title', email: 'Email', phone: 'Phone', city: 'City', link: 'Website or profile', summary: 'Summary', skills: 'Skills (separated by commas)', languages: 'Languages (separated by commas)', work: 'Experience', study: 'Education', entryTitle: 'Title', place: 'Organisation', dates: 'Dates', details: 'Details', add: 'Add', remove: 'Remove' },
};
const HEADINGS = { ar: { summary: 'نبذة', work: 'الخبرة المهنية', study: 'الدراسة', skills: 'المهارات', languages: 'اللغات' }, fr: { summary: 'Profil', work: 'Expérience', study: 'Formation', skills: 'Compétences', languages: 'Langues' }, en: { summary: 'Profile', work: 'Experience', study: 'Education', skills: 'Skills', languages: 'Languages' } };
let t, cv = cleanCv(store.get('sira', null)), touched = Boolean(cv);

const update = () => { touched = true; store.set('sira', cv); preview(); };
const replace = (next, saved = true) => { cv = next; touched = saved; if (saved) store.set('sira', cv); form(); preview(); };

function input(target, key, label, long) {
  return el('label', { className: 'field' }, el('span', { textContent: label }), el(long ? 'textarea' : 'input', { value: target[key], dir: 'auto', maxLength: long ? 5000 : 200, oninput: (e) => { target[key] = e.target.value; update(); } }));
}

function form() {
  $('#actions').replaceChildren(
    el('button', { type: 'button', className: 'primary', textContent: t.print, onclick: () => print() }),
    el('select', { 'aria-label': t.cvLang, onchange: (e) => { cv.lang = e.target.value; update(); } }, [['ar', 'العربية'], ['fr', 'Français'], ['en', 'English']].map(([value, textContent]) => el('option', { value, textContent, selected: value === cv.lang }))),
    el('input', { type: 'color', value: cv.color, 'aria-label': t.color, oninput: (e) => { cv.color = e.target.value; update(); } }),
    el('button', { type: 'button', textContent: t.example, onclick: () => { if (!touched || confirm(t.replace)) replace(exampleCv(document.documentElement.lang)); } }),
    el('button', { type: 'button', textContent: t.clear, onclick: () => { if (confirm(t.sure)) replace({ ...emptyCv(), lang: cv.lang, color: cv.color }); } }),
    el('button', { type: 'button', textContent: t.save, onclick: () => download('sira.json', JSON.stringify(cv, null, 2), 'application/json') }),
    el('label', { className: 'button' }, t.load, el('input', { type: 'file', accept: '.json', hidden: true, onchange: async (e) => { let next = null; try { next = cleanCv(JSON.parse(await e.target.files[0].text())); } catch { /* reported below */ } if (next) replace(next); else alert(t.bad); } })));
  const list = (key) => el('fieldset', {}, el('legend', { textContent: t[key] }), cv[key].map((entry, i) => el('div', { className: 'entry' }, input(entry, 'title', t.entryTitle), el('div', { className: 'two' }, input(entry, 'place', t.place), input(entry, 'dates', t.dates)), input(entry, 'details', t.details, true), el('button', { type: 'button', textContent: t.remove, onclick: () => { cv[key].splice(i, 1); update(); form(); } }))),
    el('button', { type: 'button', textContent: `+ ${t.add}`, onclick: () => { cv[key].push(emptyEntry()); update(); form(); } }));
  $('#form').replaceChildren(el('fieldset', {}, el('legend', { textContent: t.about }), input(cv, 'name', t.name), input(cv, 'role', t.role), el('div', { className: 'two' }, input(cv, 'email', t.email), input(cv, 'phone', t.phone), input(cv, 'city', t.city), input(cv, 'link', t.link)), input(cv, 'summary', t.summary, true)),
    list('work'), list('study'), el('fieldset', {}, el('legend', { textContent: `${HEADINGS[document.documentElement.lang].skills} / ${HEADINGS[document.documentElement.lang].languages}` }), input(cv, 'skills', t.skills, true), input(cv, 'languages', t.languages, true)));
}

function preview() {
  const h = HEADINGS[cv.lang], section = (key, ...body) => [el('h2', { textContent: h[key] }), ...body];
  const items = (key) => { const used = cv[key].filter((e) => Object.values(e).some(Boolean)); return used.length ? section(key, ...used.map((e) => el('div', { className: 'item' }, el('div', {}, el('b', { textContent: [e.title, e.place].filter(Boolean).join(' · ') }), el('span', {}, el('bdi', { textContent: e.dates }))), e.details && el('p', { className: 'text', textContent: e.details })))) : []; };
  const chips = (key) => (split(cv[key]).length ? section(key, el('div', { className: 'chips' }, split(cv[key]).map((s) => el('span', { textContent: s, dir: 'auto' })))) : []);
  const page = $('#cv');
  page.lang = cv.lang; page.dir = cv.lang === 'ar' ? 'rtl' : 'ltr'; page.style.setProperty('--accent', cv.color);
  page.replaceChildren(el('header', {}, el('h1', { textContent: cv.name }), el('p', { textContent: cv.role }), el('div', { className: 'contact' }, ['email', 'phone', 'city', 'link'].filter((k) => cv[k]).map((k) => el('bdi', { textContent: cv[k] })))),
    ...(cv.summary ? section('summary', el('p', { className: 'text', textContent: cv.summary })) : []), ...items('work'), ...items('study'), ...chips('skills'), ...chips('languages'));
}

$('#form').addEventListener('submit', (e) => e.preventDefault());
start(TEXTS, (texts, lang) => { t = texts; if (!touched) cv = exampleCv(lang); form(); preview(); });
