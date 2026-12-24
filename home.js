import { $, el, icon, start } from './assets/base.js';
import { draw, reveal } from './assets/moves.js';
import { PROJECTS } from './projects.js';

const TESTS = 127; // 35 in Mizan, 42 for the browser apps, 21 for the Python tools, 10 in Miraa and 19 in CodeContext
const STACK = [['languages', 'Python, JavaScript, TypeScript, SQL'], ['front', 'React, Vite, HTML, CSS, Canvas, PWA'], ['back', 'FastAPI, Flask, PostgreSQL, SQLite, SQLAlchemy'], ['tools', 'Docker, GitHub Actions, Playwright, pytest, Pyodide']];
const TEXTS = {
  ar: { title: 'benchachourb', heading: 'تطبيقات تحل مشاكل حقيقية', intro: 'محل بلا كراس، ووثائق بالحجم المطلوب، وطابور ينكشف فيه الغش. كلها بالعربية والإنجليزية، وتفتح الآن في متصفحك.', cta: 'جرّب ميزان', see: 'كل المشاريع',
    facts: (all, web, tests) => `${all} مشروعًا، ${web} منها تعمل في المتصفح، و${tests} اختبارًا آليًا.`, web: 'تطبيقات تفتحها وتستعملها', webText: 'بلا حساب وبلا تثبيت.', tool: 'أدوات للمطورين', toolText: 'تعمل على جهازك أو خادمك.', open: 'جرّبه', details: 'التفاصيل',
    about: 'ما تشترك فيه المشاريع', ways: ['لكل مشروع اختبارات آلية.', 'أغلب التطبيقات بلا خادم، فبياناتك تبقى في جهازك.', 'صفحة كل مشروع تذكر حدوده إن وُجدت.', 'الكود كله متاح على GitHub.'], built: 'بماذا بُنيت',
    languages: 'اللغات', front: 'الواجهات', back: 'الخادم والبيانات', tools: 'النشر والاختبار', contact: 'الكود', contactText: 'كل المشاريع منشورة على GitHub.' },
  en: { title: 'benchachourb', heading: 'Apps that solve real problems', intro: 'A shop without a notebook, documents at the size you were asked for, a queue where cheating shows. In Arabic and English, open in your browser now.', cta: 'Try Mizan', see: 'All projects',
    facts: (all, web, tests) => `${all} projects, ${web} of them run in the browser, with ${tests} automated tests.`, web: 'Apps to open and use', webText: 'No account, nothing to install.', tool: 'Tools for developers', toolText: 'They run on your computer or server.', open: 'Try it', details: 'Details',
    about: 'What the projects share', ways: ['Every project has automated tests.', 'Most apps have no server, so your data stays on your device.', 'Each project page states its limits where it has any.', 'All the code is available on GitHub.'], built: 'Built with',
    languages: 'Languages', front: 'Interfaces', back: 'Server and data', tools: 'Delivery and testing', contact: 'The code', contactText: 'Every project is published on GitHub.' },
};

// A line under the last words of the heading, drawn by hand.
const PEN = 'M2 9C60 3 118 4 176 6S262 9 298 4';
function underline(words) {
  const line = icon(PEN);
  line.setAttribute('viewBox', '0 0 300 12'); line.setAttribute('preserveAspectRatio', 'none'); line.setAttribute('class', 'pen');
  return el('span', { className: 'marked' }, words, line);
}

start(TEXTS, (t, lang) => {
  const words = t.heading.split(' '), marked = underline(words.slice(-2).join(' '));
  $('.pitch h1').replaceChildren(`${words.slice(0, -2).join(' ')} `, marked);
  draw(marked);
  const page = (p) => `project.html?id=${p.id}`, [first, ...rest] = PROJECTS, web = rest.filter((p) => p.kind === 'web');
  const picture = (p, props) => el('img', { src: p.shot(lang), alt: '', width: 960, height: 600, ...props });
  $('#facts').textContent = t.facts(PROJECTS.length, web.length + 1, TESTS);
  $('#featured').replaceChildren(el('a', { className: 'frame', href: page(first), 'aria-label': `${t.details}: ${first[lang].name}` }, picture(first, { fetchPriority: 'high', height: 600 })), el('figcaption', { className: 'muted small' }, el('b', { textContent: first[lang].name }), ` ${first[lang].short}`));
  $('#gallery').replaceChildren(...web.map((p) => el('article', { className: 'project' }, el('a', { className: 'frame', href: page(p), tabIndex: -1, 'aria-hidden': 'true' }, picture(p, { loading: 'lazy' })),
    el('h3', {}, icon(p.mark), el('a', { href: page(p), textContent: p[lang].name })), el('p', { className: 'muted', textContent: p[lang].short }),
    el('div', { className: 'row' }, el('a', { className: 'button', href: p.open, 'aria-label': `${t.open}: ${p[lang].name}` }, t.open), el('a', { className: 'quiet', href: page(p), 'aria-label': `${t.details}: ${p[lang].name}` }, t.details)))));
  $('#index').replaceChildren(...PROJECTS.filter((p) => p.kind === 'tool').map((p) => el('li', {}, el('a', { href: page(p) }, icon(p.mark), el('b', { textContent: p[lang].name }), el('span', { textContent: p[lang].short }), el('small', { dir: 'ltr', textContent: p.tech.replaceAll(' · ', ', ') })))));
  for (const link of document.querySelectorAll('.index a, .project')) link.onpointerenter = () => draw(link.querySelector('.icon'));
  // The picture that was pressed grows into the project page.
  for (const link of document.querySelectorAll('.frame')) link.onclick = () => { link.style.viewTransitionName = 'shot'; };
  reveal(document.querySelectorAll('.project, .index li'));
  $('#ways').replaceChildren(...t.ways.map((textContent) => el('li', { textContent })));
  $('#stack').replaceChildren(...STACK.map(([name, list]) => el('div', {}, el('dt', { textContent: t[name] }), el('dd', { dir: 'ltr', textContent: list }))));
}, null);
addEventListener('pageshow', () => { for (const link of document.querySelectorAll('.frame')) link.style.viewTransitionName = ''; });
