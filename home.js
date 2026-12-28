import { $, el, icon, start } from './assets/base.js';
import { draw, follow, home } from './stage.js';
import { PROJECTS } from './projects.js';

const TESTS = 132; // 39 in Mizan, 42 for the browser apps, 21 for the Python tools, 11 in Miraa and 19 in CodeContext
const STACK = [['languages', 'Python, JavaScript, TypeScript, SQL'], ['front', 'React, Vite, HTML, CSS, Canvas, PWA'], ['back', 'FastAPI, Flask, PostgreSQL, SQLite, SQLAlchemy'], ['tools', 'Docker, GitHub Actions, Playwright, pytest, Pyodide']];
const TEXTS = {
  ar: { title: 'benchachourb', heading: 'تطبيقات تحل مشاكل حقيقية', intro: 'محل بلا كراس، ووثائق بالحجم المطلوب، وطابور ينكشف فيه الغش. كلها بالعربية والإنجليزية، وتفتح الآن في متصفحك.', cta: 'جرّب ميزان', hint: 'اضغط على سلعة لتبيعها.', see: 'كل المشاريع',
    facts: (all, web, tests) => `${all} مشروعًا، ${web} منها تعمل في المتصفح، و${tests} اختبارًا آليًا.`, web: 'تطبيقات تفتحها وتستعملها', webText: 'بلا حساب وبلا تثبيت.', tool: 'أدوات للمطورين', toolText: 'تعمل على جهازك أو خادمك.', open: 'جرّبه', details: 'التفاصيل',
    about: 'عني', aboutText: 'من الجزائر. أبني تطبيقات مفيدة تحل مشاكل حقيقية، بالعربية والإنجليزية.', shared: 'ما تشترك فيه المشاريع', builtText: 'التقنيات المستعملة في هذه المشاريع.', nav: ['المشاريع', 'التقنيات', 'عني', 'تواصل'], ways: ['لكل مشروع اختبارات آلية.', 'أغلب التطبيقات بلا خادم، فبياناتك تبقى في جهازك.', 'صفحة كل مشروع تذكر حدوده إن وُجدت.', 'الكود كله متاح على GitHub.'], built: 'بماذا بُنيت', receipt: [['قهوة 250غ', '320'], ['حليب 1ل × 2', '260'], ['خبز × 3', '45']], sum: ['المجموع', '625 دج'],
    languages: 'اللغات', front: 'الواجهات', back: 'الخادم والبيانات', tools: 'النشر والاختبار', contact: 'تواصل', contactText: 'لاقتراح أو ملاحظة، افتح Issue في مستودع المشروع على GitHub.' },
  en: { title: 'benchachourb', heading: 'Apps that solve real problems', intro: 'A shop without a notebook, documents at the size you were asked for, a queue where cheating shows. In Arabic and English, open in your browser now.', cta: 'Try Mizan', hint: 'Press a product to sell it.', see: 'All projects',
    facts: (all, web, tests) => `${all} projects, ${web} of them run in the browser, with ${tests} automated tests.`, web: 'Apps to open and use', webText: 'No account, nothing to install.', tool: 'Tools for developers', toolText: 'They run on your computer or server.', open: 'Try it', details: 'Details',
    about: 'About', aboutText: 'From Algeria. I build useful apps that solve real problems, in Arabic and English.', shared: 'What the projects share', builtText: 'The technology used in these projects.', nav: ['Projects', 'Stack', 'About', 'Contact'], ways: ['Every project has automated tests.', 'Most apps have no server, so your data stays on your device.', 'Each project page states its limits where it has any.', 'All the code is available on GitHub.'], built: 'Built with', receipt: [['Coffee 250g', '320'], ['Milk 1L × 2', '260'], ['Bread × 3', '45']], sum: ['Total', '625 DA'],
    languages: 'Languages', front: 'Interfaces', back: 'Server and data', tools: 'Delivery and testing', contact: 'Contact', contactText: 'For an idea or a problem, open an issue in the project’s repository on GitHub.' },
};

// The last words of the heading are gone over with a marker.
const PEN = 'M4 8C70 3 150 11 296 5';
function underline(...words) {
  const line = icon(PEN);
  line.setAttribute('viewBox', '0 0 300 12'); line.setAttribute('preserveAspectRatio', 'none'); line.setAttribute('class', 'pen');
  return el('span', { className: 'marked' }, ...words, line);
}

/** Each word can rise on its own. Never split further: Arabic letters are joined. */
const rising = (words) => words.flatMap((word, i) => [i ? ' ' : '', el('span', { className: 'word' }, el('span', { textContent: word }))]);

/** A text whose numbers can count up without moving the words around them. */
const counted = (text) => text.split(/(\d+)/).map((part, i) => (i % 2 ? el('span', { className: 'count', style: `min-width:${part.length}ch`, textContent: part }) : part));

/** The awning of the shop: striped cloth with a scalloped edge. */
function awning(strips = 13) {
  const cloth = el('div', { className: 'awning', ariaHidden: 'true' });
  cloth.append(...Array.from({ length: strips }, () => el('i')));
  return cloth;
}

/** The receipt of a sale, as it leaves the printer. The bars are drawn from a fixed list of widths. */
function receipt(t) {
  const bars = el('div', { className: 'bars' }, ...[2, 1, 3, 1, 1, 2, 1, 3, 2, 1, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2].map((w) => el('i', { style: `flex:${w}` })));
  return el('div', { className: 'printer', ariaHidden: 'true' }, el('div', { className: 'receipt' },
    ...t.receipt.map(([name, price]) => el('p', {}, el('span', { textContent: name }), el('span', { textContent: price }))),
    el('p', { className: 'sum' }, el('b', { textContent: t.sum[0] }), el('b', {}, counted(t.sum[1]))), bars));
}

let model = null, now;
start(TEXTS, (t, lang) => {
  now = [t, lang];
  const words = t.heading.split(' '), marked = underline(...rising(words.slice(-2)));
  $('.pitch h1').replaceChildren(...rising(words.slice(0, -2)), ' ', marked);
  const page = (p) => `project.html?id=${p.id}`, [first, ...rest] = PROJECTS, web = rest.filter((p) => p.kind === 'web');
  const picture = (p, props) => el('img', { src: p.shot(lang), alt: '', width: 960, height: 600, ...props });
  $('#facts').replaceChildren(...counted(t.facts(PROJECTS.length, web.length + 1, TESTS)));
  $('#featured').replaceChildren(awning(), el('a', { className: 'frame', href: page(first), 'aria-label': `${t.details}: ${first[lang].name}` }, picture(first, { fetchPriority: 'high', height: 600 })), el('figcaption', { className: 'muted small' }, el('b', { textContent: first[lang].name }), ` ${first[lang].short}`, el('span', { className: 'hint', textContent: t.hint })), receipt(t));
  $('#gallery').replaceChildren(...web.map((p) => el('article', { className: 'project' }, el('a', { className: 'frame', href: page(p), tabIndex: -1, 'aria-hidden': 'true' }, picture(p, { loading: 'lazy' })),
    el('h3', {}, icon(p.mark), el('a', { href: page(p), textContent: p[lang].name })), el('p', { className: 'muted', textContent: p[lang].short }),
    el('div', { className: 'row' }, el('a', { className: 'button', href: p.open, 'aria-label': `${t.open}: ${p[lang].name}` }, t.open), el('a', { className: 'quiet', href: page(p), 'aria-label': `${t.details}: ${p[lang].name}` }, t.details)))));
  $('#index').replaceChildren(...PROJECTS.filter((p) => p.kind === 'tool').map((p) => el('li', {}, el('a', { href: page(p) }, icon(p.mark), el('b', { textContent: p[lang].name }), el('span', { textContent: p[lang].short }), el('small', { dir: 'ltr', textContent: p.tech.replaceAll(' · ', ', ') })))));
  for (const link of document.querySelectorAll('.index a, .project')) link.onpointerenter = () => draw(link.querySelector('.icon'));
  // The picture that was pressed grows into the project page.
  for (const link of document.querySelectorAll('.frame')) link.onclick = () => { link.style.viewTransitionName = 'shot'; };
  $('#ways').replaceChildren(...t.ways.map((textContent) => el('li', { textContent })));
  $('#stack').replaceChildren(...STACK.map(([name, list]) => el('div', { className: 'skill' }, el('h3', { textContent: t[name] }), el('ul', { dir: 'ltr' }, ...list.split(', ').map((textContent) => el('li', { textContent }))))));
  $('header.bar nav')?.remove();
  $('header.bar strong').after(el('nav', {}, ...['projects', 'skills', 'about', 'contact'].map((id, i) => el('a', { href: `#${id}`, textContent: t.nav[i] }))));
  // The shop closes as it opened.
  $('footer .awning')?.remove();
  $('footer').prepend(awning(27));
  if (model) model.show($('#featured'), t, lang);
  home(async () => {
    // The 3D shop weighs as much as the rest of the page, so it comes last, and not for a visitor who saves data.
    if (navigator.connection?.saveData || navigator.deviceMemory < 2) return;
    model = await import('./shop3d.js').catch(() => null);
    model?.show($('#featured'), ...now);
  });
  follow([...document.querySelectorAll('header.bar nav a')]);
}, null);
addEventListener('pageshow', () => { for (const link of document.querySelectorAll('.frame')) link.style.viewTransitionName = ''; });
