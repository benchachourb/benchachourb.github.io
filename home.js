import { $, el, start } from './assets/base.js';

// To add a project: one entry here and one picture in media/ (two if `shots` is true: name-ar and name-en).
const CODE = 'https://github.com/benchachourb/benchachourb.github.io/tree/main/';
const PROJECTS = [
  { id: 'dala', kind: 'web', app: true, tech: 'JavaScript · SHA-256 · QR · PWA', ar: ['الدالة', 'طابور ينظّمه المنتظرون بأنفسهم أمام أي إدارة. إذا أضاف أحد اسمًا قبلك، يكشفه هاتفك، وكل ذلك دون خادم.'], en: ['Dala', 'A queue run by the people who wait outside an office. If someone is slipped in ahead of you, your phone notices. No server.'] },
  { id: 'bayan', kind: 'web', app: true, tech: 'JavaScript · CSV', ar: ['بيان', 'افتح ملف CSV لترى إحصاءاته ورسمه وتصفّي أسطره، دون إرساله إلى أي خادم.'], en: ['Bayan', 'Open a CSV file to see its statistics and chart and filter its rows, without sending it anywhere.'] },
  { id: 'sira', kind: 'web', app: true, tech: 'JavaScript · Print CSS', ar: ['سيرة', 'اكتب سيرتك الذاتية بالعربية أو الفرنسية أو الإنجليزية واطبعها PDF.'], en: ['Sira', 'Write your CV in Arabic, French or English and print it as a PDF.'] },
  { id: 'masar', kind: 'web', app: true, tech: 'JavaScript · Canvas · A*', ar: ['مسار', 'ارسم خريطة وقارن بين أربع خوارزميات تبحث عن الطريق.'], en: ['Masar', 'Draw a map and compare four path-finding algorithms on it.'] },
  { id: 'lawha', kind: 'web', app: true, tech: 'JavaScript · Drag and drop', ar: ['لوحة', 'نظّم مهامك بين ثلاثة أعمدة، مع أولويات وآجال وتراجع.'], en: ['Lawha', 'Organise tasks in three columns, with priorities, due dates and undo.'] },
  { id: 'kashaf', kind: 'python', tech: 'Python · BM25', ar: ['كشّاف', 'محرك بحث يفهم اختلافات الإملاء العربي، مكتوب من الصفر.'], en: ['Kashaf', 'A search engine that handles Arabic spelling variants, written from scratch.'] },
  { id: 'raqib', kind: 'python', tech: 'Python · asyncio · SQLite', ar: ['رقيب', 'يراقب المواقع، ويحفظ سجلها، ويكتب تقريرًا عن توقفها.'], en: ['Raqib', 'Watches websites, keeps their history and reports downtime.'] },
  { id: 'flous', kind: 'python', tech: 'Python · Flask · SQLite', ar: ['فلوس', 'يسجل المصاريف الشخصية حسب الصنف ويصدّرها إلى CSV.'], en: ['Flous', 'Tracks personal expenses by category and exports them to CSV.'] },
  { id: 'shortlink', kind: 'python', tech: 'Python · FastAPI · SQLite', ar: ['Shortlink', 'واجهة برمجية تقصّر الروابط وتعدّ النقرات.'], en: ['Shortlink', 'An API that shortens links and counts clicks.'] },
];
const TEXTS = {
  ar: {
    title: 'benchachourb', heading: 'أبني تطبيقات تحل مشاكل حقيقية', intro: 'منصات وأدوات بـ Python وJavaScript، بواجهات عربية وإنجليزية. أغلبها يمكنك تجربته الآن في متصفحك.', cta: 'شاهد المشاريع',
    featured: 'المشروع الرئيسي', mizan: 'ميزان: محل كامل في شاشة واحدة', mizanText: 'نقطة بيع ومخزون وكريدي وفواتير وأرباح، بثلاث لغات وصلاحيات مختلفة للفريق. الدخول إلى النسخة التجريبية بنقرة واحدة.', open: 'جرّبه الآن', code: 'الكود', wake: 'قد يستغرق أول فتح نحو دقيقة.',
    points: ['12 عملية بيع في اللحظة نفسها على 5 قطع: تنجح 5 فقط.', 'انقطاع الإنترنت لا يسجّل البيع مرتين.', 'بيانات كل محل معزولة عن غيره.', '28 اختبارًا للخادم، واختبار كامل في المتصفح.'],
    projects: 'مشاريع أخرى', projectsText: 'تطبيقات تعمل مباشرة في المتصفح، وأدوات Python كودها مفتوح.', all: 'الكل', web: 'تطبيقات ويب', python: 'Python', contact: 'تواصل معي',
  },
  en: {
    title: 'benchachourb', heading: 'I build apps that solve real problems', intro: 'Platforms and tools in Python and JavaScript, with Arabic and English interfaces. You can try most of them in your browser now.', cta: 'See the projects',
    featured: 'Main project', mizan: 'Mizan: a whole shop on one screen', mizanText: 'Point of sale, stock, customer credit, invoices and profit, in three languages, with different access for each team member. One click opens the demo.', open: 'Try it now', code: 'Code', wake: 'The first visit can take about a minute.',
    points: ['12 simultaneous sales of 5 units: exactly 5 succeed.', 'A lost connection never records a sale twice.', 'Each shop’s data is isolated from the others.', '28 server tests, plus a full browser test.'],
    projects: 'More projects', projectsText: 'Apps that run right in the browser, and Python tools with open code.', all: 'All', web: 'Web apps', python: 'Python', contact: 'Get in touch',
  },
};
let kind = 'all';

start(TEXTS, (t, lang) => {
  document.querySelectorAll('[data-shot]').forEach((n) => { n.src = `media/${n.dataset.shot}-${lang}.webp`; });
  $('#points').replaceChildren(...t.points.map((textContent) => el('li', { textContent })));
  const draw = () => {
    $('#filters').replaceChildren(...['all', 'web', 'python'].map((k) => el('button', { type: 'button', textContent: t[k], 'aria-pressed': String(k === kind), onclick: () => { kind = k; draw(); } })));
    $('#gallery').replaceChildren(...PROJECTS.filter((p) => kind === 'all' || p.kind === kind).map((p) => {
      const [name, text] = p[lang], folder = p.app ? `apps/${p.id}/` : `projects/${p.id}`;
      return el('article', { className: 'card project' }, el('img', { src: `media/${p.id}${p.app ? `-${lang}` : ''}.webp`, alt: '', width: 960, height: 600, loading: 'lazy' }),
        el('div', { className: 'body' }, el('h3', { textContent: name }), el('p', { className: 'muted', textContent: text }), el('p', { className: 'tech', dir: 'ltr', textContent: p.tech }),
          el('div', { className: 'row' }, p.app && el('a', { className: 'button primary', href: folder, textContent: t.open, 'aria-label': `${t.open}: ${name}` }), el('a', { className: 'button', href: CODE + folder, textContent: t.code, 'aria-label': `${t.code}: ${name}` }))));
    }));
  };
  draw();
}, null);
