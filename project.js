import { $, el, icon, start } from './assets/base.js';
import { draw, reveal } from './assets/moves.js';
import { PROJECTS } from './projects.js';

const found = PROJECTS.findIndex((p) => p.id === new URLSearchParams(location.search).get('id')), at = Math.max(0, found), p = PROJECTS[at];
const text = (lang, words) => ({ title: 'benchachourb', ...words, ...p[lang] });
start({
  ar: text('ar', { why2: 'لماذا؟', what: 'ماذا يفعل؟', open: 'جرّبه الآن', store: 'ثبّته في VS Code', code: 'الكود', previous: 'السابق', next: 'التالي' }),
  en: text('en', { why2: 'Why?', what: 'What does it do?', open: 'Try it now', store: 'Install in VS Code', code: 'Code', previous: 'Previous', next: 'Next' }),
}, (t, lang) => {
  const step = (n, label) => { const other = PROJECTS[(at + n + PROJECTS.length) % PROJECTS.length]; return el('a', { className: 'card', href: `project.html?id=${other.id}` }, el('span', { className: 'muted small', textContent: label }), el('b', { textContent: other[lang].name })); };
  const picture = (src) => el('img', { src, alt: `${t.name}: ${t.short}`, width: 1360, height: 850 });
  document.title = `${t.name} — benchachourb`;
  $('meta[name=description]').content = t.short;
  $('#project').replaceChildren(
    el('section', { className: 'top' }, el('div', { className: 'wrap' }, el('h1', {}, icon(p.mark), t.name), el('p', { className: 'lead', textContent: t.short }), el('p', { className: 'tech', dir: 'ltr', textContent: p.tech.replaceAll(' · ', ', ') }),
      el('div', { className: 'row' }, ...(p.open ? [el('a', { className: 'button primary', href: p.open }, icon('open'), t.open)] : []), ...(p.store ? [el('a', { className: 'button primary', href: p.store }, icon('open'), t.store)] : []), el('a', { className: 'button', href: p.code }, icon('code'), t.code)))),
    el('section', { className: 'wrap shot stack' }, p.open ? el('a', { className: 'frame', href: p.open }, picture(p.shot(lang))) : el('div', { className: 'frame' }, picture(p.shot(lang))), (p.more?.(lang) ?? []).map((src) => el('div', { className: 'frame' }, picture(src)))),
    el('section', { className: 'wrap story' }, el('div', {}, el('h2', { textContent: t.why2 }), el('p', { textContent: t.why }), t.note && el('p', { className: 'note', textContent: t.note })), el('div', {}, el('h2', { textContent: t.what }), el('ul', { className: 'ticks' }, t.points.map((x) => el('li', {}, icon('check'), el('span', { textContent: x })))))),
    el('nav', { className: 'wrap steps-nav' }, step(-1, t.previous), step(1, t.next)));
  draw($('.top h1 .icon'));
  reveal(document.querySelectorAll('.story>div'));
}, './');
