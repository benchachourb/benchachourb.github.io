import { $, el, start, store } from '../../assets/base.js';
import { ahead, chain, checkTicket, cleanTicket, compare, newLog, replay, seal, ticketFor, waiting } from './queue.js';
import { pack, unpack } from '../../assets/pack.js';
import { qrcode } from './qrcode.js';

const TEXTS = {
  ar: {
    title: 'الدالة', heading: 'طابور ينظّمه المنتظرون بأنفسهم', intro: 'بدل ورقة الأسماء أمام القنصلية أو المستشفى أو الإدارة: هاتف واحد يحمل القائمة، ولكل شخص رقم وختم. إذا أضاف أحد اسمًا قبلك، انكشف.',
    newList: 'قائمة جديدة', place: 'أين الانتظار؟', placeHint: 'مثال: القنصلية، صباح الأحد', rule: 'من يغيب عن المناداة', rules: ['يخرج بعد غياب واحد', 'يخرج بعد غيابين متتاليين', 'يخرج بعد 3 غيابات متتالية'], create: 'ابدأ القائمة',
    lists: 'قوائمي', tickets: 'أدواري', mine: 'أنا أحملها', copy: 'نسخة للاطلاع', forget: 'حذف من هاتفي', sureForget: 'هل تريد حذفها من هذا الهاتف؟', sureForgetMine: 'أنت من يحمل هذه القائمة. إذا حذفتها ولم تشاركها، ضاعت على الجميع. هل تحذفها؟',
    how: 'كيف تعمل؟', steps: ['يفتح أول الواصلين قائمة ويسجل الأسماء حسب الوصول.', 'كل شخص يصوّر رمز دوره بكاميرا هاتفه، أو يكتب رقمه وختمه على ورقة.', 'من حين لآخر تُنادى الأسماء، ومن يغيب يخرج حسب القاعدة المتفق عليها.', 'يمكن لأي شخص طلب القائمة في أي وقت، وهاتفه يقارنها بختمه.'],
    limits: 'ما الذي لا تضمنه؟', limitsList: ['القائمة اتفاق بين المنتظرين، ولا تلزم الإدارة بشيء.', 'الختم يكشف تغيير ما سُجّل قبلك، ولا يمنع تسجيل أسماء وهمية قبل وصولك. المناداة هي التي تكشفها.', 'لا تُحدَّث القوائم وحدها بين الهواتف: اطلب آخر نسخة عندما تريد التحقق.', 'رابط القائمة يحتوي على الأسماء. اكتب الاسم الأول فقط، ولا تنشره للعموم.', 'يجب فتح الصفحة مرة واحدة مع إنترنت، ثم تعمل بدونه.'],
    name: 'اسم الواصل الجديد', add: 'سجّل', call: 'مناداة', share: 'مشاركة القائمة', home: 'الرئيسية', nextUp: 'الدور الآن', served: 'دخل', left: 'انسحب', back: 'إرجاع', ticket: 'رمز الدور', waitingNow: 'ينتظرون', empty: 'القائمة فارغة. سجّل أول الواصلين.', nobody: 'لا أحد ينتظر',
    status: { waiting: 'ينتظر', served: 'دخل', left: 'انسحب', absent: 'خرج لغيابه' }, misses: 'غياب', finished: 'خرجوا من الطابور', undo: 'تراجع غير ممكن: كل خطوة تبقى في السجل، ويمكن إرجاع أي شخص إلى رقمه.',
    callTitle: 'المناداة', callHelp: 'نادِ الأسماء وأزل العلامة عمّن لم يجب.', callSave: 'حفظ المناداة', cancel: 'إلغاء', absentCount: 'غائبون',
    scan: 'يصوّر صاحب الدور هذا الرمز بكاميرا هاتفه', noPhone: 'بلا هاتف ذكي؟ اكتب له الرقم والختم على ورقة.', sealWord: 'الختم', close: 'إغلاق', copyLink: 'نسخ الرابط', copied: 'نُسخ', send: 'إرسال', shareHelp: 'من يفتح هذه القائمة يرى الأسماء والترتيب، ويتحقق هاتفه من ختمه.', tooBig: 'القائمة طويلة على رمز واحد. أرسل الرابط.', give: 'سلّمت القائمة لشخص آخر', giveSure: 'سيتوقف هذا الهاتف عن التعديل. تأكد أولًا أن الشخص الآخر فتح القائمة وضغط «أحمل القائمة الآن».',
    yourTurn: 'دورك', registered: 'سُجّلت على الساعة', before: 'قبلك الآن', ticketHelp: 'احتفظ بهذه الصفحة. للتحقق أو لمعرفة موقعك، افتح رابط القائمة أو رمزها من هاتف حاملها.', see: 'عرض القائمة',
    okTitle: 'القائمة سليمة', okText: 'لم يتغير أي شيء قبل دورك منذ تسجيلك.', badTitle: 'انتبه: القائمة تغيّرت', badText: 'ما سُجّل قبلك ليس كما كان. هذه ليست القائمة التي سُجّلت فيها.', oldTitle: 'نسخة قديمة', oldText: 'هذه النسخة أقدم مما في هاتفك. اطلب آخر نسخة.', conflictText: 'هذه القائمة تخالف النسخة المحفوظة في هاتفك، فأبقينا نسختك. أول اختلاف:', was: 'كان', now: 'صار', updated: 'آخر تغيير', noTicket: 'ليس لديك دور محفوظ في هذه القائمة. قارن ختمك المكتوب بالختم الذي بجانب اسمك.',
    take: 'أحمل القائمة الآن', takeHelp: 'فقط إذا اتفقتم أن تتسلمها. يُسجَّل اسمك للجميع.', yourName: 'اسمك', keeper: 'يحملها الآن', log: 'السجل الكامل', badLink: 'هذا الرابط غير صالح أو ناقص.', storage: 'تعذر الحفظ في هذا المتصفح. لا تغلق الصفحة وشارك القائمة الآن.', full: 'بلغت القائمة حدها الأقصى.',
    events: { g: (e) => `بدأت القائمة: ${e[3]}`, j: (e, n) => `سُجّل ${n}. ${e[2]}`, r: (e) => `مناداة، الغائبون: ${e[2].join('، ') || 'لا أحد'}`, s: (e) => `دخل رقم ${e[2]}`, x: (e) => `انسحب رقم ${e[2]}`, b: (e) => `أُرجع رقم ${e[2]}`, h: (e) => `استلم القائمة ${e[2]}` },
  },
  en: {
    title: 'Dala', heading: 'A queue run by the people who wait', intro: 'Instead of a paper list outside the consulate, hospital or office: one phone keeps the list, and everyone gets a number and a seal. If someone is slipped in ahead of you, it shows.',
    newList: 'New list', place: 'Where are you waiting?', placeHint: 'Example: consulate, Sunday morning', rule: 'If someone misses the roll call', rules: ['Out after 1 miss', 'Out after 2 misses in a row', 'Out after 3 misses in a row'], create: 'Start the list',
    lists: 'My lists', tickets: 'My turns', mine: 'I keep it', copy: 'Copy to read', forget: 'Remove from my phone', sureForget: 'Remove this from your phone?', sureForgetMine: 'You are the one keeping this list. If you have not shared it, it is lost for everyone. Remove it?',
    how: 'How does it work?', steps: ['The first person to arrive starts a list and adds names in order of arrival.', 'Each person scans their code with their phone camera, or writes their number and seal on paper.', 'Names are called from time to time. Whoever misses is out, following the agreed rule.', 'Anyone can ask for the list at any time, and their phone compares it with their seal.'],
    limits: 'What does it not guarantee?', limitsList: ['The list is an agreement between the people waiting. The office does not have to follow it.', 'The seal shows changes to what was written before you. It does not stop fake names added before you came: the roll call does.', 'Phones do not update each other: ask for the latest copy when you want to check.', 'The list link contains the names. Use first names only and do not post it publicly.', 'Open the page once with a connection. After that it works offline.'],
    name: 'Name of the new arrival', add: 'Add', call: 'Roll call', share: 'Share the list', home: 'Home', nextUp: 'Next', served: 'Went in', left: 'Left', back: 'Put back', ticket: 'Turn code', waitingNow: 'waiting', empty: 'The list is empty. Add the first arrival.', nobody: 'Nobody is waiting',
    status: { waiting: 'Waiting', served: 'Went in', left: 'Left', absent: 'Out: missed the call' }, misses: 'missed', finished: 'No longer in the queue', undo: 'Nothing is erased: every step stays in the record, and anyone can be put back at their number.',
    callTitle: 'Roll call', callHelp: 'Call the names and untick whoever does not answer.', callSave: 'Save the roll call', cancel: 'Cancel', absentCount: 'absent',
    scan: 'The person scans this code with their phone camera', noPhone: 'No smartphone? Write the number and seal on paper for them.', sealWord: 'Seal', close: 'Close', copyLink: 'Copy link', copied: 'Copied', send: 'Send', shareHelp: 'Whoever opens this list sees the names and order, and their phone checks their seal.', tooBig: 'The list is too long for one code. Send the link.', give: 'I handed the list to someone else', giveSure: 'This phone will stop editing. First make sure the other person opened the list and pressed “I keep the list now”.',
    yourTurn: 'Your turn', registered: 'Added at', before: 'Ahead of you now', ticketHelp: 'Keep this page. To check it or see your position, open the list link or code from the phone that keeps the list.', see: 'See the list',
    okTitle: 'The list is intact', okText: 'Nothing before your turn has changed since you were added.', badTitle: 'Careful: the list was changed', badText: 'What was written before you is not what it was. This is not the list you joined.', oldTitle: 'Older copy', oldText: 'This copy is older than the one on your phone. Ask for the latest.', conflictText: 'This list contradicts the copy saved on your phone, so we kept yours. First difference:', was: 'Was', now: 'Now', updated: 'Last change', noTicket: 'You have no saved turn in this list. Compare the seal you wrote down with the one next to your name.',
    take: 'I keep the list now', takeHelp: 'Only if you all agreed. Your name is recorded for everyone.', yourName: 'Your name', keeper: 'Kept by', log: 'Full record', badLink: 'This link is not valid or is incomplete.', storage: 'This browser could not save. Keep the page open and share the list now.', full: 'The list has reached its limit.',
    events: { g: (e) => `List started: ${e[3]}`, j: (e, n) => `Added ${n}. ${e[2]}`, r: (e) => `Roll call, absent: ${e[2].join(', ') || 'nobody'}`, s: (e) => `Number ${e[2]} went in`, x: (e) => `Number ${e[2]} left`, b: (e) => `Number ${e[2]} put back`, h: (e) => `${e[2]} took over the list` },
  },
};

let t, lang, view = { page: 'home' }, message = null, call = null, saveFailed = false, busy = Promise.resolve();
const lists = {}, tickets = {}; // lists[id] = { log, hashes, mine, q }

const time = (ms) => new Intl.DateTimeFormat(lang === 'ar' ? 'ar-DZ-u-nu-latn' : 'en-GB', { hour: '2-digit', minute: '2-digit', ...(new Date(ms).toDateString() !== new Date().toDateString() && { day: 'numeric', month: 'short' }) }).format(ms);
const button = (text, onclick, className = '') => el('button', { type: 'button', textContent: text, onclick, className });
const linkFor = (kind, data) => `${location.origin}${location.pathname}#${kind}=${data}`;
const notice = (kind, title, ...body) => el('div', { className: `notice ${kind}`, role: 'status' }, el('strong', { textContent: title }), ...body);

function save() {
  const kept = Object.fromEntries(Object.entries(lists).map(([id, l]) => [id, { log: l.log, mine: l.mine }]));
  saveFailed = !store.set('dala', { lists: kept, tickets });
}
async function load() {
  const saved = store.get('dala', {});
  for (const [id, l] of Object.entries(saved.lists ?? {})) try { lists[id] = { log: l.log, mine: l.mine === true, q: replay(l.log), hashes: await chain(l.log) }; } catch { /* skip a damaged list */ }
  for (const raw of Object.values(saved.tickets ?? {})) { const x = cleanTicket(raw); if (x) tickets[x.id] = x; }
}

/** All changes go through here, one after the other. */
function add(id, ...event) {
  busy = busy.then(async () => {
    const list = lists[id], log = [...list.log, event];
    let q;
    try { q = replay(log); } catch { if (log.length > 3000) alert(t.full); return; }
    Object.assign(list, { log, q, hashes: await chain(log, list.hashes) });
    save(); render();
  });
  return busy;
}

// ---- Opening a link
async function openLink() {
  const [, kind, data] = /^#([tl])=(.+)$/.exec(location.hash) ?? [];
  if (!kind) return;
  history.replaceState(null, '', location.pathname); // the names should not stay in the address bar
  message = null; call = null;
  if ($('#dialog').open) $('#dialog').close();
  try {
    const value = await unpack(data);
    if (kind === 't') {
      const ticket = cleanTicket(value);
      if (!ticket) throw new Error('bad ticket');
      const old = tickets[ticket.id];
      if (old && old.hash !== ticket.hash && !confirm(`${old.n}. ${old.name} ← ${ticket.n}. ${ticket.name}`)) { view = { page: 'ticket', id: old.id }; return; }
      tickets[ticket.id] = ticket;
      view = { page: 'ticket', id: ticket.id };
    } else receive(value, replay(value), await chain(value));
    save();
  } catch { message = { kind: 'bad' }; view = { page: 'home' }; }
}

function receive(log, q, hashes) {
  const list = lists[q.id], ticket = tickets[q.id];
  view = { page: 'list', id: q.id };
  if (list) {
    const { result, at } = compare(list.hashes, hashes);
    if (result === 'changed') { message = { kind: 'conflict', was: line(list.log, at), now: line(log, at) }; return; }
    if (result === 'older') { message = { kind: 'older' }; return; }
    // Somebody else took over after us: stop editing here, or there would be two different lists.
    if (result === 'newer') Object.assign(list, { log, q, hashes, mine: list.mine && !log.slice(list.log.length).some((e) => e[0] === 'h') });
  } else if (ticket && checkTicket(ticket, hashes) !== 'same') {
    message = { kind: checkTicket(ticket, hashes) === 'older' ? 'older' : 'changed' };
    view = { page: 'list', id: q.id, shown: { log, q, hashes, mine: false } }; // shown but not saved
  } else lists[q.id] = { log, q, hashes, mine: false };
}

const line = (log, at) => t.events[log[at][0]](log[at], log.slice(0, at + 1).filter((e) => e[0] === 'j').length);

// ---- QR and sharing
function qr(text) {
  try {
    const code = qrcode(0, text.length <= 400 ? 'M' : 'L'); // short codes can afford more error correction
    code.addData(text); code.make();
    const size = code.getModuleCount(), ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'), path = document.createElementNS(ns, 'path');
    let d = '';
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (code.isDark(y, x)) d += `M${x + 4} ${y + 4}h1v1h-1z`;
    svg.setAttribute('viewBox', `0 0 ${size + 8} ${size + 8}`); svg.setAttribute('shape-rendering', 'crispEdges'); path.setAttribute('d', d); svg.append(path);
    return el('div', { className: 'qr', role: 'img', 'aria-label': 'QR' }, svg);
  } catch { return null; }
}

function showLink(title, link, ...extra) {
  const copy = button(t.copyLink, async () => { try { await navigator.clipboard.writeText(link); copy.textContent = t.copied; } catch { prompt(t.copyLink, link); } });
  // Phones struggle with very dense codes, so long lists are sent as a link only.
  const image = link.length <= 800 ? qr(link) : null;
  $('#dialog').replaceChildren(el('div', { className: 'stack' }, el('h2', { textContent: title }), image ?? el('p', { className: 'notice', textContent: t.tooBig }), ...extra,
    el('div', { className: 'row' }, navigator.share && button(t.send, () => { navigator.share({ url: link }).catch(() => {}); }, 'primary'), copy, button(t.close, () => $('#dialog').close()))));
  $('#dialog').showModal();
}

async function showTicket(list, n) {
  const ticket = ticketFor(list.q, list.hashes, n);
  showLink(`${n}. ${ticket.name}`, linkFor('t', await pack(ticket)), el('p', { textContent: t.scan }), el('p', {}, `${t.sealWord}: `, el('span', { className: 'seal', textContent: seal(ticket.hash) })), el('p', { className: 'muted small', textContent: t.noPhone }));
}
async function shareList(list) {
  showLink(t.share, linkFor('l', await pack(list.log)), el('p', { textContent: t.shareHelp }), list.mine && list.log.length > 1 && button(t.give, () => { if (confirm(t.giveSure)) { list.mine = false; save(); $('#dialog').close(); render(); } }));
}

// ---- Pages
function home() {
  const rule = el('select', {}, t.rules.map((text, i) => el('option', { value: i + 1, textContent: text, selected: i === 1 })));
  const title = el('input', { required: true, maxLength: 80, placeholder: t.placeHint });
  const forget = (group, id, question) => button(t.forget, () => { if (confirm(question)) { delete group[id]; save(); render(); } });
  const item = (name, detail, open, remove) => el('div', { className: 'row between' }, el('div', {}, el('b', { textContent: name, dir: 'auto' }), el('p', { className: 'muted small', textContent: detail })), el('div', { className: 'row' }, button(t.see, open, 'primary'), remove));
  return [
    el('div', {}, el('h1', { textContent: t.heading }), el('p', { className: 'lead muted', textContent: t.intro })),
    message && notice('alert', t.badLink),
    Object.keys(tickets).length > 0 && el('section', { className: 'card stack' }, el('h2', { textContent: t.tickets }), Object.values(tickets).map((x) => item(`${x.n}. ${x.name}`, x.title, () => go({ page: 'ticket', id: x.id }), forget(tickets, x.id, t.sureForget)))),
    Object.keys(lists).length > 0 && el('section', { className: 'card stack' }, el('h2', { textContent: t.lists }), Object.values(lists).map((l) => item(l.q.title, `${l.mine ? t.mine : t.copy} · ${waiting(l.q).length} ${t.waitingNow}`, () => go({ page: 'list', id: l.q.id }), forget(lists, l.q.id, l.mine ? t.sureForgetMine : t.sureForget)))),
    el('form', { className: 'card create', onsubmit: async (e) => {
      e.preventDefault();
      if (!title.value.trim()) return;
      const id = [...crypto.getRandomValues(new Uint8Array(8))].map((b) => b.toString(16).padStart(2, '0')).join(''), log = newLog(id, title.value, Number(rule.value), Date.now());
      lists[id] = { log, mine: true, q: replay(log), hashes: await chain(log) };
      void navigator.storage?.persist?.();
      save(); go({ page: 'list', id });
    } }, el('h2', { textContent: t.newList }), el('label', { className: 'field' }, el('span', { textContent: t.place }), title), el('label', { className: 'field' }, el('span', { textContent: t.rule }), rule), el('button', { className: 'primary', textContent: t.create })),
    el('section', { className: 'card' }, el('h2', { textContent: t.how }), el('ol', { className: 'steps' }, t.steps.map((s) => el('li', { textContent: s }))), el('details', {}, el('summary', { textContent: t.limits }), el('ul', { className: 'steps' }, t.limitsList.map((s) => el('li', { textContent: s }))))),
  ];
}

function ticketPage(x) {
  const list = lists[x.id], check = list && checkTicket(x, list.hashes), person = check === 'same' && list.q.people[x.n - 1];
  return [
    el('section', { className: 'card ticket' }, el('p', { textContent: x.title, dir: 'auto' }), el('p', { className: 'muted', textContent: t.yourTurn }), el('div', { className: 'number', textContent: x.n }), el('h2', { textContent: x.name, dir: 'auto' }), el('div', { className: 'seal', textContent: seal(x.hash) }),
      el('p', { className: 'muted small', textContent: `${t.registered} ${time(x.time)}` }),
      person && el('p', { className: 'lead' }, person.status === 'waiting' ? `${t.before}: ` : '', el('b', { textContent: person.status === 'waiting' ? ahead(list.q, x.n) : t.status[person.status] }), el('span', { className: 'muted small', textContent: ` (${t.updated}: ${time(list.log.at(-1)[1])})` }))),
    check === 'changed' && notice('alert', t.badTitle, el('p', { textContent: t.badText })),
    el('p', { className: 'muted', textContent: t.ticketHelp }),
    el('div', { className: 'row' }, list && button(t.see, () => go({ page: 'list', id: x.id }), 'primary'), button(t.home, () => go({ page: 'home' }))),
  ];
}

function verdict(list) {
  const x = tickets[list.q.id];
  if (message?.kind === 'conflict') return notice('alert', t.badTitle, el('p', { textContent: t.conflictText }), el('p', {}, `${t.was}: `, el('b', { textContent: message.was })), el('p', {}, `${t.now}: `, el('b', { textContent: message.now })));
  const check = x && checkTicket(x, list.hashes);
  if (message?.kind === 'changed' || check === 'changed') return notice('alert', t.badTitle, el('p', { textContent: t.badText }));
  if (message?.kind === 'older' || check === 'older') return notice('', t.oldTitle, el('p', { textContent: t.oldText }));
  if (check === 'same') return notice('good', `✓ ${t.okTitle}`, el('p', { textContent: t.okText }), list.q.people[x.n - 1].status === 'waiting' && el('p', {}, `${t.before}: `, el('b', { textContent: ahead(list.q, x.n) })));
  return !list.mine && el('p', { className: 'muted', textContent: t.noTicket });
}

function personRow(list, p) {
  const me = tickets[list.q.id]?.n === p.n && checkTicket(tickets[list.q.id], list.hashes) === 'same', live = p.status === 'waiting', id = list.q.id;
  return el('li', { className: `person ${live ? '' : 'gone'} ${me ? 'me' : ''}` }, el('b', { textContent: p.n }),
    el('div', {}, el('p', {}, el('b', { textContent: p.name, dir: 'auto' })), el('p', { className: 'muted small' }, el('span', { className: 'seal', textContent: seal(list.hashes[p.event]) }), ` · ${time(p.time)}`, !live && ` · ${t.status[p.status]}`, live && p.misses > 0 && el('span', { className: 'bad', textContent: ` · ${t.misses} ${p.misses}/${list.q.maxMisses}` }))),
    list.mine && el('div', { className: 'row' }, live ? [button(t.ticket, () => void showTicket(list, p.n)), button(t.left, () => void add(id, 'x', Date.now(), p.n))] : button(t.back, () => void add(id, 'b', Date.now(), p.n))));
}

function callPage(list) {
  const people = waiting(list.q), count = el('b', { textContent: call.size });
  return [el('h1', { textContent: t.callTitle }), el('p', { className: 'muted', textContent: t.callHelp }),
    el('ul', { className: 'people' }, people.map((p) => el('li', {}, el('label', { className: 'person' }, el('b', { textContent: p.n }), el('span', { textContent: p.name, dir: 'auto' }), el('input', { type: 'checkbox', checked: !call.has(p.n), onchange: (e) => { if (e.target.checked) call.delete(p.n); else call.add(p.n); count.textContent = call.size; } }))))),
    el('div', { className: 'row' }, button(t.callSave, () => { const missing = people.map((p) => p.n).filter((n) => call.has(n)); call = null; void add(list.q.id, 'r', Date.now(), missing); }, 'primary'), button(t.cancel, () => { call = null; render(); }), el('span', { className: 'muted' }, `${t.absentCount}: `, count))];
}

function listPage(list) {
  const { q, mine } = list, live = waiting(q), gone = q.people.filter((p) => p.status !== 'waiting');
  if (mine && call) return callPage(list);
  const name = el('input', { id: 'name', required: true, maxLength: 40, placeholder: t.name, 'aria-label': t.name, autocomplete: 'off' }), keeper = el('input', { required: true, maxLength: 40, placeholder: t.yourName, 'aria-label': t.yourName });
  return [
    el('div', { className: 'row between' }, el('div', {}, el('h1', { textContent: q.title, dir: 'auto' }), el('p', { className: 'muted small', textContent: `${live.length} ${t.waitingNow} · ${t.updated}: ${time(list.log.at(-1)[1])}${q.keeper ? ` · ${t.keeper}: ${q.keeper}` : ''} · ${t.rules[q.maxMisses - 1]}` })), el('div', { className: 'row' }, !view.shown && button(t.share, () => void shareList(list), 'primary'), button(t.home, () => go({ page: 'home' })))),
    saveFailed && notice('alert', t.storage),
    verdict(list),
    mine && el('form', { className: 'add', onsubmit: async (e) => { e.preventDefault(); const text = name.value.trim(); if (!text) return; name.value = ''; await add(q.id, 'j', Date.now(), text); $('#name')?.focus(); } }, name, el('button', { className: 'primary', textContent: t.add })),
    live.length > 0 && el('div', { className: 'next' }, el('div', {}, el('span', { textContent: t.nextUp }), el('br'), el('strong', { textContent: `${live[0].n}. ${live[0].name}`, dir: 'auto' })), mine && el('div', { className: 'row' }, button(t.served, () => void add(q.id, 's', Date.now(), live[0].n), 'primary'))),
    mine && live.length > 0 && el('div', { className: 'row' }, button(t.call, () => { call = new Set(); render(); })),
    live.length ? el('ol', { className: 'people' }, live.map((p) => personRow(list, p))) : el('p', { className: 'muted', textContent: q.people.length ? t.nobody : t.empty }),
    gone.length > 0 && el('details', {}, el('summary', { textContent: `${t.finished} (${gone.length})` }), el('ol', { className: 'people' }, gone.map((p) => personRow(list, p))), el('p', { className: 'muted small', textContent: t.undo })),
    !mine && !view.shown && !message && el('details', { className: 'card' }, el('summary', { textContent: t.take }), el('p', { className: 'muted small', textContent: t.takeHelp }), el('form', { className: 'add', onsubmit: (e) => { e.preventDefault(); if (!keeper.value.trim()) return; list.mine = true; void add(q.id, 'h', Date.now(), keeper.value.trim()); } }, keeper, el('button', { className: 'primary', textContent: t.take }))),
    el('details', {}, el('summary', { textContent: t.log }), el('ol', { className: 'log' }, list.log.map((e, i) => el('li', {}, `${time(e[1])} · ${line(list.log, i)} `, el('span', { className: 'seal muted', textContent: seal(list.hashes[i]) }))))),
  ];
}

function go(next) { view = next; message = null; call = null; render(); scrollTo(0, 0); }

function render() {
  const list = view.shown ?? lists[view.id], ticket = tickets[view.id];
  const content = view.page === 'list' && list ? listPage(list) : view.page === 'ticket' && ticket ? ticketPage(ticket) : home();
  $('#app').replaceChildren(...content.flat().filter(Boolean));
}

addEventListener('hashchange', async () => { await openLink(); render(); });
// Another tab of this app changed the list: load its version instead of overwriting it.
addEventListener('storage', async (e) => { if (e.key === 'dala') { for (const group of [lists, tickets]) for (const id of Object.keys(group)) delete group[id]; await load(); render(); } });
start(TEXTS, (texts, l) => { t = texts; lang = l; if (view.page !== 'loading') render(); });
await load();
await openLink();
render();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
