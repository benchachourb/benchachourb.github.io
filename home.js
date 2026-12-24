import { $, el, icon, start } from './assets/base.js';
import { PROJECTS } from './projects.js';

const TESTS = 127; // 35 in Mizan, 42 for the browser apps, 21 for the Python tools, 10 in Miraa and 19 in CodeContext
const STACK = [['languages', ['Python', 'JavaScript', 'TypeScript', 'SQL']], ['front', ['React', 'Vite', 'HTML & CSS', 'Canvas', 'PWA']], ['back', ['FastAPI', 'Flask', 'PostgreSQL', 'SQLite', 'SQLAlchemy']], ['tools', ['Docker', 'GitHub Actions', 'Playwright', 'pytest', 'Render']]];
const TEXTS = {
  ar: { title: 'benchachourb', heading: 'تطبيقات تحل مشاكل حقيقية', intro: 'منصات وأدوات بـ Python وJavaScript، بالعربية والإنجليزية. أغلبها يمكنك تجربته الآن في متصفحك.', cta: 'شاهد المشاريع',
    facts: ['مشروعًا', 'تعمل في المتصفح', 'اختبارًا آليًا'], projects: 'المشاريع', all: 'الكل', web: 'تطبيقات ويب', tool: 'أدوات المطورين', open: 'جرّبه', code: 'الكود', details: 'التفاصيل',
    about: 'عن المشاريع', aboutText: 'كل مشروع يحل مشكلة واحدة واضحة، والكود كله متاح.', ways: ['لكل مشروع اختبارات آلية.', 'أغلب التطبيقات بلا خادم، فبياناتك تبقى في جهازك.', 'الموقع والتطبيقات بالعربية والإنجليزية.', 'صفحة كل مشروع تذكر حدوده إن وُجدت.'],
    languages: 'اللغات', front: 'الواجهات', back: 'الخادم وقواعد البيانات', tools: 'النشر والاختبار', contact: 'الكود', contactText: 'كل المشاريع منشورة على GitHub.' },
  en: { title: 'benchachourb', heading: 'Apps that solve real problems', intro: 'Platforms and tools in Python and JavaScript, in Arabic and English. You can try most of them in your browser now.', cta: 'See the projects',
    facts: ['projects', 'run in the browser', 'automated tests'], projects: 'Projects', all: 'All', web: 'Web apps', tool: 'Tools', open: 'Try it', code: 'Code', details: 'Details',
    about: 'About the projects', aboutText: 'Each project solves one clear problem, and all the code is available.', ways: ['Every project has automated tests.', 'Most apps have no server, so your data stays on your device.', 'The site and the apps are in Arabic and English.', 'Each project page states its limits where it has any.'],
    languages: 'Languages', front: 'Interfaces', back: 'Server and databases', tools: 'Delivery and testing', contact: 'The code', contactText: 'Every project is published on GitHub.' },
};
let kind = 'all';

start(TEXTS, (t, lang) => {
  const page = (p) => `project.html?id=${p.id}`;
  const links = (p) => el('div', { className: 'row' }, p.open && el('a', { className: 'button primary', href: p.open, 'aria-label': `${t.open}: ${p[lang].name}` }, t.open), el('a', { className: 'button', href: page(p), 'aria-label': `${t.details}: ${p[lang].name}` }, t.details), el('a', { className: 'button', href: p.code, 'aria-label': `${t.code}: ${p[lang].name}` }, icon('code'), t.code));
  const numbers = [PROJECTS.length, PROJECTS.filter((p) => p.open).length, TESTS];
  $('#facts').replaceChildren(...t.facts.map((name, i) => el('div', {}, el('dt', { textContent: name }), el('dd', { textContent: numbers[i] }))));
  const first = PROJECTS[0];
  $('#featured').replaceChildren(el('div', { className: 'feature' }, el('div', {}, el('h2', { textContent: first[lang].name }), el('p', { className: 'lead', textContent: first[lang].why }), el('p', { className: 'tech', dir: 'ltr', textContent: first.tech.replaceAll(' · ', ', ') }), links(first)), el('a', { className: 'frame', href: page(first), 'aria-label': first[lang].name }, el('img', { src: first.shot(lang), alt: '', width: 1360, height: 850 }))));
  $('#ways').replaceChildren(...t.ways.map((w) => el('li', {}, icon('check'), el('span', { textContent: w }))));
  $('#stack').replaceChildren(...STACK.map(([k, names]) => el('div', {}, el('h3', { textContent: t[k] }), el('div', { className: 'tags', dir: 'ltr' }, names.map((n) => el('span', { textContent: n }))))));
  const draw = () => {
    $('#filters').replaceChildren(...['all', 'web', 'tool'].map((k) => el('button', { type: 'button', textContent: t[k], 'aria-pressed': String(k === kind), onclick: () => { kind = k; draw(); } })));
    $('#gallery').replaceChildren(...PROJECTS.filter((p) => kind === 'all' || p.kind === kind).map((p) => el('article', { className: 'card project' }, el('a', { href: page(p), tabIndex: -1, 'aria-hidden': 'true' }, el('img', { src: p.shot(lang), alt: '', width: 960, height: 600, loading: 'lazy' })),
      el('div', { className: 'body' }, el('h3', {}, el('a', { href: page(p), textContent: p[lang].name })), el('p', { className: 'muted', textContent: p[lang].short }), el('p', { className: 'tech', dir: 'ltr', textContent: p.tech.replaceAll(' · ', ', ') }), links(p)))));
  };
  draw();
}, null);
