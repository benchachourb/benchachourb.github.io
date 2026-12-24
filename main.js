// Edit your texts here.
const REPO = 'https://github.com/benchachourb/benchachourb.github.io/tree/main/projects';

const TEXT = {
  ar: {
    other: 'English', title: 'أبني أنظمة كاملة، من قاعدة البيانات إلى الشاشة', intro: 'مشروعي الرئيسي: «ميزان»، منصة لتسيير المحلات التجارية بثلاث لغات.', cta: 'اكتشف ميزان', live: 'جرّبه الآن', source: 'الكود على GitHub', wake: 'قد يستغرق أول فتح نحو دقيقة حتى يستيقظ الخادم.', code: 'الكود',
    mizan: 'ميزان: محل كامل في شاشة واحدة', mizanText: 'يعوّض الدفاتر وملفات Excel: البائع يبيع، والمسيّر يتابع المخزون، والمالك يرى أرباحه.',
    features: [['نقطة بيع', 'بحث وباركود وتخفيضات وفواتير للطباعة مع TVA.'], ['مخزون ومشتريات', 'سجل لكل حركة وتكلفة متوسطة تُحسب تلقائيًا.'], ['كريدي الزبائن', 'دين كل زبون وتسديداته في سجل واضح.'], ['أرباح وتقارير', 'المداخيل والربح وأكثر السلع مبيعًا، مع مقارنة بالفترة السابقة.'], ['توقع النفاد', 'متى تنفد كل سلعة وكم يجب أن تطلب منها.'], ['فريق وصلاحيات', 'مالك ومسيّر وبائع، مع سجل للعمليات الحساسة.']],
    hard: 'مشاكل صعبة تم حلها', hardList: ['12 عملية بيع في اللحظة نفسها على 5 قطع: تنجح 5 فقط.', 'انقطاع الإنترنت أثناء البيع لا يسجّل الفاتورة مرتين.', 'المبالغ أعداد صحيحة بالسنتيم، دون أخطاء تقريب عشرية.', 'بيانات كل محل معزولة تمامًا عن غيره.', '28 اختبارًا على SQLite وPostgreSQL، واختبار كامل في المتصفح.'],
    everywhere: 'على الحاسوب والهاتف', everywhereText: 'عربية من اليمين إلى اليسار، وفرنسية وإنجليزية، ومظهر فاتح وداكن. الصور من محل تجريبي ببيانات مولّدة.',
    more: 'مشاريع أخرى', projects: [['فلوس', 'تسيير المصاريف الشخصية مع تصدير CSV.'], ['Shortlink', 'واجهة برمجية لتقصير الروابط وعدّ النقرات.']], contact: 'تواصل معي',
  },
  en: {
    other: 'العربية', title: 'I build complete systems, from database to screen', intro: 'My main project is Mizan, a shop management platform in three languages.', cta: 'Explore Mizan', live: 'Try it live', source: 'Code on GitHub', wake: 'The first visit can take about a minute while the server wakes up.', code: 'Code',
    mizan: 'Mizan: a whole shop on one screen', mizanText: 'It replaces notebooks and spreadsheets: cashiers sell, managers track stock, and owners see their profit.',
    features: [['Point of sale', 'Search, barcodes, discounts and printable invoices with VAT.'], ['Stock and purchases', 'A record of every movement, with automatic average cost.'], ['Customer credit', 'What each customer owes and has paid, in a clear ledger.'], ['Profit and reports', 'Revenue, profit and best sellers, compared with the previous period.'], ['Reorder forecast', 'When each product runs out, and how many to order.'], ['Team and roles', 'Owner, manager and cashier, with a log of sensitive actions.']],
    hard: 'Hard problems, solved', hardList: ['12 simultaneous sales of 5 units: exactly 5 succeed.', 'Losing the connection mid-sale never records the invoice twice.', 'Money is stored as whole centimes, so there are no decimal rounding errors.', 'Each shop’s data is fully isolated from the others.', '28 tests on SQLite and PostgreSQL, plus a full browser test.'],
    everywhere: 'On desktop and phone', everywhereText: 'Right-to-left Arabic, French and English, in light and dark. Screenshots show a demo shop with generated data.',
    more: 'Other projects', projects: [['Flous', 'Personal expense tracker with CSV export.'], ['Shortlink', 'A URL shortener API with click counting.']], contact: 'Get in touch',
  },
};
const MORE = [['flous', 'Python · Flask · SQLite'], ['shortlink', 'Python · FastAPI · SQLite']];

const el = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};
const $ = (selector) => document.querySelector(selector);

function render(lang) {
  const t = TEXT[lang];
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-t]').forEach((n) => { n.textContent = t[n.dataset.t]; });
  document.querySelectorAll('[data-shot]').forEach((n) => { n.src = `media/${n.dataset.shot}-${lang}.webp`; });
  $('#lang').textContent = t.other;
  $('#features').replaceChildren(...t.features.map(([name, text]) => el('article', { className: 'card' }, el('h3', { textContent: name }), el('p', { textContent: text }))));
  $('#hard').replaceChildren(...t.hardList.map((text) => el('li', { textContent: text })));
  $('#more').replaceChildren(...t.projects.map(([name, text], i) => {
    const card = el('article', { className: 'card' }, el('h3', { textContent: name }), el('p', { textContent: text }), el('small', { textContent: MORE[i][1] }));
    if (REPO) card.append(el('a', { href: `${REPO}/${MORE[i][0]}`, textContent: t.code }));
    return card;
  }));
}

let lang = 'ar';
$('#lang').addEventListener('click', () => { lang = lang === 'ar' ? 'en' : 'ar'; render(lang); });
render(lang);
