// A small scene for the card of each app: what it does, acted out in a few seconds.
// Every scene is drawn as it ends. play(tl, gsap) adds the way there to a paused timeline (see perform in stage.js).
// To add one: a function here with the id of the project, and its styles at the end of home.css.
import { el, icon } from './assets/base.js';

const div = (className, ...children) => el('div', { className }, ...children);
const span = (className, textContent) => el('span', { className, textContent });
const line = (width = '100%') => el('i', { className: 'line', style: `width:${width}` });
const all = (root, selector) => [...root.querySelectorAll(selector)];
const START = 'left', END = 'right';
/** The side from which the page is read. */
const from = (lang) => (lang === 'ar' ? END : START);
/** Runs write on every step of the timeline, and now: what it shows is also right when the scene starts again. */
function follow(tl, write) {
  const all = (tl.data ??= []);
  all.push(write);
  tl.eventCallback('onUpdate', () => all.forEach((one) => one()));
  write();
}
function counter(tl, node, a, b, write, vars, at) {
  const state = { n: a };
  tl.fromTo(state, { n: a }, { n: b, ease: 'power1.inOut', ...vars }, at);
  follow(tl, () => { node.textContent = write(state.n); });
}

const DEMOS = {
  /** Photos taken in a hurry are straightened, cleaned, and become one file under the limit. */
  milaffi(lang) {
    const t = lang === 'ar' ? ['الحد الأقصى', 'حجم الملف'] : ['Limit', 'File size'], mb = (n) => `${n.toFixed(1)} MB`;
    const sheets = [2, 1, 0].map((i) => el('div', { className: 'sheet', style: `--i:${i}` }, line(), line(), line(), line(), line('70%'), div('stamp'), div('shade')));
    const value = el('span', { className: 'num', dir: 'ltr', textContent: mb(1.9) }), bar = el('i'), pdf = span('pdf', 'PDF');
    const node = div('', div('pile', ...sheets, pdf), div('size', span('muted', t[1]), value, div('gauge', bar), el('span', { className: 'small' }, `${t[0]}: `, el('b', { dir: 'ltr', textContent: '2 MB' }))));
    return { node, play(tl) {
      const shades = all(node, '.shade');
      tl.fromTo(sheets, { x: (i) => [-34, 6, 26][i], y: (i) => [10, -14, 12][i], rotation: (i) => [-13, 7, 17][i] }, { x: 0, y: 0, rotation: 0, duration: 0.7, stagger: 0.18, ease: 'power3.inOut' }, 0.5)
        .fromTo(shades, { opacity: 1 }, { opacity: 0, duration: 0.5, stagger: 0.18 }, 0.9)
        .fromTo(pdf, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.4, ease: 'back.out(2)' }, 1.75)
        .fromTo(bar, { scaleX: 0.96, backgroundColor: 'var(--bad)' }, { scaleX: 0.19, duration: 1.3, ease: 'power2.inOut' }, 1.5)
        .to(bar, { backgroundColor: 'var(--good)', duration: 0.2 }, 2.55);
      counter(tl, value, 9.6, 1.9, mb, { duration: 1.3, ease: 'power2.inOut' }, 1.5);
    } };
  },

  /** An answer is remembered because the card comes back, later each time. The intervals are those of SM-2. */
  raji(lang) {
    const t = lang === 'ar' ? ['ما هو البِت؟', 'أصغر وحدة معلومات: 0 أو 1', 'اليوم', 'بعد يوم', 'بعد 6 أيام'] : ['What is a bit?', 'The smallest unit of data: 0 or 1', 'Today', 'In 1 day', 'In 6 days'];
    const pen = el('i'), answer = div('answer', pen, el('span', { textContent: t[1] }));
    const node = div('', div('ask', t[0]), answer, div('days', ...t.slice(2).map((day) => el('span', {}, el('i', {}, icon('check')), day))));
    return { node, play(tl) {
      tl.fromTo(node.querySelector('.ask'), { opacity: 0, y: 14 }, { opacity: 1, y: 0 }, 0.1)
        .fromTo(answer.lastChild, { opacity: 0 }, { opacity: 1, duration: 0.3 }, 1)
        .fromTo(pen, { scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: 'power2.inOut' }, 1);
      all(node, '.days span').forEach((day, i) => tl.fromTo(day, { opacity: 0.35 }, { opacity: 1, duration: 0.2 }, 1.8 + i * 0.5).fromTo(day.firstChild, { scale: 0.4 }, { scale: 1, duration: 0.45, ease: 'back.out(2.5)' }, 1.8 + i * 0.5));
    } };
  },

  /** Someone adds a friend in the middle of the queue. Every seal after that point stops matching. */
  dala(lang) {
    const t = lang === 'ar' ? ['أمين', 'كريم', 'سارة', 'يوسف', 'تغيّر الترتيب ابتداءً من رقم 2'] : ['Amine', 'Karim', 'Sara', 'Youcef', 'The order changed from number 2'];
    const CROSS = 'M7 7l10 10M17 7L7 17', seals = ['QU7M-BGHR', '????-????', 'FZMX-XZ6K', 'KDVJ-3QU6'], kinds = ['', 'cheat', 'broken', 'broken'];
    const rows = kinds.map((kind, i) => div(`turn ${kind}`, el('b', { className: 'num', textContent: i + 1 }), el('span', { textContent: t[i] }), el('code', { dir: 'ltr', textContent: seals[i] }), icon(kind ? CROSS : 'check')));
    const alarm = div('alarm', icon('shield'), t[4]), node = div('', ...rows, alarm);
    return { node, play(tl) {
      const late = rows.slice(2), away = lang === 'ar' ? -60 : 60, sign = (row, ok) => { row.classList.toggle('broken', !ok); row.querySelector('.icon path').setAttribute('d', ok ? 'M5 12.5l4.5 4.5L19 7.5' : CROSS); };
      const number = (n) => late.forEach((row, i) => { row.firstChild.textContent = i + n; });
      // The state follows the playhead, so playing again starts from an honest queue.
      const state = { broken: 0 }, show = () => { late.forEach((row, i) => sign(row, state.broken < i + 1)); number(state.broken > 0.01 ? 3 : 2); };
      tl.fromTo(late, { y: -48 }, { y: 0, duration: 0.45, ease: 'power3.inOut' }, 1)
        .fromTo(rows[1], { opacity: 0, x: away }, { opacity: 1, x: 0 }, 1.15)
        .fromTo(state, { broken: 0 }, { broken: 2, duration: 0.7, ease: 'none' }, 1.3)
        .fromTo(alarm, { opacity: 0, y: 10 }, { opacity: 1, y: 0 }, 2.2)
        .fromTo(rows[1], { x: 0 }, { keyframes: { x: [0, -6, 6, -4, 0] }, duration: 0.4, ease: 'none', immediateRender: false }, 2.2);
      follow(tl, show);
    } };
  },

  /** The lines of a file become a chart. The totals are those of the sample file of the app. */
  bayan(lang) {
    const names = lang === 'ar' ? ['حاسوب', 'هاتف', 'طابعة', 'سماعات'] : ['Laptop', 'Phone', 'Printer', 'Headset'], totals = [28097888, 18496307, 5243935, 1424610], write = (n) => Math.round(n).toLocaleString('en-US');
    const rows = names.map((name, i) => div('datum', el('b', { textContent: name }), div('rail', el('i', { style: `--w:${(totals[i] / totals[0]) * 100}%` })), el('span', { className: 'num', dir: 'ltr', textContent: write(totals[i]) }), el('code', { textContent: `2026-0${i + 1}-1${i};\u2068${name}\u2069;${[84000, 52500, 18900, 3200][i]};${[2, 1, 4, 6][i]}` })));
    const node = div('', ...rows);
    return { node, play(tl) {
      rows.forEach((row, i) => {
        const at = 0.9 + i * 0.12, [name, rail, number, code] = row.children;
        tl.fromTo(code, { opacity: 1, y: 0 }, { opacity: 0, y: -8, duration: 0.3, ease: 'power2.in' }, at - 0.25)
          .fromTo([name, number], { opacity: 0 }, { opacity: 1, duration: 0.3 }, at)
          .fromTo(rail.firstChild, { scaleX: 0 }, { scaleX: 1, duration: 0.9 }, at);
        counter(tl, number, 0, totals[i], write, { duration: 0.9, ease: 'power3.out' }, at);
      });
    } };
  },

  /** One CV, three languages, each in its own direction. The scene ends in the language of the page. */
  sira(lang) {
    const words = { ar: ['ع', 'سارة نموذج', 'مطورة ويب', 'نبذة', 'الخبرة المهنية'], fr: ['FR', 'Sara Exemple', 'Développeuse web', 'Profil', 'Expérience'], en: ['EN', 'Sara Example', 'Web developer', 'Profile', 'Experience'] };
    const tabs = {}, pages = {};
    for (const [key, [tab, name, job, one, two]] of Object.entries(words)) {
      tabs[key] = span(key === lang ? 'on' : '', tab);
      pages[key] = el('div', { dir: key === 'ar' ? 'rtl' : 'ltr', style: key === lang ? '' : 'opacity:0' }, span('name', name), el('span', { textContent: job }), el('hr'), span('head', one), line(), line('80%'), span('head', two), line('92%'), line('60%'));
    }
    const node = div('', div('tongues', ...Object.values(tabs)), div('a4', ...Object.values(pages)));
    return { node, play(tl) {
      const order = [...Object.keys(words).filter((key) => key !== lang), lang];
      order.forEach((key, i) => {
        const at = i * 1.25, hidden = from(key) === START ? 'inset(0% 100% 0% 0%)' : 'inset(0% 0% 0% 100%)';
        for (const other of order) tl.set(tabs[other], { attr: { class: other === key ? 'on' : '' } }, at);
        if (i) tl.to(pages[order[i - 1]], { opacity: 0, duration: 0.2 }, at);
        tl.set(pages[key], { opacity: 1 }, at + 0.2).fromTo([...pages[key].children], { clipPath: hidden }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.35, stagger: 0.05, ease: 'power1.inOut' }, at + 0.2);
      });
    } };
  },

  /** A real A* search on a small map: the cells in the order it checks them, then the way it found. */
  masar(lang) {
    const COLS = 20, ROWS = 14, begin = [3, 8], goal = [16, 6], same = (a, b) => a[0] === b[0] && a[1] === b[1];
    const wall = (x, y) => (x === 7 && y > 2 && y < 12) || (x === 12 && y < 10 && y > 3) || (y === 3 && x > 11 && x < 15);
    const id = ([x, y]) => y * COLS + x, far = ([x, y]) => Math.abs(x - goal[0]) + Math.abs(y - goal[1]);
    const cost = new Map([[id(begin), 0]]), parent = new Map(), open = [begin], seen = new Set(), checked = [];
    while (open.length) {
      open.sort((a, b) => cost.get(id(a)) + far(a) - cost.get(id(b)) - far(b) || far(a) - far(b));
      const cell = open.shift();
      if (seen.has(id(cell))) continue;
      seen.add(id(cell)); checked.push(cell);
      if (same(cell, goal)) break;
      for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
        const next = [cell[0] + dx, cell[1] + dy], g = cost.get(id(cell)) + 1;
        if (next[0] < 0 || next[1] < 0 || next[0] >= COLS || next[1] >= ROWS || wall(...next) || g >= (cost.get(id(next)) ?? Infinity)) continue;
        cost.set(id(next), g); parent.set(id(next), cell); open.push(next);
      }
    }
    const way = [];
    for (let cell = parent.get(id(goal)); cell && !same(cell, begin); cell = parent.get(id(cell))) way.unshift(cell);
    const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${COLS} ${ROWS}`); svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    const square = ([x, y], fill, size = 0.94) => { const rect = document.createElementNS(NS, 'rect'), gap = (1 - size) / 2; for (const [k, v] of Object.entries({ x: x + gap, y: y + gap, width: size, height: size, rx: 0.12 })) rect.setAttribute(k, v); rect.style.fill = fill; svg.append(rect); return rect; };
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) square([x, y], wall(x, y) ? 'var(--text)' : 'var(--soft)').style.opacity = wall(x, y) ? 0.85 : 0.45;
    const waves = checked.slice(1, -1).map((cell) => square(cell, 'color-mix(in srgb, var(--brand) 38%, var(--surface))')), steps = way.map((cell) => square(cell, '#d9512c', 0.6));
    square(begin, 'var(--brand)', 0.94); square(goal, 'var(--bad)', 0.94);
    const text = lang === 'ar' ? (n) => `A* فحصت ${Math.round(n)} خلية` : (n) => `A* checked ${Math.round(n)} cells`, tally = span('tally num', text(checked.length)), node = div('', svg, tally);
    return { node, play(tl) {
      tl.fromTo(waves, { opacity: 0, scale: 0.3, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: 0.3, stagger: { amount: 1.7 } }, 0.3)
        .fromTo(steps, { opacity: 0, scale: 0, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(2)', stagger: { amount: 0.7 } }, 2.3);
      counter(tl, tally, 1, checked.length, text, { duration: 1.9, ease: 'none' }, 0.3);
    } };
  },

  /** A task is finished, and the next one starts. */
  lawha(lang) {
    const t = lang === 'ar' ? ['للإنجاز', 'قيد العمل', 'منجزة', 'كتابة الاختبارات', 'تصميم الصفحة الرئيسية', 'تجهيز الشعار', 'عادية', 'مهمة', 'تمّت'] : ['To do', 'In progress', 'Done', 'Write the tests', 'Design the home page', 'Prepare the logo', 'Normal', 'High', 'Finished'];
    const tick = icon('check'), tasks = [0, 1, 2].map((i) => div('task', el('span', { textContent: t[3 + i] }), el('small', {}, i === 2 ? tick : '', t[6 + i])));
    const counts = [0, 1, 2].map(() => span('num', '1')), columns = tasks.map((task, i) => div('column', el('b', {}, t[i], counts[i]), task)), node = div('', ...columns);
    return { node, play(tl) {
      const [, design, logo] = tasks, step = () => columns[0].offsetLeft - columns[1].offsetLeft, down = () => design.offsetHeight + 12, state = { stage: 0 };
      const show = () => { [[2, 1, 0], [1, 1, 1]][state.stage > 0.5 ? 1 : 0].forEach((n, i) => { counts[i].textContent = n; }); };
      const carry = (task, x, y, at) => tl.set(task, { zIndex: 2 }, at).fromTo(task, { x, y }, { x: 0, y: 0, duration: 0.8, ease: 'power2.inOut' }, at).fromTo(task, { rotation: 0, scale: 1 }, { keyframes: { rotation: [0, -2.5, -2.5, 0], scale: [1, 1.04, 1.04, 1] }, duration: 0.8, ease: 'none' }, at);
      carry(logo, step, 0, 0.6);
      tl.fromTo(tick, { scale: 0 }, { scale: 1, duration: 0.4, ease: 'back.out(3)' }, 1.4);
      carry(design, step, down, 1.7);
      tl.fromTo(state, { stage: 0 }, { stage: 1, duration: 1.1, ease: 'none' }, 1.2);
      follow(tl, show);
    } };
  },
};

export function demo(id, lang) {
  const show = DEMOS[id](lang);
  show.node.className = `demo demo-${id}`;
  return show;
}
