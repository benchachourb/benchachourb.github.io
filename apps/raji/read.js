// Reads the text of a printed page from a photo, inside the browser. The engine (about 5 to 8 MB) loads on first use.
import { clean, findCorners, sheetSize, straighten } from '../../assets/image.js';
import { joinLines } from './study.js';

const WHOLE = [[0, 0], [1, 0], [1, 1], [0, 1]], FOLDER = new URL('ocr/', import.meta.url).href;

async function flatten(file) {
  const bitmap = await createImageBitmap(file), k = Math.min(1, 2600 / Math.max(bitmap.width, bitmap.height)), canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * k); canvas.height = Math.round(bitmap.height * k);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height); bitmap.close();
  const { data, width, height } = ctx.getImageData(0, 0, canvas.width, canvas.height), corners = findCorners(data, width, height) ?? WHOLE, [w, h] = sheetSize(corners, width, height, 2400);
  canvas.width = w; canvas.height = h;
  ctx.putImageData(new ImageData(clean(straighten(data, width, height, corners, w, h), w, h, 'scan'), w, h), 0, 0);
  return canvas;
}

/** language: 'ara', 'fra', 'eng' or two joined by '+'. progress(page, share) runs often. Returns [{ text, confidence }], or { failed } for a file that is not a picture. */
export async function readPhotos(files, language, progress) {
  const { default: Tesseract } = await import('./ocr/tesseract.esm.min.js');
  let page = 0;
  const worker = await Tesseract.createWorker(language.split('+'), 1, { workerPath: `${FOLDER}worker.min.js`, corePath: `${FOLDER}tesseract-core-simd-lstm.wasm.js`, langPath: FOLDER.slice(0, -1), workerBlobURL: false, gzip: true, logger: (m) => progress(page, m.status === 'recognizing text' ? m.progress : 0) });
  const out = [];
  try {
    for (const file of files) {
      progress(page, 0);
      let picture;
      try { picture = await flatten(file); } catch { out.push({ failed: file.name }); page++; continue; }
      const { data } = await worker.recognize(picture, {}, { text: true, blocks: true });
      const blocks = (data.blocks ?? []).map((b) => joinLines(b.paragraphs.flatMap((p) => p.lines).map((l) => ({ text: l.text, x0: l.bbox.x0, x1: l.bbox.x1 })), picture.width));
      out.push({ text: blocks.filter(Boolean).join('\n'), confidence: data.confidence });
      page++;
    }
  } finally { await worker.terminate(); }
  return out;
}
