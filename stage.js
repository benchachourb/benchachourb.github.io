// The movement of the portfolio, in GSAP. The story: a shop opens, sells, and closes.
//   Hero      the awning unrolls, the heading rises word by word, the marker passes, the receipt prints and adds up.
//   Sections  heading first, then its content, always from below. One timeline each, played once.
//   Footer    the awning comes down.
// Then shop3d.js turns the flat shop of the hero into a model.
// One easing for entrances, three durations. Only transform and opacity move. Nothing here runs when the device asks for less motion.
import { gsap, ScrollTrigger } from './assets/gsap.js';

gsap.registerPlugin(ScrollTrigger);
const QUICK = 0.35, NORMAL = 0.6, SLOW = 0.8, OUT = 'power3.out';
const all = (selector, root = document) => [...root.querySelectorAll(selector)];
const calm = matchMedia('(prefers-reduced-motion: reduce)');

/** Draws a line icon as a pen would. */
export function draw(svg) {
  const path = svg?.querySelector('path');
  return calm.matches || !path ? gsap.timeline() : trace(path);
}
function trace(path, vars) {
  const length = path.getTotalLength();
  return gsap.fromTo(path, { strokeDasharray: length, strokeDashoffset: length }, { strokeDashoffset: 0, duration: SLOW, ease: 'power2.inOut', overwrite: true, clearProps: 'strokeDasharray,strokeDashoffset', ...vars });
}

/** Numbers count up to the value they already show. */
function count(nodes) {
  const tl = gsap.timeline();
  for (const node of nodes) {
    const end = Number(node.textContent), state = { value: 0 };
    tl.fromTo(state, { value: 0 }, { value: end, duration: SLOW, ease: 'power2.out', onUpdate: () => { node.textContent = Math.round(state.value); } }, 0);
  }
  return tl;
}

/** Where an entrance starts. What already shows on the first screen does not wait for a scroll. */
const reach = (node, start) => (node.getBoundingClientRect().top < innerHeight ? 'top bottom' : `clamp(${start})`);
/** A timeline that plays once, when its section is reached. */
const scene = (trigger, start = 'top 85%') => gsap.timeline({ defaults: { duration: NORMAL, ease: OUT }, scrollTrigger: { trigger, start: reach(trigger, start), once: true } });
const rise = { y: 28, opacity: 0, clearProps: 'transform,opacity' };

function hero() {
  const strips = all('.shop .awning i');
  return gsap.timeline({ defaults: { duration: NORMAL, ease: OUT } })
    .from(strips, { scaleY: 0, ease: 'back.out(1.5)', stagger: { amount: 0.35 } }, 0)
    .from('.pitch h1 .word > span', { yPercent: 130, duration: SLOW, stagger: 0.08 }, 0.05)
    .from('.shop .frame', { y: 48, opacity: 0, duration: SLOW }, 0.2)
    .from('.pitch > :not(h1), .shop figcaption', { ...rise, y: 16, stagger: 0.07 }, 0.35)
    .fromTo('.pen', { clipPath: document.dir === 'rtl' ? 'inset(-50% 0% -50% 100%)' : 'inset(-50% 100% -50% 0%)' }, { clipPath: 'inset(-50% -5% -50% -5%)', ease: 'power2.inOut', clearProps: 'clipPath' }, 0.65) // in the direction of reading
    .add(count(all('#facts .count')), 0.6)
    .from('.receipt', { yPercent: 100, duration: 1, ease: 'steps(9)' }, 0.8)
    .add(count(all('.receipt .count')), 1.2);
}

/** What scrolls with the reader: the awning rolls up behind them, and each picture settles into its frame. */
function scrubbed() {
  gsap.to('.shop .awning', { scaleY: 0.4, ease: 'none', scrollTrigger: { trigger: '.shop', start: 'top 64px', end: 'bottom 64px', scrub: 0.5 } });
  for (const img of all('.project img')) gsap.from(img, { scale: 1.14, transformOrigin: '50% 0', ease: 'none', scrollTrigger: { trigger: img, start: 'clamp(top bottom)', end: 'clamp(center 55%)', scrub: 0.5 } });
}

/** The cloth gives way under the pointer, and its neighbours follow. */
function cloth() {
  for (const awning of all('.awning')) {
    const strips = [...awning.children];
    strips.forEach((strip, i) => {
      strip.onpointerenter = (event) => {
        if (event.pointerType !== 'mouse') return;
        [[0, 1.16], [1, 1.08], [-1, 1.08]].forEach(([step, scaleY]) => {
          const near = strips[i + step];
          if (near) gsap.timeline({ defaults: { overwrite: 'auto' } }).to(near, { scaleY, duration: 0.15, ease: 'power2.out' }).to(near, { scaleY: 1, duration: 0.7, ease: 'elastic.out(1, 0.45)' });
        });
      };
    });
  }
}

/** The picture of an app turns a little towards the pointer. */
function lean() {
  if (!matchMedia('(hover: hover)').matches) return;
  for (const card of all('.project')) {
    const frame = card.querySelector('.frame');
    gsap.set(frame, { transformPerspective: 900, transformOrigin: '50% 100%' });
    const [x, y, lift] = ['rotationX', 'rotationY', 'y'].map((name) => gsap.quickTo(frame, name, { duration: 0.5, ease: OUT }));
    card.onpointermove = (event) => { const area = card.getBoundingClientRect(); x(((event.clientY - area.y) / area.height - 0.5) * -6); y(((event.clientX - area.x) / area.width - 0.5) * 9); };
    card.onpointerenter = () => { lift(-6); draw(card.querySelector('.icon')); };
    card.onpointerleave = () => { x(0); y(0); lift(1); };
  }
}

/** Rows and cards that arrive together come in together. They are only transparent until then, so the keyboard and screen readers still reach them. */
function arrive(nodes, after = () => {}) {
  if (!nodes.length) return;
  gsap.set(nodes, { y: 40, opacity: 0 });
  ScrollTrigger.batch(nodes, { start: 'clamp(top 98%)', once: true, onEnter: (batch) => {
    gsap.to(batch, { y: 0, opacity: 1, duration: NORMAL, ease: OUT, stagger: 0.08, clearProps: 'transform,opacity' });
    batch.forEach(after);
  } });
}

// The first time everything has its entrance. After a change of language or theme, only what is still below the screen has one.
let opened = false;
function play(build) {
  play.motion?.revert();
  play.motion = gsap.matchMedia();
  const waits = (node) => node && (!opened || node.getBoundingClientRect().top > innerHeight);
  play.motion.add('(prefers-reduced-motion: no-preference)', () => { build(waits); });
  opened = true;
}
document.fonts.ready.then(() => ScrollTrigger.refresh());

/** ready is called when the hero has played. It is never called when the device asks for less motion. */
export function home(ready) {
  play((waits) => {
    if (!opened) hero().eventCallback('onComplete', ready);
    cloth();
    scrubbed();
    lean();
    for (const id of ['projects', 'tools', 'skills']) {
      const title = document.querySelector(`#${id} h2`);
      if (waits(title)) scene(title).from([title, title.nextElementSibling], { ...rise, stagger: 0.08 });
    }
    const drawIcon = (node) => draw(node.querySelector('.icon'));
    arrive(all('.project').filter(waits), drawIcon);
    arrive(all('.index li').filter(waits), drawIcon);
    const stack = document.querySelector('#stack');
    if (waits(stack)) {
      const tl = scene(stack);
      all('.skill').forEach((card, i) => tl.from(card, rise, i * 0.08).from(all('li', card), { scale: 0.6, opacity: 0, duration: QUICK, ease: 'back.out(1.8)', stagger: 0.04, clearProps: 'transform,opacity' }, i * 0.08 + 0.2));
    }
    const about = document.querySelector('#about');
    if (waits(about)) scene(about, 'top 70%').from('#about > div', { ...rise, stagger: 0.1 }).from('#ways li', { ...rise, y: 12, duration: QUICK, stagger: 0.07 }, 0.25);
    const footer = document.querySelector('footer');
    if (waits(footer)) scene(footer, 'top 92%').from('footer .awning i', { scaleY: 0, ease: 'back.out(1.5)', stagger: { amount: 0.4, from: 'center' } }).from('footer .wrap > *', { ...rise, y: 16, stagger: 0.1 }, 0.25);
  });
}

export function project() {
  play((waits) => {
    // The picture is left alone here: it is already moving, from the card that was pressed.
    if (!opened) gsap.timeline({ defaults: { duration: NORMAL, ease: OUT } }).from('.top .wrap > *', { ...rise, y: 16, stagger: 0.07 }).add(draw(document.querySelector('.top h1 .icon')), 0.1);
    for (const part of all('.story > div').filter(waits)) {
      const tl = scene(part, 'top 80%').from(part.children, { ...rise, stagger: 0.08 });
      all('.ticks li', part).forEach((li, i) => tl.from(li, { ...rise, y: 12, duration: QUICK }, 0.15 + i * 0.06).add(trace(li.querySelector('path'), { duration: QUICK }), 0.25 + i * 0.06));
    }
    const steps = document.querySelector('.steps-nav');
    if (waits(steps)) scene(steps, 'top 95%').from(steps.children, { ...rise, stagger: 0.08 });
  });
}

/** Marks the menu entry of the section being read: one at a time, the last one reached. */
export function follow(links) {
  follow.triggers?.forEach((trigger) => trigger.kill());
  const mark = () => {
    const now = follow.triggers.findLastIndex((trigger) => trigger.isActive);
    links.forEach((link, i) => { if (i === now) link.setAttribute('aria-current', 'true'); else link.removeAttribute('aria-current'); });
  };
  follow.triggers = [];
  follow.triggers = links.map((link) => ScrollTrigger.create({ trigger: link.hash, start: 'clamp(top 45%)', end: 'bottom 45%', onToggle: mark }));
  mark();
}
