// The CV's data: an empty one, an invented example, and a safe way to read saved files.
export const FIELDS = ['name', 'role', 'email', 'phone', 'city', 'link', 'summary', 'skills', 'languages'];
export const LISTS = ['work', 'study'];
const ENTRY = ['title', 'place', 'dates', 'details'];

export const emptyEntry = () => Object.fromEntries(ENTRY.map((k) => [k, '']));
export const emptyCv = () => ({ lang: 'ar', color: '#1d63b8', ...Object.fromEntries(FIELDS.map((k) => [k, ''])), work: [], study: [] });

/** Keep only known fields with the right types, whatever the file contains. */
export function cleanCv(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const cv = emptyCv(), text = (v) => (typeof v === 'string' ? v.slice(0, 5000) : '');
  if (['ar', 'fr', 'en'].includes(raw.lang)) cv.lang = raw.lang;
  if (/^#[0-9a-f]{6}$/i.test(raw.color)) cv.color = raw.color;
  for (const key of FIELDS) cv[key] = text(raw[key]);
  for (const key of LISTS) if (Array.isArray(raw[key])) cv[key] = raw[key].slice(0, 30).map((e) => Object.fromEntries(ENTRY.map((k) => [k, text(e?.[k])])));
  return cv;
}

export const split = (text) => text.split(/[,،\n]/).map((s) => s.trim()).filter(Boolean);

const EXAMPLES = {
  ar: { name: 'سارة نموذج', role: 'مطورة ويب', email: 'sara@example.com', phone: '0000 00 00 00', city: 'الجزائر', link: 'example.com', summary: 'مطورة ويب تحب الواجهات الواضحة والسريعة. هذه سيرة لشخصية خيالية، امسحها واكتب معلوماتك.', skills: 'Python، JavaScript، React، قواعد البيانات، Git', languages: 'العربية، الفرنسية، الإنجليزية',
    work: [{ title: 'مطورة واجهات', place: 'شركة المثال', dates: '2024 - اليوم', details: '• بناء لوحة متابعة للمبيعات\n• تحسين سرعة الموقع' }, { title: 'متدربة', place: 'استوديو تجريبي', dates: '2023', details: '• المساهمة في متجر إلكتروني' }], study: [{ title: 'ليسانس إعلام آلي', place: 'جامعة المثال', dates: '2020 - 2023', details: '' }] },
  en: { name: 'Sara Example', role: 'Web developer', email: 'sara@example.com', phone: '0000 00 00 00', city: 'Algiers', link: 'example.com', summary: 'Web developer who likes clear, fast interfaces. This is an invented person: clear it and write your own details.', skills: 'Python, JavaScript, React, Databases, Git', languages: 'Arabic, French, English',
    work: [{ title: 'Front-end developer', place: 'Example Company', dates: '2024 - today', details: '• Built a sales dashboard\n• Made the website faster' }, { title: 'Intern', place: 'Sample Studio', dates: '2023', details: '• Helped build an online shop' }], study: [{ title: 'BSc in Computer Science', place: 'Example University', dates: '2020 - 2023', details: '' }] },
};
export const exampleCv = (lang) => cleanCv({ ...EXAMPLES[lang], lang });
