import { $, el, icon, start } from './assets/base.js';
import { PROJECTS } from './projects.js';

const TESTS = 68; // 28 in Mizan, 19 for the browser apps and 21 for the Python tools
const STACK = [['languages', ['Python', 'JavaScript', 'TypeScript', 'SQL']], ['front', ['React', 'Vite', 'HTML & CSS', 'Canvas', 'PWA']], ['back', ['FastAPI', 'Flask', 'PostgreSQL', 'SQLite', 'SQLAlchemy']], ['tools', ['Docker', 'GitHub Actions', 'Playwright', 'pytest', 'Render']]];
const TEXTS = {
  ar: { title: 'benchachourb', heading: 'أبني تطبيقات تحل مشاكل حقيقية', intro: 'منصات وأدوات بـ Python وJavaScript، بالعربية والإنجليزية. أغلبها يمكنك تجربته الآن في متصفحك.', cta: 'شاهد المشاريع',
    facts: ['مشروعًا', 'تعمل في المتصفح', 'اختبارًا آليًا'], projects: 'المشاريع', all: 'الكل', web: 'تطبيقات ويب', python: 'أدوات Python', open: 'جرّبه', code: 'الكود', details: 'التفاصيل',
    about: 'كيف أعمل', aboutText: 'أبدأ من مشكلة يعرفها الناس، ثم أبني أبسط شيء يحلها جيدًا.', ways: ['أختبر الكود، وأجرّب التطبيق كما سيستعمله الناس.', 'لا أجمع بيانات لا أحتاجها: أغلب تطبيقاتي بلا خادم.', 'العربية واتجاهها جزء من التصميم من البداية.', 'أكتب بوضوح ما لا يستطيع المشروع فعله.'],
    languages: 'اللغات', front: 'الواجهات', back: 'الخادم وقواعد البيانات', tools: 'النشر والاختبار', contact: 'هل لديك مشروع؟', contactText: 'راسلني عبر GitHub.' },
  en: { title: 'benchachourb', heading: 'I build apps that solve real problems', intro: 'Platforms and tools in Python and JavaScript, in Arabic and English. You can try most of them in your browser now.', cta: 'See the projects',
    facts: ['projects', 'run in the browser', 'automated tests'], projects: 'Projects', all: 'All', web: 'Web apps', python: 'Python tools', open: 'Try it', code: 'Code', details: 'Details',
    about: 'How I work', aboutText: 'I start from a problem people know, then build the simplest thing that solves it well.', ways: ['I test the code, and try the app the way people will use it.', 'I do not collect data I do not need: most of my apps have no server.', 'Arabic and its direction are part of the design from the start.', 'I write clearly what a project cannot do.'],
    languages: 'Languages', front: 'Interfaces', back: 'Server and databases', tools: 'Delivery and testing', contact: 'Have a project in mind?', contactText: 'Reach me on GitHub.' },
};
let kind = 'all';

start(TEXTS, (t, lang) => {
  const page = (p) => `project.html?id=${p.id}`;
  const links = (p) => el('div', { className: 'row' }, p.open && el('a', { className: 'button primary', href: p.open, 'aria-label': `${t.open}: ${p[lang].name}` }, t.open), el('a', { className: 'button', href: page(p), 'aria-label': `${t.details}: ${p[lang].name}` }, t.details), el('a', { className: 'button', href: p.code, 'aria-label': `${t.code}: ${p[lang].name}` }, icon('code'), t.code));
  const numbers = [PROJECTS.length, PROJECTS.filter((p) => p.open).length, TESTS];
  $('#facts').replaceChildren(...t.facts.map((name, i) => el('div', {}, el('dt', { textContent: name }), el('dd', { textContent: numbers[i] }))));
  const [first, ...others] = PROJECTS;
  $('#featured').replaceChildren(el('div', { className: 'feature' }, el('div', {}, el('h2', { textContent: first[lang].name }), el('p', { className: 'lead', textContent: first[lang].why }), el('p', { className: 'tech', dir: 'ltr', textContent: first.tech }), links(first)), el('a', { className: 'frame', href: page(first), 'aria-label': first[lang].name }, el('img', { src: first.shot(lang), alt: '', width: 1360, height: 850 }))));
  $('#ways').replaceChildren(...t.ways.map((w) => el('li', {}, icon('check'), el('span', { textContent: w }))));
  $('#stack').replaceChildren(...STACK.map(([k, names]) => el('div', {}, el('h3', { textContent: t[k] }), el('div', { className: 'tags', dir: 'ltr' }, names.map((n) => el('span', { textContent: n }))))));
  const draw = () => {
    $('#filters').replaceChildren(...['all', 'web', 'python'].map((k) => el('button', { type: 'button', textContent: t[k], 'aria-pressed': String(k === kind), onclick: () => { kind = k; draw(); } })));
    $('#gallery').replaceChildren(...others.filter((p) => kind === 'all' || p.kind === kind).map((p) => el('article', { className: 'card project' }, el('a', { href: page(p), tabIndex: -1, 'aria-hidden': 'true' }, el('img', { src: p.shot(lang), alt: '', width: 960, height: 600, loading: 'lazy' })),
      el('div', { className: 'body' }, el('h3', {}, el('a', { href: page(p), textContent: p[lang].name })), el('p', { className: 'muted', textContent: p[lang].short }), el('p', { className: 'tech', dir: 'ltr', textContent: p.tech }), links(p)))));
  };
  draw();
}, null);
