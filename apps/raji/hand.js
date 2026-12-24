// Reads handwriting with a vision model at Groq. The photo leaves the phone, so this runs only when the person chooses it, with their own key.
import { inkBox } from '../../assets/image.js';

const URL_ = 'https://api.groq.com/openai/v1/', MODEL = 'qwen/qwen3.8-27b';
const NAMES = { ara: 'Arabic', fra: 'French', eng: 'English' };

export const looksLikeKey = (key) => /^gsk_[A-Za-z0-9]{20,}$/.test(key);

export const requestFor = (picture, language) => ({
  model: MODEL, temperature: 0, max_completion_tokens: 2500, reasoning_effort: 'none',
  messages: [{ role: 'user', content: [
    { type: 'text', text: `Copy the handwritten lesson in this photo exactly as written, line by line. It is in ${language.split('+').map((l) => NAMES[l]).join(' and ')}. Do not translate, explain, correct or complete it. Write [?] in place of a word you cannot read. Reply with the text only, without Markdown. If there is no text, reply with [none].` },
    { type: 'image_url', image_url: { url: picture } }] }],
});

/** The lesson text of a reply, and how many words the model marked as unreadable. */
export function parseReply(reply) {
  const text = String(reply?.choices?.[0]?.message?.content ?? '').replace(/<think>[\s\S]*?<\/think>/g, '').replace(/^```.*$/gm, '').split('\n').map((l) => l.trim()).filter(Boolean).join('\n');
  return { text: text === '[none]' ? '' : text, doubts: text.split('[?]').length - 1, cut: reply?.choices?.[0]?.finish_reason === 'length' };
}

/** Sends one request. Waits and tries again when Groq asks for a short pause. Throws an Error whose message is 'key', 'limit', 'offline' or 'failed'. */
export async function ask(body, key, { fetch = globalThis.fetch, wait = (s) => new Promise((done) => setTimeout(done, s * 1000)), paused = () => {} } = {}) {
  for (let turn = 0; ; turn++) {
    let r;
    try { r = await fetch(`${URL_}chat/completions`, { method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body), referrerPolicy: 'no-referrer' }); } catch { throw new Error('offline'); }
    if (r.ok) return r.json();
    if (r.status === 401 || r.status === 403) throw new Error('key');
    if (r.status !== 429 && r.status < 500) throw new Error('failed');
    const seconds = Number(r.headers.get('retry-after')) || 5;
    if (turn >= 3 || seconds > 60) throw new Error(r.status === 429 ? 'limit' : 'failed');
    paused(Math.ceil(seconds));
    await wait(seconds + 1);
  }
}

/** The writing on the page as a small JPEG. Cropping the empty paper leaves more detail for the letters. */
export async function pictureOf(canvas) {
  const ctx = canvas.getContext('2d'), [x, y, w, h] = inkBox(ctx.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height), k = Math.min(1, 1800 / Math.max(w, h)), out = document.createElement('canvas');
  out.width = Math.max(1, Math.round(w * k)); out.height = Math.max(1, Math.round(h * k));
  out.getContext('2d').drawImage(canvas, x, y, w, h, 0, 0, out.width, out.height);
  return out.toDataURL('image/jpeg', 0.88);
}

/** Same shape as readPhotos. A page that fails after others were read keeps the text already found: { error } marks where it stopped. */
export async function readHandwriting(files, language, key, progress, paused) {
  const { flatten } = await import('./read.js'), out = [];
  for (const [page, file] of files.entries()) {
    progress(page);
    let picture; // colours stay as they are: these models learned from plain photos
    try { picture = await pictureOf(await flatten(file, 'photo')); } catch { out.push({ failed: file.name }); continue; }
    try { out.push(parseReply(await ask(requestFor(picture, language), key, { paused }))); } catch (e) { out.push({ error: e.message }); break; }
  }
  return out;
}
