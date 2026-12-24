// The queue is an append-only log of events. Each event's hash covers every event before it, so a person who
// keeps the hash of their own registration can later prove whether anything before it was changed.
//   ['g', time, id, title, maxMisses]  the list starts
//   ['j', time, name]                  someone joins (their number is the count of joins so far)
//   ['r', time, [numbers]]             a roll call, with the numbers that did not answer
//   ['s' | 'x' | 'b', time, number]    served, left, put back
//   ['h', time, name]                  someone else takes over the list
export const MAX_EVENTS = 3000;
const SEAL_LETTERS = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; // without 0, O, 1 and I

const isTime = (v) => Number.isSafeInteger(v) && v > 0;
const isText = (v, max) => typeof v === 'string' && v.trim() !== '' && v.length <= max;

/** Replays the log and returns the queue. Throws if an event is not possible. */
export function replay(log) {
  const fail = () => { throw new Error('invalid list'); };
  if (!Array.isArray(log) || !log.length || log.length > MAX_EVENTS) fail();
  const q = { people: [], keeper: '', calls: 0 };
  log.forEach((event, i) => {
    if (!Array.isArray(event) || !isTime(event[1])) fail();
    const [type, time, a, b, c] = event, size = { g: 5, j: 3, r: 3, s: 3, x: 3, b: 3, h: 3 }[type];
    if (event.length !== size || (type === 'g') !== (i === 0)) fail();
    const person = Number.isInteger(a) ? q.people[a - 1] : undefined;
    if (type === 'g') {
      if (!/^[\w-]{8,32}$/.test(a) || !isText(b, 80) || ![1, 2, 3].includes(c)) fail();
      Object.assign(q, { id: a, title: b, maxMisses: c, start: time });
    } else if (type === 'j') {
      if (!isText(a, 40)) fail();
      q.people.push({ n: q.people.length + 1, name: a, time, event: i, misses: 0, status: 'waiting' });
    } else if (type === 'r') {
      if (!Array.isArray(a) || new Set(a).size !== a.length || !a.every((n) => q.people[n - 1]?.status === 'waiting')) fail();
      q.calls++;
      for (const p of q.people.filter((x) => x.status === 'waiting')) {
        p.misses = a.includes(p.n) ? p.misses + 1 : 0;
        if (p.misses >= q.maxMisses) p.status = 'absent';
      }
    } else if (type === 'h') {
      if (!isText(a, 40)) fail();
      q.keeper = a;
    } else if (type === 'b') {
      if (!person || person.status === 'waiting') fail();
      Object.assign(person, { status: 'waiting', misses: 0 });
    } else {
      if (person?.status !== 'waiting') fail();
      person.status = type === 's' ? 'served' : 'left';
    }
  });
  return q;
}

export const waiting = (q) => q.people.filter((p) => p.status === 'waiting');
export const ahead = (q, n) => waiting(q).filter((p) => p.n < n).length;

async function next(previous, event) {
  const bytes = new TextEncoder().encode(previous + JSON.stringify(event));
  return [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** hashes[i] covers events 0 to i. Pass the hashes already known to compute only the new ones. */
export async function chain(log, known = []) {
  const hashes = known.slice(0, log.length);
  for (let i = hashes.length; i < log.length; i++) hashes.push(await next(hashes[i - 1] ?? '', log[i]));
  return hashes;
}

/** 40 bits of a hash as 8 characters, easy to read aloud or copy on paper. */
export function seal(hash) {
  let bits = BigInt(`0x${hash.slice(0, 10)}`), out = '';
  for (let i = 0; i < 8; i++) { out = SEAL_LETTERS[Number(bits & 31n)] + out; bits >>= 5n; }
  return `${out.slice(0, 4)}-${out.slice(4)}`;
}

export const newLog = (id, title, maxMisses, time) => [['g', time, id, title.trim().slice(0, 80), maxMisses]];

export function ticketFor(q, hashes, n) {
  const p = q.people[n - 1];
  return { id: q.id, title: q.title, n, name: p.name, time: p.time, event: p.event, hash: hashes[p.event] };
}

export function cleanTicket(t) {
  const ok = t && /^[\w-]{8,32}$/.test(t.id) && isText(t.title, 80) && isText(t.name, 40) && Number.isInteger(t.n) && t.n > 0 && isTime(t.time)
    && Number.isInteger(t.event) && t.event > 0 && t.event < MAX_EVENTS && /^[0-9a-f]{64}$/.test(t.hash);
  return ok ? { id: t.id, title: t.title, n: t.n, name: t.name, time: t.time, event: t.event, hash: t.hash } : null;
}

/** 'same': nothing up to the ticket changed. 'older': this copy stops before the ticket. 'changed': it was rewritten. */
export function checkTicket(ticket, hashes) {
  if (hashes.length <= ticket.event) return 'older';
  return hashes[ticket.event] === ticket.hash ? 'same' : 'changed';
}

/** Compares a copy already on this phone with a new one. `at` is the first event that differs. */
export function compare(mine, theirs) {
  const length = Math.min(mine.length, theirs.length);
  for (let at = 0; at < length; at++) if (mine[at] !== theirs[at]) return { result: 'changed', at };
  return { result: theirs.length > mine.length ? 'newer' : theirs.length < mine.length ? 'older' : 'same', at: -1 };
}

// ---- Links. The data sits after the # of the address, which browsers never send to a server.
const toBase64 = (bytes) => btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join('')).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
const fromBase64 = (text) => Uint8Array.from(atob(text.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0));

async function through(bytes, transform, limit = 1e6) {
  const reader = new Blob([bytes]).stream().pipeThrough(transform).getReader(), parts = [];
  for (let size = 0; ;) {
    const { done, value } = await reader.read();
    if (done) return new Uint8Array(await new Blob(parts).arrayBuffer());
    size += value.length;
    if (size > limit) { await reader.cancel(); throw new Error('too large'); }
    parts.push(value);
  }
}

export async function pack(value) {
  const bytes = new TextEncoder().encode(JSON.stringify(value));
  if (typeof CompressionStream === 'undefined') return `0${toBase64(bytes)}`;
  const small = await through(bytes, new CompressionStream('deflate-raw'));
  return small.length < bytes.length ? `1${toBase64(small)}` : `0${toBase64(bytes)}`;
}

export async function unpack(text) {
  if (text.length > 400000) throw new Error('too large');
  let bytes = fromBase64(text.slice(1));
  if (text[0] === '1') bytes = await through(bytes, new DecompressionStream('deflate-raw'));
  else if (text[0] !== '0') throw new Error('unknown format');
  return JSON.parse(new TextDecoder().decode(bytes));
}
