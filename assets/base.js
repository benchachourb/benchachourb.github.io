// Shared by the home page and every app: elements, saved values, language and theme.
export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key in node && key !== 'list') node[key] = value;
    else if (value !== false && value != null) node.setAttribute(key, value);
  }
  node.append(...children.flat().filter((c) => c != null && c !== false));
  return node;
}
export const $ = (selector) => document.querySelector(selector);

export const store = {
  get(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } },
  set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } },
};

export function download(name, text, type) {
  const link = el('a', { href: URL.createObjectURL(new Blob([text], { type })), download: name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

/** texts: { ar: {...}, en: {...} }. Fills [data-t] elements, then calls render(t, lang) at start and on every change. */
export function start(texts, render, home = '../../') {
  let lang = store.get('lang', 'ar') === 'en' ? 'en' : 'ar';
  let theme = store.get('theme', matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  const langButton = el('button', { type: 'button', onclick: () => { lang = lang === 'ar' ? 'en' : 'ar'; store.set('lang', lang); apply(); } });
  const themeButton = el('button', { type: 'button', onclick: () => { theme = theme === 'dark' ? 'light' : 'dark'; store.set('theme', theme); apply(); } });
  const title = el('strong');
  const back = home && el('a', { href: home });
  $('header.bar').append(title, back || '', langButton, themeButton);
  function apply() {
    const t = texts[lang];
    Object.assign(document.documentElement, { lang, dir: lang === 'ar' ? 'rtl' : 'ltr' });
    document.documentElement.dataset.theme = theme;
    title.textContent = t.title;
    if (home) { document.title = t.title; back.textContent = lang === 'ar' ? 'كل المشاريع' : 'All projects'; }
    langButton.textContent = lang === 'ar' ? 'English' : 'العربية';
    themeButton.textContent = theme === 'dark' ? '☀' : '☾';
    themeButton.setAttribute('aria-label', lang === 'ar' ? 'المظهر' : 'Theme');
    document.querySelectorAll('[data-t]').forEach((n) => { n.textContent = t[n.dataset.t]; });
    document.querySelectorAll('[data-label]').forEach((n) => n.setAttribute('aria-label', t[n.dataset.label]));
    render(t, lang);
  }
  apply();
}
