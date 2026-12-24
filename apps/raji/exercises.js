// Makes exercises for first-year computer science, with a new set of numbers each time. No page code here, so it can be tested with Node.
// An exercise: { ask, show, kind, answer, options?, steps: [[text, ...lines]] }. Texts are { ar, en }; `x` inside a text is a formula.
// A line is a string, { pre, m, post } for a matrix or a table, or { code }.
import { at, bitsOf, complex, derive, down, factorial, frac, gcd, inside, int, linear, nonzero, pick, poly, readBoolean, show, shuffle, simplest, termText, up } from './maths.js';
import { plainDigits } from './study.js';

const T = (ar, en) => ({ ar, en }), range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i), BASE = { 2: '₂', 8: '₈', 10: '₁₀', 16: '₁₆' };
const base = (n, b) => n.toString(b).toUpperCase(), group = (s, n = 4) => s.replace(new RegExp(`\\B(?=(.{${n}})+$)`, 'g'), ' ');

/* ---------- Structure machine ---------- */
function toBase(r, level) {
  const b = level === 1 ? 2 : pick(r, level === 2 ? [2, 8, 16] : [8, 16]), n = int(r, ...[[10, 63], [64, 255], [300, 4000]][level - 1]), rows = [];
  for (let k = n; k; k = Math.floor(k / b)) rows.push([k, Math.floor(k / b), base(k % b, b)]);
  return { ask: T(`حوّل العدد من الأساس 10 إلى الأساس ${b}.`, `Convert the number from base 10 to base ${b}.`), show: [`(${n})₁₀ = ( ? )${BASE[b]}`], kind: 'digits', answer: base(n, b),
    steps: [[T(`اقسم على ${b} حتى يصبح الحاصل 0. الأعمدة: العدد، الحاصل، الباقي.`, `Divide by ${b} until the quotient is 0. Columns: number, quotient, remainder.`), { m: rows, table: true }], [T('اقرأ البواقي من الأسفل إلى الأعلى.', 'Read the remainders from bottom to top.'), `(${n})₁₀ = (${base(n, b)})${BASE[b]}`]] };
}
function fromBase(r, level) {
  const b = level === 1 ? 2 : pick(r, level === 2 ? [2, 8, 16] : [8, 16]), n = int(r, ...[[9, 63], [64, 255], [300, 4000]][level - 1]), d = [...base(n, b)], v = d.map((c) => parseInt(c, b)), top = d.length - 1;
  return { ask: T(`حوّل العدد من الأساس ${b} إلى الأساس 10.`, `Convert the number from base ${b} to base 10.`), show: [`(${d.join('')})${BASE[b]} = ( ? )₁₀`], kind: 'number', answer: String(n),
    steps: [[T(`اضرب كل رقم في قوة ${b} حسب رتبته، ثم اجمع.`, `Multiply each digit by the power of ${b} for its place, then add.`), v.map((x, i) => `${x}×${b}${up(top - i)}`).join(' + '), `= ${v.map((x, i) => x * b ** (top - i)).join(' + ')} = ${n}`]] };
}
function binHex(r, level) {
  const b = level === 1 ? 16 : pick(r, [8, 16]), width = b === 16 ? 4 : 3, n = int(r, ...[[20, 255], [256, 4095], [4096, 65535]][level - 1]), bin = base(n, 2), other = base(n, b), back = r() < 0.5, table = [[...other], [...other].map((c) => base(parseInt(c, b), 2).padStart(width, '0'))];
  return { ask: T(`حوّل مباشرة دون المرور بالأساس 10.`, 'Convert directly, without going through base 10.'), show: [back ? `(${other})${BASE[b]} = ( ? )₂` : `(${group(bin, width)})₂ = ( ? )${BASE[b]}`], kind: 'digits', answer: back ? bin : other,
    steps: [[T(`كل رقم في الأساس ${b} يقابل ${width} بتات، لأن \`${b} = 2${up(width)}\`. ابدأ التجميع من اليمين.`, `Each base ${b} digit matches ${width} bits, because \`${b} = 2${up(width)}\`. Group from the right.`), { m: table, table: true }]] };
}
function codes(r, level) {
  const code = level === 1 ? 'bcd' : pick(r, ['bcd', 'gray', 'xs3']);
  if (code === 'gray') {
    const n = int(r, ...(level === 2 ? [5, 31] : [40, 255])), bin = base(n, 2), gray = base(n ^ (n >> 1), 2);
    return { ask: T('أعط الشفرة المنعكسة (code de Gray) لهذا العدد الثنائي.', 'Give the Gray code (reflected binary) of this binary number.'), show: [`(${bin})₂`], kind: 'digits', answer: gray, steps: [[T('انقل البت الأول كما هو. ثم كل بت هو XOR بين البت المقابل والبت الذي على يساره.', 'Copy the first bit. Then each bit is the XOR of the bit and the one on its left.'), bin, `${' '.repeat(1)}${gray}`]] };
  }
  const n = int(r, ...[[10, 99], [100, 999], [1000, 9999]][level - 1]), add = code === 'xs3' ? 3 : 0, d = [...String(n)], out = d.map((c) => base(Number(c) + add, 2).padStart(4, '0'));
  return { ask: add ? T('أعط ترميز هذا العدد العشري في الشفرة بزيادة 3 (code excédent 3).', 'Give the excess-3 code of this decimal number.') : T('أعط ترميز هذا العدد في الشفرة DCB (BCD).', 'Give the BCD code of this number.'), show: [String(n)], kind: 'bits', answer: out.join(''),
    steps: [[add ? T('أضف 3 إلى كل رقم عشري، ثم اكتبه على 4 بتات.', 'Add 3 to each decimal digit, then write it on 4 bits.') : T('اكتب كل رقم عشري وحده على 4 بتات.', 'Write each decimal digit alone on 4 bits.'), { m: [d, out], table: true }]] };
}
function negative(r, level) {
  const width = level === 3 ? 16 : 8, n = int(r, ...[[1, 60], [20, 127], [300, 20000]][level - 1]), type = level === 1 ? 'c2' : pick(r, ['sva', 'c1', 'c2']), plain = base(n, 2).padStart(width, '0'), flip = [...plain].map((b) => 1 - b).join(''), two = base(2 ** width - n, 2).padStart(width, '0');
  const name = { sva: T('بالإشارة والقيمة المطلقة (signe et valeur absolue)', 'in sign and magnitude'), c1: T('في المتمم إلى 1 (complément à 1)', 'in one’s complement'), c2: T('في المتمم إلى 2 (complément à 2)', 'in two’s complement') }[type];
  const steps = [[T(`اكتب ${n} على ${width} بت.`, `Write ${n} on ${width} bits.`), group(plain)]];
  if (type === 'sva') steps.push([T('بت الإشارة على اليسار يصبح 1 لأن العدد سالب.', 'The sign bit on the left becomes 1 because the number is negative.'), group(`1${plain.slice(1)}`)]);
  else steps.push([T('اعكس كل البتات (المتمم إلى 1).', 'Flip every bit (one’s complement).'), group(flip)]);
  if (type === 'c2') steps.push([T('أضف 1.', 'Add 1.'), group(two)]);
  return { ask: T(`مثّل هذا العدد على ${width} بت ${name.ar}.`, `Write this number on ${width} bits ${name.en}.`), show: [show(-n)], kind: 'bits', answer: { sva: `1${plain.slice(1)}`, c1: flip, c2: two }[type], steps };
}
function decode(r, level) {
  const width = level === 1 ? 4 : 8, half = 2 ** (width - 1), n = level === 3 ? -int(r, 20, half) : int(r, -half, half - 1), raw = base((n + 2 ** width) % 2 ** width, 2).padStart(width, '0'), v = parseInt(raw, 2);
  return { ask: T(`هذا عدد بالمتمم إلى 2 على ${width} بت. ما قيمته في الأساس 10؟`, `This is a two’s complement number on ${width} bits. What is its value in base 10?`), show: [group(raw)], kind: 'number', answer: String(n),
    steps: n < 0 ? [[T('البت الأول 1، فالعدد سالب. احسب قيمته كعدد دون إشارة.', 'The first bit is 1, so the number is negative. Find its unsigned value.'), `(${raw})₂ = ${v}`], [T(`اطرح \`2${up(width)}\`.`, `Subtract \`2${up(width)}\`.`), `${v} − ${2 ** width} = ${show(n)}`]] : [[T('البت الأول 0، فالعدد موجب ويُقرأ مباشرة.', 'The first bit is 0, so the number is positive and is read directly.'), `(${raw})₂ = ${n}`]] };
}
function binaryMaths(r, level) {
  const top = [15, 127, 1023][level - 1], a = int(r, Math.ceil(top / 3), top), b = int(r, 2, a - 1), op = level === 1 ? '+' : pick(r, level === 2 ? ['+', '−'] : ['−', '×']), c = op === '×' ? int(r, 3, 15) : b, n = op === '+' ? a + c : op === '−' ? a - c : a * c;
  const w = Math.max(base(a, 2).length, base(c, 2).length, base(n, 2).length), row = (x) => base(x, 2).padStart(w, ' ');
  const how = { '+': T('اجمع من اليمين: `1 + 1 = 10`، فتكتب 0 وتحتفظ بـ 1.', 'Add from the right: `1 + 1 = 10`, so write 0 and carry 1.'), '−': T('اطرح من اليمين: `0 − 1` يعطي 1 مع استلاف 1 من الرتبة التالية.', 'Subtract from the right: `0 − 1` gives 1 and borrows 1 from the next place.'), '×': T('اضرب في كل بت مع الإزاحة إلى اليسار، ثم اجمع.', 'Multiply by each bit, shifting left, then add.') }[op];
  const middle = op === '×' ? [...base(c, 2)].reverse().map((bit, i) => (bit === '1' ? base(a * 2 ** i, 2).padStart(w, ' ') : '')).filter(Boolean) : [];
  return { ask: T('احسب في الأساس 2.', 'Calculate in base 2.'), show: [{ code: T(`  ${row(a)}\n${op} ${row(c)}`, `  ${row(a)}\n${op} ${row(c)}`) }], kind: 'digits', answer: base(n, 2), steps: [[how, ...(middle.length ? [{ code: T(middle.join('\n'), middle.join('\n')) }] : []), { code: T(`  ${row(a)}\n${op} ${row(c)}\n= ${row(n)}`, `  ${row(a)}\n${op} ${row(c)}\n= ${row(n)}`) }], [T('تحقق في الأساس 10.', 'Check in base 10.'), `${a} ${op} ${c} = ${n}`]] };
}
function ieee(r, level) {
  const eighths = [4, 2, 1][level - 1], v = (int(r, 1, [15, 63, 255][level - 1]) + (int(r, 0, 8 / eighths - 1) * eighths) / 8) * (r() < 0.5 ? -1 : 1), size = Math.abs(v), e = Math.floor(Math.log2(size)), bin = size.toString(2), mantissa = (size / 2 ** e).toString(2).slice(2).padEnd(23, '0'), sign = v < 0 ? '1' : '0', exp = base(e + 127, 2).padStart(8, '0'), all = sign + exp + mantissa, hex = base(parseInt(all, 2), 16).padStart(8, '0');
  return { ask: T('مثّل هذا العدد بمعيار IEEE 754 على 32 بت، وأعط النتيجة في الأساس 16.', 'Write this number in 32-bit IEEE 754 and give the result in base 16.'), show: [show(v)], kind: 'digits', answer: hex,
    steps: [[T(`الإشارة: العدد ${v < 0 ? 'سالب' : 'موجب'}.`, `Sign: the number is ${v < 0 ? 'negative' : 'positive'}.`), `S = ${sign}`], [T('اكتب القيمة المطلقة في الأساس 2، ثم على الشكل `1,M × 2ᵉ`.', 'Write the absolute value in base 2, then as `1.M × 2ᵉ`.'), `${size} = (${bin})₂ = (${(size / 2 ** e).toString(2)})₂ × 2${up(e)}`], [T('الأس المنحاز: أضف 127.', 'Biased exponent: add 127.'), `E = ${show(e)} + 127 = ${e + 127} = (${exp})₂`], [T('الجزء العشري M على 23 بت.', 'Mantissa M on 23 bits.'), `M = ${mantissa}`], [T('اجمع 32 بت وحوّل كل 4 بتات.', 'Put the 32 bits together and convert every 4 bits.'), group(all), `= ${hex}`]] };
}
function boole(r, level) {
  const width = level === 3 ? 4 : 3, names = [...'ABCD'].slice(0, width), total = 2 ** width;
  let ones, best;
  do { ones = range(0, total - 1).filter(() => r() < 0.5); best = ones.length && ones.length < total ? simplest(ones, width) : null; } while (!best || (level === 1 ? best.size > 3 : best.size < 3 || best.size > 8));
  const answer = best.terms.map((t) => termText(t, names)).join(' + '), gray = ['00', '01', '11', '10'], side = width === 3 ? ['0', '1'] : gray;
  const map = [[`${names.slice(0, width - 2).join('')} \\ ${names.slice(-2).join('')}`, ...gray], ...side.map((s) => [s, ...gray.map((g) => (ones.includes(parseInt(s + g, 2)) ? 1 : 0))])];
  return { ask: T(`بسّط الدالة إلى أقصر مجموع جداءات. \`A\` هو البت الأعلى وزنًا، و\`Σ\` تعطي الأسطر التي فيها \`F = 1\`.`, `Simplify to the shortest sum of products. \`A\` is the most significant bit, and \`Σ\` lists the rows where \`F = 1\`.`), show: [`F(${names.join(', ')}) = Σ(${ones.join(', ')})`], kind: 'boolean', names, ones, size: best.size, answer,
    steps: [[T('ارسم جدول كارنو (Karnaugh).', 'Draw the Karnaugh map.'), { m: map, table: true }], [T('جمّع الواحدات المتجاورة في أكبر مجموعات من 1 أو 2 أو 4 أو 8. كل مجموعة تعطي جداءً من المتغيرات التي لا تتغير فيها.', 'Group neighbouring ones in the largest blocks of 1, 2, 4 or 8. Each block gives the product of the variables that do not change in it.'), ...best.terms.map((t) => `${termText(t, names)} → ${ones.filter((n) => bitsOf(n, width).every((b, i) => t[i] === '-' || Number(t[i]) === b)).join(', ')}`), `F = ${answer}`]] };
}

/* ---------- Algorithmique ---------- */
const code = (fr, en) => ({ code: T(fr.join('\n'), en.join('\n')) });
function loop(r, level) {
  const n = int(r, 3, level === 1 ? 5 : 6), a = int(r, 0, 5), k = int(r, 2, 4), odd = level === 3, rows = [];
  let s = a;
  const mul = level > 1;
  for (let i = 1; i <= n; i++) { if (odd && i % 2 === 0) s -= i; else s += mul ? k * i : i; rows.push([i, show(s)]); }
  const body = mul ? `s ← s + ${k} * i` : 's ← s + i';
  return { ask: T('ما قيمة `s` بعد تنفيذ هذه الخوارزمية؟', 'What is the value of `s` after this algorithm runs?'), kind: 'number', answer: String(s),
    show: [odd ? code([`s ← ${a}`, `pour i de 1 à ${n} faire`, '  si i mod 2 = 0 alors', '    s ← s − i', '  sinon', `    ${body}`, '  fin si', 'fin pour'], [`s ← ${a}`, `for i from 1 to ${n} do`, '  if i mod 2 = 0 then', '    s ← s − i', '  else', `    ${body}`, '  end if', 'end for']) : code([`s ← ${a}`, `pour i de 1 à ${n} faire`, `  ${body}`, 'fin pour'], [`s ← ${a}`, `for i from 1 to ${n} do`, `  ${body}`, 'end for'])],
    steps: [[T(`نفّذ باليد. قبل الحلقة \`s = ${a}\`، ثم بعد كل دورة:`, `Run it by hand. Before the loop \`s = ${a}\`, then after each turn:`), { m: [['i', 's'], ...rows], table: true }]] };
}
function whileLoop(r, level) {
  const rows = [];
  if (level === 1) {
    const x = int(r, 20, 60), d = int(r, 3, 9); let a = x, q = 0; while (a >= d) { a -= d; q++; rows.push([a, q]); }
    return { ask: T('ما قيمة `q` في النهاية؟', 'What is the final value of `q`?'), show: [code([`a ← ${x}`, 'q ← 0', `tant que a ≥ ${d} faire`, `  a ← a − ${d}`, '  q ← q + 1', 'fin tant que'], [`a ← ${x}`, 'q ← 0', `while a ≥ ${d} do`, `  a ← a − ${d}`, '  q ← q + 1', 'end while'])], kind: 'number', answer: String(q), steps: [[T('تتبّع القيم بعد كل دورة.', 'Follow the values after each turn.'), { m: [['a', 'q'], ...rows], table: true }], [T('الخوارزمية تحسب حاصل القسمة الصحيحة.', 'The algorithm computes the integer quotient.'), `${x} div ${d} = ${q}`]] };
  }
  if (level === 2) {
    const x = int(r, 123, 9876); let n = x, s = 0; while (n > 0) { s += n % 10; n = Math.floor(n / 10); rows.push([n, s]); }
    return { ask: T('ما قيمة `s` في النهاية؟', 'What is the final value of `s`?'), show: [code([`n ← ${x}`, 's ← 0', 'tant que n > 0 faire', '  s ← s + (n mod 10)', '  n ← n div 10', 'fin tant que'], [`n ← ${x}`, 's ← 0', 'while n > 0 do', '  s ← s + (n mod 10)', '  n ← n div 10', 'end while'])], kind: 'number', answer: String(s), steps: [[T('`n mod 10` هو رقم الآحاد، و`n div 10` يحذفه.', '`n mod 10` is the last digit, and `n div 10` removes it.'), { m: [['n', 's'], ...rows], table: true }]] };
  }
  const g = int(r, 2, 9), k = int(r, 5, 12), x = g * k, y = g * int(r, 2, k - 1); let a = x, b = y; while (b) { [a, b] = [b, a % b]; rows.push([a, b]); }
  return { ask: T('ما قيمة `a` في النهاية؟', 'What is the final value of `a`?'), show: [code([`a ← ${x}`, `b ← ${y}`, 'tant que b ≠ 0 faire', '  t ← a mod b', '  a ← b', '  b ← t', 'fin tant que'], [`a ← ${x}`, `b ← ${y}`, 'while b ≠ 0 do', '  t ← a mod b', '  a ← b', '  b ← t', 'end while'])], kind: 'number', answer: String(a), steps: [[T('تتبّع القيم بعد كل دورة.', 'Follow the values after each turn.'), { m: [['a', 'b'], ...rows], table: true }], [T('هذه خوارزمية إقليدس، فالنتيجة هي القاسم المشترك الأكبر.', 'This is Euclid’s algorithm, so the result is the greatest common divisor.'), `PGCD(${x}, ${y}) = ${a}`]] };
}
function nested(r, level) {
  const n = int(r, 4, 9), m = int(r, 3, 8), triangle = level > 1, strict = level === 3 && r() < 0.5, from = triangle ? (strict ? 'i + 1' : 'i') : '1', end = triangle ? n : m, count = !triangle ? n * m : strict ? (n * (n - 1)) / 2 : (n * (n + 1)) / 2;
  const each = range(1, n).map((i) => (triangle ? n - i + (strict ? 0 : 1) : m));
  return { ask: T('كم مرة يُنفَّذ السطر `c ← c + 1`؟', 'How many times does `c ← c + 1` run?'), show: [code(['c ← 0', `pour i de 1 à ${n} faire`, `  pour j de ${from} à ${end} faire`, '    c ← c + 1', '  fin pour', 'fin pour'], ['c ← 0', `for i from 1 to ${n} do`, `  for j from ${from} to ${end} do`, '    c ← c + 1', '  end for', 'end for'])], kind: 'number', answer: String(count),
    steps: [[T('احسب عدد دورات الحلقة الداخلية لكل قيمة من `i`، ثم اجمع.', 'Count the turns of the inner loop for each `i`, then add.'), `${each.join(' + ')} = ${count}`]] };
}
function recursion(r, level) {
  const n = int(r, 4, level === 3 ? 7 : 6), a = int(r, 1, 4), b = int(r, 2, 3), two = level === 3, f = [];
  if (two) { f[0] = a; f[1] = b; for (let i = 2; i <= n; i++) f[i] = f[i - 1] + f[i - 2]; } else { f[0] = a; for (let i = 1; i <= n; i++) f[i] = level === 1 ? f[i - 1] + b : b * f[i - 1] + i; }
  const rule = two ? 'f(n − 1) + f(n − 2)' : level === 1 ? `f(n − 1) + ${b}` : `${b} * f(n − 1) + n`;
  const stop = two ? [[`  si n = 0 alors retourner ${a}`, `  si n = 1 alors retourner ${b}`], [`  if n = 0 then return ${a}`, `  if n = 1 then return ${b}`]] : [[`  si n = 0 alors retourner ${a}`], [`  if n = 0 then return ${a}`]];
  return { ask: T(`ما نتيجة النداء \`f(${n})\`؟`, `What does the call \`f(${n})\` return?`), show: [code(['fonction f(n : entier) : entier', ...stop[0], `  retourner ${rule}`, 'fin'], ['function f(n : integer) : integer', ...stop[1], `  return ${rule}`, 'end'])], kind: 'number', answer: String(f[n]),
    steps: [[T('انزل حتى شرط التوقف، ثم اصعد من القيم الصغيرة.', 'Go down to the stopping case, then climb from the small values.'), { m: [['n', ...f.keys()], ['f(n)', ...f]], table: true }]] };
}
function sorting(r, level) {
  const type = level === 1 ? 'bubble' : pick(r, ['bubble', 'select', 'insert']), size = [4, 5, 6][level - 1], passes = level === 1 ? 1 : 2, a = shuffle(r, range(1, 20)).slice(0, size), first = [...a], rows = [[...a]];
  for (let p = 0; p < passes; p++) {
    if (type === 'bubble') for (let i = 0; i < size - 1 - p; i++) { if (a[i] > a[i + 1]) [a[i], a[i + 1]] = [a[i + 1], a[i]]; }
    if (type === 'select') { const m = a.indexOf(Math.min(...a.slice(p)), p); [a[p], a[m]] = [a[m], a[p]]; }
    if (type === 'insert') { const [x] = a.splice(p + 1, 1); let i = p + 1; while (i > 0 && a[i - 1] > x) i--; a.splice(i, 0, x); }
    rows.push([...a]);
  }
  const name = { bubble: T('الفقاعي (tri à bulles)', 'bubble sort'), select: T('بالاختيار (tri par sélection)', 'selection sort'), insert: T('بالإدراج (tri par insertion)', 'insertion sort') }[type];
  const how = { bubble: T('في كل مرور قارن كل عنصرين متجاورين من اليسار، وبدّلهما إن كان الأول أكبر. الأكبر يصل إلى النهاية.', 'In each pass compare neighbours from the left and swap them if the first is larger. The largest reaches the end.'), select: T('في كل مرور ابحث عن الأصغر في الجزء غير المرتب، وبدّله مع أول عنصر فيه.', 'In each pass find the smallest of the unsorted part and swap it with the first one there.'), insert: T('في كل مرور خذ العنصر التالي وأدرجه في مكانه بين العناصر التي قبله.', 'In each pass take the next element and insert it in its place among those before it.') }[type];
  return { ask: T(`نرتب الجدول تصاعديًا بالترتيب ${name.ar}. ما حال الجدول بعد ${passes === 1 ? 'المرور الأول' : 'مرورين'}؟`, `We sort the array in ascending order with ${name.en}. What does it look like after ${passes === 1 ? 'the first pass' : 'two passes'}?`), show: [{ pre: 'T = ', m: [first], table: true }], kind: 'list', answer: a.join(' '), steps: [[how, { m: rows, table: true }]] };
}
function binarySearch(r, level) {
  const size = [7, 10, 15][level - 1], a = shuffle(r, range(1, 60)).slice(0, size).sort((x, y) => x - y), target = level === 3 && r() < 0.4 ? pick(r, range(1, 60).filter((v) => !a.includes(v))) : pick(r, a), rows = [];
  let lo = 0, hi = size - 1;
  while (lo <= hi) { const mid = (lo + hi) >> 1; rows.push([lo, hi, mid, a[mid]]); if (a[mid] === target) break; if (a[mid] < target) lo = mid + 1; else hi = mid - 1; }
  return { ask: T(`نبحث عن \`${target}\` بالبحث الثنائي (recherche dichotomique). الفهارس تبدأ من 0، و\`m = (g + d) div 2\`. كم عنصرًا نقارنه مع \`${target}\` قبل أن نتوقف؟`, `We look for \`${target}\` with binary search. Indexes start at 0 and \`m = (g + d) div 2\`. How many elements are compared with \`${target}\` before we stop?`), show: [{ m: [[...a.keys()], a], table: true }], kind: 'number', answer: String(rows.length),
    steps: [[T('في كل خطوة قارن مع الوسط، ثم احتفظ بالنصف المناسب.', 'At each step compare with the middle, then keep the half that can hold it.'), { m: [['g', 'd', 'm', 'T[m]'], ...rows], table: true }], [a.includes(target) ? T('وُجد العنصر.', 'The element is found.') : T('أصبح `g > d`، فالعنصر غير موجود.', '`g > d`, so the element is not there.'), String(rows.length)]] };
}
const ORDERS = ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)', 'O(n²)', 'O(n³)', 'O(2ⁿ)'];
const COSTS = [
  [1, 2, ['pour i de 1 à n faire', '  s ← s + T[i]', 'fin pour'], ['for i from 1 to n do', '  s ← s + T[i]', 'end for'], T('حلقة واحدة من n دورة.', 'One loop of n turns.')],
  [1, 4, ['pour i de 1 à n faire', '  pour j de 1 à n faire', '    s ← s + 1', '  fin pour', 'fin pour'], ['for i from 1 to n do', '  for j from 1 to n do', '    s ← s + 1', '  end for', 'end for'], T('حلقتان متداخلتان: `n × n`.', 'Two nested loops: `n × n`.')],
  [1, 0, ['x ← T[1]', 'T[1] ← T[n]', 'T[n] ← x'], ['x ← T[1]', 'T[1] ← T[n]', 'T[n] ← x'], T('عدد ثابت من العمليات، مهما كان n.', 'A fixed number of operations, whatever n is.')],
  [2, 1, ['i ← n', 'tant que i > 1 faire', '  i ← i div 2', 'fin tant que'], ['i ← n', 'while i > 1 do', '  i ← i div 2', 'end while'], T('تُقسم `i` على 2 في كل دورة، فعدد الدورات `log₂ n`.', '`i` is halved each turn, so there are `log₂ n` turns.')],
  [2, 4, ['pour i de 1 à n faire', '  pour j de i à n faire', '    s ← s + 1', '  fin pour', 'fin pour'], ['for i from 1 to n do', '  for j from i to n do', '    s ← s + 1', '  end for', 'end for'], T('المجموع `n(n + 1)/2`، والحد الأكبر `n²`.', 'The total is `n(n + 1)/2`, and its largest term is `n²`.')],
  [2, 2, ['pour i de 1 à n faire', '  s ← s + i', 'fin pour', 'pour j de 1 à n faire', '  p ← p * 2', 'fin pour'], ['for i from 1 to n do', '  s ← s + i', 'end for', 'for j from 1 to n do', '  p ← p * 2', 'end for'], T('حلقتان متتاليتان لا متداخلتان: `n + n = 2n`.', 'Two loops in a row, not nested: `n + n = 2n`.')],
  [3, 3, ['pour i de 1 à n faire', '  j ← 1', '  tant que j < n faire', '    j ← j * 2', '  fin tant que', 'fin pour'], ['for i from 1 to n do', '  j ← 1', '  while j < n do', '    j ← j * 2', '  end while', 'end for'], T('الداخلية `log₂ n` دورة، وتتكرر n مرة.', 'The inner loop has `log₂ n` turns, and runs n times.')],
  [3, 5, ['pour i de 1 à n faire', '  pour j de 1 à n faire', '    pour k de 1 à n faire', '      C[i,j] ← C[i,j] + A[i,k] * B[k,j]', '    fin pour', '  fin pour', 'fin pour'], ['for i from 1 to n do', '  for j from 1 to n do', '    for k from 1 to n do', '      C[i,j] ← C[i,j] + A[i,k] * B[k,j]', '    end for', '  end for', 'end for'], T('ثلاث حلقات متداخلة: `n × n × n`.', 'Three nested loops: `n × n × n`.')],
  [3, 6, ['fonction h(n)', '  si n = 0 alors retourner 1', '  retourner h(n − 1) + h(n − 1)', 'fin'], ['function h(n)', '  if n = 0 then return 1', '  return h(n − 1) + h(n − 1)', 'end'], T('كل نداء يطلق نداءين، فالعدد يتضاعف n مرة.', 'Each call makes two calls, so the number doubles n times.')],
];
function cost(r, level) {
  const [, right, fr, en, why] = pick(r, COSTS.filter(([l]) => l === level)), others = shuffle(r, range(0, 6).filter((i) => i !== right)).slice(0, 3), options = [right, ...others].sort((a, b) => a - b);
  return { ask: T('ما تعقيد هذه الخوارزمية بدلالة `n`؟', 'What is the time complexity as a function of `n`?'), show: [code(fr, en)], kind: 'choice', options: options.map((i) => ORDERS[i]), answer: options.indexOf(right), steps: [[why, ORDERS[right]]] };
}
function stack(r, level) {
  const queue = level > 1 && r() < 0.5, turns = [6, 8, 10][level - 1], ops = [], held = [], out = [], rows = [];
  for (let i = 0; i < turns; i++) {
    if (held.length && (r() < 0.45 || i === turns - 1)) { const x = queue ? held.shift() : held.pop(); out.push(x); ops.push([queue ? 'écrire(Défiler(F))' : 'écrire(Dépiler(P))', queue ? 'write(dequeue(F))' : 'write(pop(P))']); } else { const x = int(r, 1, 30); held.push(x); ops.push([queue ? `Enfiler(F, ${x})` : `Empiler(P, ${x})`, queue ? `enqueue(F, ${x})` : `push(P, ${x})`]); }
    rows.push([ops.at(-1), held.join(' ') || '∅', '']);
  }
  const table = (k) => rows.map(([o, h]) => `${o[k].padEnd(20)} ${h}`).join('\n');
  return { ask: queue ? T('طابور (file) فارغ. ما الأعداد المكتوبة، بالترتيب؟', 'An empty queue. Which numbers are written, in order?') : T('مكدس (pile) فارغ. ما الأعداد المكتوبة، بالترتيب؟', 'An empty stack. Which numbers are written, in order?'), show: [code(ops.map((o) => o[0]), ops.map((o) => o[1]))], kind: 'list', answer: out.join(' '),
    steps: [[queue ? T('الطابور FIFO: أول من يدخل أول من يخرج. المحتوى بعد كل عملية:', 'A queue is FIFO: first in, first out. Content after each operation:') : T('المكدس LIFO: آخر من يدخل أول من يخرج. المحتوى بعد كل عملية (القمة على اليمين):', 'A stack is LIFO: last in, first out. Content after each operation (top on the right):'), { code: T(table(0), table(1)) }]] };
}

/* ---------- Analyse ---------- */
function sequenceLimit(r, level) {
  if (level === 3) {
    const a = nonzero(r, -9, 9), b = int(r, 1, 9), inner = poly([1, a, b], 'n');
    return { ask: T('احسب نهاية المتتالية.', 'Find the limit of the sequence.'), show: [`uₙ = √(${inner}) − n`], kind: 'number', answer: frac(a, 2), steps: [[T('شكل غير معين `∞ − ∞`. اضرب واقسم على المرافق.', 'An `∞ − ∞` form. Multiply and divide by the conjugate.'), `uₙ = (${poly([a, b], 'n')}) / (√(${inner}) + n)`], [T('اقسم البسط والمقام على `n`. المقام يؤول إلى 2.', 'Divide the numerator and denominator by `n`. The denominator tends to 2.'), `lim uₙ = ${show(frac(a, 2))}`]] };
  }
  const p = level === 1 ? 1 : 2, zero = level === 2 && r() < 0.25, top = [zero ? 0 : nonzero(r, -9, 9), ...range(1, p).map(() => nonzero(r, -9, 9))], bottom = [int(r, 1, 9), ...range(1, p).map(() => int(r, 1, 9))], power = p === 1 ? 'n' : 'n²';
  return { ask: T('احسب نهاية المتتالية.', 'Find the limit of the sequence.'), show: [`uₙ = (${poly(top, 'n')}) / (${poly(bottom, 'n')})`], kind: 'number', answer: frac(top[0], bottom[0]), steps: [[T(`اقسم البسط والمقام على أكبر قوة، \`${power}\`. كل حد من الشكل \`c/n\` يؤول إلى 0.`, `Divide the numerator and denominator by the highest power, \`${power}\`. Every term like \`c/n\` tends to 0.`), `lim uₙ = ${top[0] && gcd(top[0], bottom[0]) > 1 ? `${show(top[0])}/${bottom[0]} = ` : ''}${show(frac(top[0], bottom[0]))}`]] };
}
function functionLimit(r, level) {
  if (level === 3) {
    const a = int(r, 2, 9), b = int(r, 2, 9), [f, n, d, known] = pick(r, [[`sin(${a}x) / (${b}x)`, a, b, 'lim sin(u)/u = 1'], [`(1 − cos(${a}x)) / x²`, a * a, 2, 'lim (1 − cos u)/u² = 1/2'], [`(e^(${a}x) − 1) / (${b}x)`, a, b, 'lim (eᵘ − 1)/u = 1'], [`ln(1 + ${a}x) / (${b}x)`, a, b, 'lim ln(1 + u)/u = 1']]);
    return { ask: T('احسب النهاية عندما `x` يؤول إلى 0.', 'Find the limit as `x` tends to 0.'), show: [f], at: 0, kind: 'number', answer: frac(n, d), steps: [[T(`ضع \`u = ${a}x\` واستعمل النهاية الشهيرة عند 0.`, `Let \`u = ${a}x\` and use the standard limit at 0.`), known, `lim = ${frac(n, d)}`]] };
  }
  const a = nonzero(r, -6, 6), b = level === 1 ? -a : nonzero(r, -6, 6); let c = 0;
  if (level === 2) do c = nonzero(r, -6, 6); while (c === a || c === b);
  const root = (v) => `(x ${v < 0 ? '+' : '−'} ${Math.abs(v)})`, top = [1, -a - b, a * b], bottom = level === 1 ? [1, -a] : [1, -a - c, a * c], n = a - b, d = level === 1 ? 1 : a - c;
  return { ask: T(`احسب النهاية عندما \`x\` يؤول إلى \`${show(a)}\`.`, `Find the limit as \`x\` tends to \`${show(a)}\`.`), show: [`(${poly(top)}) / (${poly(bottom)})`], at: a, kind: 'number', answer: frac(n, d),
    steps: [[T('التعويض يعطي `0/0`، إذن حلّل البسط والمقام.', 'Substituting gives `0/0`, so factor both parts.'), `${root(a)}${root(b)} / ${level === 1 ? root(a) : `[${root(a)}${root(c)}]`}`], [T(`اختزل \`${root(a)}\` ثم عوّض.`, `Cancel \`${root(a)}\`, then substitute.`), `lim = ${show(n)}${d === 1 ? '' : `/${inside(d)}`}${d === 1 ? '' : ` = ${show(frac(n, d))}`}`]] };
}
function derivative(r, level) {
  const x = int(r, -3, 3), ask = T(`احسب \`f′(${show(x)})\`.`, `Find \`f′(${show(x)})\`.`);
  if (level === 1) { const c = [nonzero(r, -5, 5), int(r, -9, 9), nonzero(r, -9, 9), int(r, -9, 9)], d = derive(c); return { ask, show: [`f(x) = ${poly(c)}`], at: x, kind: 'number', answer: String(at(d, x)), steps: [[T('اشتق كل حد: مشتقة `xⁿ` هي `n·xⁿ⁻¹`.', 'Derive each term: the derivative of `xⁿ` is `n·xⁿ⁻¹`.'), `f′(x) = ${poly(d)}`], [T(`عوّض \`x = ${show(x)}\`.`, `Substitute \`x = ${show(x)}\`.`), `f′(${show(x)}) = ${show(at(d, x))}`]] }; }
  if (level === 2) {
    let u, v; do { u = [nonzero(r, -5, 5), int(r, -6, 6)]; v = [nonzero(r, -4, 4), nonzero(r, -6, 6)]; } while (at(v, x) === 0 || u[0] * v[1] === u[1] * v[0]);
    const n = u[0] * v[1] - u[1] * v[0], d = at(v, x);
    return { ask, show: [`f(x) = (${poly(u)}) / (${poly(v)})`], at: x, kind: 'number', answer: frac(n, d * d), steps: [[T('استعمل `(u/v)′ = (u′v − uv′)/v²`.', 'Use `(u/v)′ = (u′v − uv′)/v²`.'), `f′(x) = (${show(u[0])}(${poly(v)}) − ${inside(v[0])}(${poly(u)})) / (${poly(v)})² = ${show(n)} / (${poly(v)})²`], [T(`عوّض \`x = ${show(x)}\`.`, `Substitute \`x = ${show(x)}\`.`), `f′(${show(x)}) = ${show(n)}/${d * d} = ${show(frac(n, d * d))}`]] };
  }
  const b = int(r, 1, 9), x3 = x || 2, ask3 = T(`احسب \`f′(${show(x3)})\`.`, `Find \`f′(${show(x3)})\`.`);
  if (r() < 0.5) return { ask: ask3, show: [`f(x) = ln(x² + ${b})`], at: x3, kind: 'number', answer: frac(2 * x3, x3 * x3 + b), steps: [[T('استعمل `(ln u)′ = u′/u`.', 'Use `(ln u)′ = u′/u`.'), `f′(x) = 2x / (x² + ${b})`], [T('عوّض.', 'Substitute.'), `f′(${show(x3)}) = ${show(2 * x3)}/${x3 * x3 + b} = ${show(frac(2 * x3, x3 * x3 + b))}`]] };
  const a = nonzero(r, -3, 3), c = nonzero(r, -4, 4), n = int(r, 3, 4), v = n * a * (a * x3 + c) ** (n - 1);
  return { ask: ask3, show: [`f(x) = (${poly([a, c])})${up(n)}`], at: x3, kind: 'number', answer: String(v), steps: [[T('استعمل `(uⁿ)′ = n·u′·uⁿ⁻¹`.', 'Use `(uⁿ)′ = n·u′·uⁿ⁻¹`.'), `f′(x) = ${show(n * a)}(${poly([a, c])})${up(n - 1)}`], [T('عوّض.', 'Substitute.'), `f′(${show(x3)}) = ${show(n * a)} × ${inside(a * x3 + c)}${up(n - 1)} = ${show(v)}`]] };
}
function integral(r, level) {
  const ask = T('احسب التكامل.', 'Calculate the integral.');
  if (level === 3) {
    const a = int(r, 1, 3), b = int(r, 0, 3), n = int(r, 2, 3), u = `(${b ? poly([a, 0, b]) : poly([a, 0, 0])})`;
    return { ask, show: [`∫₀¹ ${2 * a}x${u}${up(n)} dx`], from: 0, to: 1, kind: 'number', answer: frac((a + b) ** (n + 1) - b ** (n + 1), n + 1), steps: [[T(`ضع \`u = ${b ? poly([a, 0, b]) : poly([a, 0, 0])}\`، إذن \`du = ${2 * a}x dx\`.`, `Let \`u = ${b ? poly([a, 0, b]) : poly([a, 0, 0])}\`, so \`du = ${2 * a}x dx\`.`), T('الحدود: من `u(0)` إلى `u(1)`.', 'The bounds go from `u(0)` to `u(1)`.'), `u(0) = ${b},  u(1) = ${a + b}`], [T(`أصل \`u${up(n)}\` هو \`u${up(n + 1)}/${n + 1}\`.`, `The antiderivative of \`u${up(n)}\` is \`u${up(n + 1)}/${n + 1}\`.`), `(${a + b}${up(n + 1)} − ${b}${up(n + 1)})/${n + 1} = ${frac((a + b) ** (n + 1) - b ** (n + 1), n + 1)}`]] };
  }
  const c = level === 1 ? [nonzero(r, -6, 6), int(r, -9, 9)] : [nonzero(r, -5, 5), int(r, -6, 6), int(r, -9, 9)], lo = int(r, -2, 1), hi = lo + int(r, 1, 3), top = c.length;
  const whole = factorial(top), F = (x) => c.reduce((s, v, i) => s + (v * whole * x ** (top - i)) / (top - i), 0), parts = c.map((v, i) => [v, top - i]).filter(([v]) => v);
  const text = parts.map(([v, p], i) => { const f = frac(Math.abs(v), p); return `${i ? (v < 0 ? ' − ' : ' + ') : v < 0 ? '−' : ''}${f === '1' ? '' : f.includes('/') ? `(${f})` : f}x${p > 1 ? up(p) : ''}`; }).join('');
  return { ask, show: [`∫ (${poly(c)}) dx,   x : ${show(lo)} → ${show(hi)}`], from: lo, to: hi, kind: 'number', answer: frac(F(hi) - F(lo), whole), steps: [[T('أصل `xⁿ` هو `xⁿ⁺¹/(n + 1)`.', 'The antiderivative of `xⁿ` is `xⁿ⁺¹/(n + 1)`.'), `F(x) = ${text}`], [T('احسب الفرق بين الحدين.', 'Subtract the values at the bounds.'), `F(${show(hi)}) − F(${show(lo)}) = ${show(frac(F(hi), whole))} − ${inside(frac(F(lo), whole))} = ${show(frac(F(hi) - F(lo), whole))}`]] };
}
function recurrence(r, level) {
  const ask = T('المتتالية متقاربة. ما نهايتها؟', 'The sequence converges. What is its limit?');
  if (level === 3) { const hi = int(r, 3, 8), lo = -int(r, 1, hi - 1), a = hi + lo, b = -hi * lo; return { ask, show: ['u₀ = 0', `uₙ₊₁ = √(${poly([a, b], 'uₙ')})`], kind: 'number', answer: String(hi), steps: [[T('النهاية `ℓ` تحقق `ℓ = f(ℓ)`، مع `ℓ ≥ 0`.', 'The limit `ℓ` satisfies `ℓ = f(ℓ)`, with `ℓ ≥ 0`.'), `ℓ² = ${poly([a, b], 'ℓ')}`, `(ℓ − ${hi})(ℓ + ${-lo}) = 0`], [T('احتفظ بالحل الموجب.', 'Keep the positive solution.'), `ℓ = ${hi}`]] }; }
  const q = int(r, 2, level === 1 ? 4 : 7), p = level === 1 ? 1 : pick(r, range(1, q - 1).flatMap((v) => (gcd(v, q) === 1 ? [v, -v] : []))), b = nonzero(r, -9, 9), start = int(r, 0, 5);
  return { ask, show: [`u₀ = ${start}`, `uₙ₊₁ = ${p < 0 ? '−' : ''}(${Math.abs(p)}/${q})uₙ ${b < 0 ? '−' : '+'} ${Math.abs(b)}`], kind: 'number', answer: frac(b * q, q - p), steps: [[T('`|a| < 1`، فالنهاية `ℓ` تحقق `ℓ = aℓ + b`.', '`|a| < 1`, so the limit `ℓ` satisfies `ℓ = aℓ + b`.'), `ℓ(1 − ${inside(frac(p, q))}) = ${show(b)}`, `ℓ = ${show(b)} ÷ ${frac(q - p, q)} = ${show(frac(b * q, q - p))}`]] };
}
function taylor(r, level) {
  const k = int(r, 2, level === 1 ? 3 : 4), a = level === 1 ? 1 : nonzero(r, -3, 3), ax = a === 1 ? 'x' : a === -1 ? '−x' : `${show(a)}x`, ask = T(`ما معامل \`x${up(k)}\` في النشر المحدود (développement limité) عند 0؟`, `What is the coefficient of \`x${up(k)}\` in the Taylor expansion at 0?`);
  if (level === 3) {
    const b = int(r, 1, 2), terms = range(0, k).map((i) => [b ** i, factorial(k - i)]), whole = factorial(k), n = terms.reduce((s, [x, d]) => s + (x * whole) / d, 0);
    return { ask, show: [`f(x) = eˣ / (1 − ${b === 1 ? '' : b}x)`], order: k, kind: 'number', answer: frac(n, whole), steps: [[T('انشر كل عامل.', 'Expand each factor.'), 'eˣ = Σ xⁱ/i!', `1/(1 − ${b === 1 ? '' : b}x) = Σ ${b === 1 ? '' : `${b}ʲ`}xʲ`], [T(`اجمع الجداءات التي درجتها ${k}.`, `Add the products of degree ${k}.`), `${terms.map(([x, d]) => (d === 1 ? x : `${x}/${d}`)).join(' + ')} = ${frac(n, whole)}`]] };
  }
  const [f, rule, n, d] = pick(r, [[`e^(${ax})`, 'eᵘ = Σ uⁿ/n!', a ** k, factorial(k)], [`ln(1 + ${a < 0 ? `(${ax})` : ax})`, 'ln(1 + u) = u − u²/2 + u³/3 − u⁴/4 + …', (-1) ** (k + 1) * a ** k, k], [`1 / (1 − ${a < 0 ? `(${ax})` : ax})`, '1/(1 − u) = Σ uⁿ', a ** k, 1], ...(k === 3 ? [[`sin(${ax})`, 'sin u = u − u³/6 + …', -(a ** 3), 6]] : [[`cos(${ax})`, 'cos u = 1 − u²/2 + u⁴/24 − …', k === 2 ? -(a ** 2) : a ** 4, k === 2 ? 2 : 24]])]);
  return { ask, show: [`f(x) = ${f}`], order: k, kind: 'number', answer: frac(n, d), steps: [[T('استعمل النشر المعروف.', 'Use the known expansion.'), rule], [T(`عوّض \`u = ${ax}\` وخذ معامل \`x${up(k)}\`.`, `Substitute \`u = ${ax}\` and take the coefficient of \`x${up(k)}\`.`), show(frac(n, d))]] };
}
function tangent(r, level) {
  const c = level === 1 ? [nonzero(r, -4, 4), int(r, -6, 6), int(r, -9, 9)] : [nonzero(r, -3, 3), int(r, -4, 4), int(r, -6, 6), int(r, -9, 9)], x = level === 3 ? nonzero(r, -4, 4) : int(r, -2, 2), d = derive(c), m = at(d, x), y = at(c, x), p = y - m * x;
  return { ask: T(`معادلة المماس عند \`x = ${show(x)}\` هي \`y = mx + p\`. أعط \`m\` ثم \`p\`.`, `The tangent at \`x = ${show(x)}\` is \`y = mx + p\`. Give \`m\`, then \`p\`.`), show: [`f(x) = ${poly(c)}`], at: x, kind: 'list', answer: `${m} ${p}`, steps: [[T('المعادلة: `y = f′(a)(x − a) + f(a)`.', 'The equation is `y = f′(a)(x − a) + f(a)`.'), `f′(x) = ${poly(d)}`, `f′(${show(x)}) = ${show(m)},  f(${show(x)}) = ${show(y)}`], [T('انشر.', 'Expand.'), `y = ${poly([m, p])}`, `m = ${show(m)},  p = ${show(p)}`]] };
}
function series(r, level) {
  if (level === 3) { const n = int(r, 5, 40); return { ask: T('احسب المجموع على شكل كسر.', 'Give the sum as a fraction.'), show: [`1/(1×2) + 1/(2×3) + … + 1/(${n}×${n + 1})`], sum: [1, n, (k) => 1 / (k * (k + 1))], kind: 'number', answer: `${n}/${n + 1}`, steps: [[T('فكّك كل حد.', 'Split each term.'), '1/(k(k + 1)) = 1/k − 1/(k + 1)'], [T('الحدود تُختزل ويبقى الأول والأخير (somme télescopique).', 'The terms cancel, leaving the first and the last (telescoping sum).'), `1 − 1/${n + 1} = ${n}/${n + 1}`]] }; }
  const q = int(r, 2, 6), p = pick(r, range(1, q - 1).filter((v) => gcd(v, q) === 1)), c = level === 1 ? 1 : int(r, 2, 9), from = level === 1 ? 0 : int(r, 1, 2), first = [c * p ** from, q ** from];
  return { ask: T('احسب مجموع السلسلة الهندسية.', 'Find the sum of the geometric series.'), show: [`Σ ${c === 1 ? '' : `${c}·`}(${p}/${q})ᵏ,   k : ${from} → ∞`], sum: [from, 400, (k) => c * (p / q) ** k], kind: 'number', answer: frac(first[0] * q, first[1] * (q - p)), steps: [[T('المجموع = الحد الأول ÷ (1 − الأساس)، لأن `|q| < 1`.', 'Sum = first term ÷ (1 − ratio), because `|q| < 1`.'), `${frac(...first)} ÷ (1 − ${p}/${q}) = ${frac(first[0] * q, first[1] * (q - p))}`]] };
}

/* ---------- Algèbre ---------- */
const times = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c];
function complexNumbers(r, level) {
  const z = [nonzero(r, -5, 5), nonzero(r, -5, 5)], w = [nonzero(r, -4, 4), nonzero(r, -4, 4)], ask = T('اكتب النتيجة على الشكل `a + bi`.', 'Write the result as `a + bi`.');
  if (level === 1) { const p = times(z, w); return { ask, show: [`(${complex(...z)})(${complex(...w)})`], kind: 'complex', answer: complex(...p), steps: [[T('انشر واستعمل `i² = −1`.', 'Expand and use `i² = −1`.'), `${show(z[0] * w[0])} ${linearI(z[0] * w[1] + z[1] * w[0])} + ${inside(z[1] * w[1])}i²`, `= ${complex(...p)}`]] }; }
  if (level === 2) { const n = times(z, w), m = w[0] ** 2 + w[1] ** 2, top = times(n, [w[0], -w[1]]); return { ask, show: [`(${complex(...n)}) / (${complex(...w)})`], kind: 'complex', answer: complex(...z), steps: [[T('اضرب البسط والمقام في مرافق المقام.', 'Multiply both parts by the conjugate of the denominator.'), `(${complex(...n)})(${complex(w[0], -w[1])}) / ${m}`, `= (${complex(...top)}) / ${m} = ${complex(...z)}`]] }; }
  const s = [pick(r, [1, -1, 2]), pick(r, [1, -1, 2])], n = int(r, 3, 6), rows = [s]; while (rows.length < n) rows.push(times(rows.at(-1), s));
  return { ask, show: [`(${complex(...s)})${up(n)}`], kind: 'complex', answer: complex(...rows.at(-1)), steps: [[T('احسب القوى واحدة بعد أخرى.', 'Work out the powers one after another.'), ...rows.map((v, i) => `z${up(i + 1)} = ${complex(...v)}`)]] };
}
const linearI = (v) => (v < 0 ? `− ${Math.abs(v)}i` : `+ ${v}i`);
function remainder(r, level) {
  const c = range(0, level === 1 ? 2 : 3).map((i) => (i ? int(r, -6, 6) : nonzero(r, -4, 4)));
  if (level < 3) { const a = level === 1 ? int(r, 1, 3) : nonzero(r, -3, 3), rows = [c[0]]; for (const v of c.slice(1)) rows.push(rows.at(-1) * a + v); return { ask: T('ما باقي القسمة الإقليدية لـ `P` على `D`؟', 'What is the remainder when `P` is divided by `D`?'), show: [`P(x) = ${poly(c)}`, `D(x) = ${poly([1, -a])}`], kind: 'number', answer: String(at(c, a)), steps: [[T(`الباقي على \`x − a\` هو \`P(a)\`. هنا \`a = ${show(a)}\`.`, `The remainder by \`x − a\` is \`P(a)\`. Here \`a = ${show(a)}\`.`), `P(${show(a)}) = ${show(at(c, a))}`], [T('طريقة هورنر (Horner) تعطي النتيجة نفسها، والباقي هو الأخير.', 'Horner’s method gives the same result, and the last value is the remainder.'), { m: [c.map(show), rows.map(show)], table: true }]] }; }
  const a = int(r, 1, 3), b = nonzero(r, -3, 0), pa = at(c, a), pb = at(c, b), m = (pa - pb) / (a - b), p = pa - m * a;
  return { ask: T('باقي قسمة `P` على `D` هو `mx + p`. أعط `m` ثم `p`.', 'The remainder when `P` is divided by `D` is `mx + p`. Give `m`, then `p`.'), show: [`P(x) = ${poly(c)}`, `D(x) = (${poly([1, -a])})(${poly([1, -b])})`], roots: [a, b], kind: 'list', answer: `${m} ${p}`, steps: [[T('عوّض بجذري `D`: عندهما الباقي يساوي `P`.', 'Substitute the roots of `D`: there the remainder equals `P`.'), `${linear([a, 1], ['m', 'p'])} = P(${a}) = ${show(pa)}`, `${linear([b, 1], ['m', 'p'])} = P(${show(b)}) = ${show(pb)}`], [T('حل الجملة.', 'Solve the system.'), `m = ${show(m)},  p = ${show(p)}`]] };
}
function arithmetic(r, level) {
  const rows = [];
  if (level < 3) { const g = int(r, 2, 15), k = level === 1 ? 12 : 40; let x, y; do { x = g * int(r, 4, k); y = g * int(r, 3, k); } while (x <= y || x % y === 0); for (let a = x, b = y; b; [a, b] = [b, a % b]) rows.push(`${a} = ${b} × ${Math.floor(a / b)} + ${a % b}`); return { ask: T('احسب القاسم المشترك الأكبر (PGCD) بخوارزمية إقليدس.', 'Find the greatest common divisor with Euclid’s algorithm.'), show: [`PGCD(${x}, ${y})`], kind: 'number', answer: String(gcd(x, y)), steps: [[T('اقسم، ثم أعد مع القاسم والباقي حتى يصبح الباقي 0.', 'Divide, then repeat with the divisor and the remainder until it is 0.'), ...rows], [T('آخر باقٍ غير معدوم هو الجواب.', 'The last remainder that is not 0 is the answer.'), String(gcd(x, y))]] }; }
  const n = int(r, 11, 60); let a; do a = int(r, 3, n - 1); while (gcd(a, n) !== 1 || a === 1);
  const inv = range(1, n).find((x) => (a * x) % n === 1);
  let [r0, r1, s0, s1] = [n, a, 0, 1]; while (r1) { const q = Math.floor(r0 / r1); if (r0 % r1) rows.push(`${r0 % r1} = ${r0} − ${q} × ${r1}`); [r0, r1, s0, s1] = [r1, r0 % r1, s1, s0 - q * s1]; }
  return { ask: T(`في \`ℤ/${n}ℤ\`، ما مقلوب \`${a}\`؟ أعط عددًا بين 1 و${n - 1}.`, `In \`ℤ/${n}ℤ\`, what is the inverse of \`${a}\`? Give a number from 1 to ${n - 1}.`), show: [`${a} · x ≡ 1  [${n}]`], modulo: [a, n], kind: 'number', answer: String(inv), steps: [[T('طبّق خوارزمية إقليدس ثم اصعد لتجد علاقة بيزو (Bézout).', 'Run Euclid’s algorithm, then climb back to find Bézout’s identity.'), ...rows, `${a} × ${inside(s0)} + ${n} × ${inside((1 - a * s0) / n)} = 1`], [T(`خذ المعامل بترديد ${n}، وتحقق.`, `Take the coefficient modulo ${n}, and check.`), `${a} × ${inv} = ${a * inv} = ${n} × ${(a * inv - 1) / n} + 1`]] };
}
const RELATIONS = [T('علاقة تكافؤ (équivalence)', 'An equivalence relation'), T('علاقة ترتيب (ordre)', 'An order relation'), T('لا هذه ولا تلك', 'Neither')];
function relation(r, level) {
  const size = level === 1 ? 3 : 4, E = range(1, size), want = int(r, 0, 2), key = (a, b) => a * 10 + b; let pairs;
  const closed = (s) => { for (let again = true; again;) { again = false; for (const x of [...s]) for (const y of [...s]) if (x % 10 === Math.floor(y / 10) && !s.has(key(Math.floor(x / 10), y % 10))) { s.add(key(Math.floor(x / 10), y % 10)); again = true; } } return s; };
  const test = (s) => ({ reflexive: E.every((a) => s.has(key(a, a))), symmetric: [...s].every((x) => s.has(key(x % 10, Math.floor(x / 10)))), anti: [...s].every((x) => x % 10 === Math.floor(x / 10) || !s.has(key(x % 10, Math.floor(x / 10)))), transitive: closed(new Set(s)).size === s.size });
  const kind = (s) => { const p = test(s); return p.reflexive && p.transitive ? (p.symmetric ? 0 : p.anti ? 1 : 2) : 2; };
  do {
    pairs = new Set(E.map((a) => key(a, a)));
    for (const a of E) for (const b of E) if (a !== b && r() < 0.3) { pairs.add(key(a, b)); if (want === 0) pairs.add(key(b, a)); }
    if (want < 2) closed(pairs); else if (r() < 0.4) pairs.delete(key(int(r, 1, size), int(r, 1, size)));
  } while (kind(pairs) !== want || pairs.size === size * size || (test(pairs).symmetric && test(pairs).anti)); // equality is both kinds at once, so it is left out
  const p = test(pairs), list = [...pairs].sort((a, b) => a - b).map((x) => `(${Math.floor(x / 10)},${x % 10})`).join(' '), yes = (v) => T(v ? 'نعم' : 'لا', v ? 'yes' : 'no'), line = (ar, en, v) => T(`${ar}: ${yes(v).ar}`, `${en}: ${yes(v).en}`);
  return { ask: T('ما نوع العلاقة `R` المعرّفة على `E`؟', 'What kind of relation is `R` on `E`?'), show: [`E = {${E.join(', ')}}`, `R = { ${list} }`], pairs: [...pairs], kind: 'choice', options: RELATIONS, answer: want, steps: [[line('انعكاسية (réflexive): كل `(a,a)` موجود', 'Reflexive: every `(a,a)` is there', p.reflexive)], [line('تناظرية (symétrique)', 'Symmetric', p.symmetric)], [line('ضد تناظرية (antisymétrique)', 'Antisymmetric', p.anti)], [line('متعدية (transitive)', 'Transitive', p.transitive)], [T('التكافؤ: انعكاسية وتناظرية ومتعدية. الترتيب: انعكاسية وضد تناظرية ومتعدية.', 'Equivalence: reflexive, symmetric and transitive. Order: reflexive, antisymmetric and transitive.')]] };
}
const det2 = (a, b, c, d) => a * d - b * c, cells = (m) => m.map((row) => row.map(show));
function determinant(r, level) {
  const n = level === 1 ? 2 : 3, k = level === 3 ? 6 : 4, m = range(1, n).map(() => range(1, n).map(() => int(r, -k, k))), ask = T('احسب المحدد.', 'Calculate the determinant.'), line = { pre: 'A = ', m: cells(m) };
  if (n === 2) { const d = det2(...m.flat()); return { ask, show: [line], matrix: m, kind: 'number', answer: String(d), steps: [[T('`det A = ad − bc`.', '`det A = ad − bc`.'), `${inside(m[0][0])}×${inside(m[1][1])} − ${inside(m[0][1])}×${inside(m[1][0])} = ${show(d)}`]] }; }
  const [a, b, c] = m, minors = [det2(b[1], b[2], c[1], c[2]), det2(b[0], b[2], c[0], c[2]), det2(b[0], b[1], c[0], c[1])], d = a[0] * minors[0] - a[1] * minors[1] + a[2] * minors[2];
  return { ask, show: [line], matrix: m, kind: 'number', answer: String(d), steps: [[T('انشر حسب السطر الأول، بالإشارات `+ − +`. المحددات الصغرى:', 'Expand along the first row, with the signs `+ − +`. The minors are:'), minors.map(show).join(',  ')], [T('اجمع.', 'Add.'), `${inside(a[0])}×${inside(minors[0])} − ${inside(a[1])}×${inside(minors[1])} + ${inside(a[2])}×${inside(minors[2])} = ${show(d)}`]] };
}
function product(r, level) {
  const k = level === 1 ? 3 : 6, inner = level === 3 ? 3 : 2, a = [0, 1].map(() => range(1, inner).map(() => int(r, -k, k))), b = range(1, inner).map(() => [0, 1].map(() => int(r, -k, k))), p = a.map((row) => [0, 1].map((j) => row.reduce((s, v, i) => s + v * b[i][j], 0)));
  return { ask: T('احسب `A × B`. اكتب الأعداد الأربعة سطرًا بعد سطر.', 'Calculate `A × B`. Write the four numbers row by row.'), show: [{ pre: 'A = ', m: cells(a) }, { pre: 'B = ', m: cells(b) }], matrices: [a, b], kind: 'list', answer: p.flat().join(' '), steps: [[T('اضرب كل سطر من `A` في كل عمود من `B`.', 'Multiply each row of `A` by each column of `B`.'), ...a.flatMap((row, i) => [0, 1].map((j) => `c${down(i + 1)}${down(j + 1)} = ${row.map((v, n) => `${inside(v)}×${inside(b[n][j])}`).join(' + ')} = ${show(p[i][j])}`)), { pre: 'A × B = ', m: cells(p) }]] };
}
/** Hides a triangular matrix behind row operations. The steps undo them. */
function hide(r, rows, k) {
  const m = rows.map((x) => [...x]), a = nonzero(r, -k, k), done = [];
  m[1] = m[1].map((v, j) => v + a * m[0][j]); done.push([1, a, 0]);
  if (m[2]) { const b = nonzero(r, -k, k), c = nonzero(r, -k, k); m[2] = rows[2].map((v, j) => v + b * rows[0][j] + c * rows[1][j]); done.push([2, b, 0], [2, c, 1]); }
  const steps = [], now = m.map((x) => [...x]);
  for (const [i, f, j] of done) { now[i] = now[i].map((v, n) => v - f * now[j][n]); steps.push([`L${down(i + 1)} ← L${down(i + 1)} ${f < 0 ? '+' : '−'} ${Math.abs(f) === 1 ? '' : Math.abs(f)}L${down(j + 1)}`, now.map((x) => [...x])]); }
  return { m, steps };
}
function system(r, level) {
  const n = level === 3 ? 3 : 2, k = level === 1 ? 2 : 3, x = range(1, n).map(() => int(r, -5, 5)), tri = range(0, n - 1).map((i) => { const row = range(0, n - 1).map((j) => (j < i ? 0 : j === i ? (i ? int(r, 1, 2) : 1) : nonzero(r, -k, k))); return [...row, row.reduce((s, v, j) => s + v * x[j], 0)]; });
  const { m, steps } = hide(r, tri, k), write = (row) => `${linear(row.slice(0, n))} = ${show(row[n])}`, names = ['x', 'y', 'z'].slice(0, n);
  return { ask: T(`حل الجملة وأعط \`${names.join('`، ثم `')}\`.`, `Solve the system and give \`${names.join('`, then `')}\`.`), show: m.map(write), system: m, kind: 'list', answer: x.join(' '), steps: [...steps.map(([op, now]) => [T('احذف مجهولًا (pivot de Gauss).', 'Eliminate an unknown (Gaussian elimination).'), op, ...now.map(write)]), [T('عوّض من الأسفل إلى الأعلى.', 'Substitute from bottom to top.'), names.map((v, i) => `${v} = ${show(x[i])}`).reverse().join(',  ')]] };
}
function rank(r, level) {
  const wanted = int(r, 1, 3), cols = level === 3 ? 4 : 3, k = level === 1 ? 2 : 3, tri = range(0, 2).map((i) => range(0, cols - 1).map((j) => (i >= wanted || j < i ? 0 : j === i ? nonzero(r, -2, 2) : int(r, -k, k)))), { m, steps } = hide(r, tri, 2);
  return { ask: T('ما رتبة (rang) هذه المصفوفة؟', 'What is the rank of this matrix?'), show: [{ pre: 'A = ', m: cells(m) }], matrix: m, kind: 'number', answer: String(wanted), steps: [...steps.map(([op, now]) => [T('عملية على الأسطر.', 'Row operation.'), op, { m: cells(now) }]), [T('الرتبة هي عدد الأسطر غير المعدومة في الشكل المدرّج.', 'The rank is the number of rows that are not zero in echelon form.'), `rg(A) = ${wanted}`]] };
}
function eigen(r, level) {
  const k = [3, 5, 8][level - 1]; let p, q; do { p = int(r, -k, k); q = int(r, -k, k); } while (p === q);
  const a = nonzero(r, -2, 2), b = level === 1 ? 0 : nonzero(r, -2, 2), P = [[1, a], [b, 1 + a * b]], [[s, t], [u, v]] = P, m = [[p * s * v - q * t * u, (q - p) * s * t], [(p - q) * u * v, q * s * v - p * t * u]], tr = p + q, d = p * q;
  return { ask: T('أعط القيمتين الذاتيتين (valeurs propres).', 'Give the two eigenvalues.'), show: [{ pre: 'A = ', m: cells(m) }], matrix: m, kind: 'set', answer: `${Math.min(p, q)} ${Math.max(p, q)}`, steps: [[T('كثير الحدود المميز: `λ² − tr(A)λ + det(A)`.', 'The characteristic polynomial is `λ² − tr(A)λ + det(A)`.'), `tr(A) = ${show(tr)},  det(A) = ${show(d)}`, `${poly([1, -tr, d], 'λ')} = 0`], [T('ابحث عن عددين مجموعهما الأثر وجداؤهما المحدد.', 'Find two numbers whose sum is the trace and whose product is the determinant.'), `λ₁ = ${show(p)},  λ₂ = ${show(q)}`]] };
}

export const SUBJECTS = [
  { id: 'machine', name: T('بنية الآلة', 'Computer structure'), fr: 'Structure machine', types: [['toBase', T('من العشري إلى أساس آخر', 'From decimal to another base'), toBase], ['fromBase', T('إلى العشري', 'To decimal'), fromBase], ['binHex', T('ثنائي، ثماني، سداسي عشر', 'Binary, octal, hexadecimal'), binHex], ['binaryMaths', T('عمليات في الأساس 2', 'Binary arithmetic'), binaryMaths], ['codes', T('شفرات DCB وGray وزيادة 3', 'BCD, Gray and excess-3 codes'), codes], ['negative', T('تمثيل الأعداد السالبة', 'Negative numbers'), negative], ['decode', T('قراءة المتمم إلى 2', 'Reading two’s complement'), decode], ['ieee', T('الفاصلة العائمة IEEE 754', 'IEEE 754 floating point'), ieee], ['boole', T('جبر بول وجدول كارنو', 'Boolean algebra and Karnaugh maps'), boole]] },
  { id: 'algo', name: T('الخوارزميات', 'Algorithms'), fr: 'Algorithmique', types: [['loop', T('تتبّع حلقة pour', 'Tracing a for loop'), loop], ['while', T('تتبّع حلقة tant que', 'Tracing a while loop'), whileLoop], ['nested', T('حلقات متداخلة', 'Nested loops'), nested], ['sorting', T('ترتيب جدول', 'Sorting an array'), sorting], ['binarySearch', T('البحث الثنائي', 'Binary search'), binarySearch], ['recursion', T('التراجعية (récursivité)', 'Recursion'), recursion], ['stack', T('المكدس والطابور', 'Stacks and queues'), stack], ['cost', T('التعقيد (complexité)', 'Complexity'), cost]] },
  { id: 'analysis', name: T('التحليل', 'Analysis'), fr: 'Analyse', types: [['sequenceLimit', T('نهاية متتالية', 'Limit of a sequence'), sequenceLimit], ['recurrence', T('متتالية تراجعية', 'Recurrence relations'), recurrence], ['functionLimit', T('نهاية دالة 0/0', 'Limits of the form 0/0'), functionLimit], ['derivative', T('الاشتقاق', 'Derivatives'), derivative], ['tangent', T('معادلة المماس', 'Tangent line'), tangent], ['taylor', T('النشر المحدود', 'Taylor expansion'), taylor], ['integral', T('التكامل', 'Integrals'), integral], ['series', T('المجاميع والسلاسل', 'Sums and series'), series]] },
  { id: 'algebra', name: T('الجبر', 'Algebra'), fr: 'Algèbre', types: [['relation', T('العلاقات الثنائية', 'Binary relations'), relation], ['arithmetic', T('إقليدس وبيزو', 'Euclid and Bézout'), arithmetic], ['complexNumbers', T('الأعداد المركبة', 'Complex numbers'), complexNumbers], ['remainder', T('قسمة كثيرات الحدود', 'Polynomial division'), remainder], ['determinant', T('المحددات', 'Determinants'), determinant], ['product', T('جداء المصفوفات', 'Matrix product'), product], ['system', T('جمل المعادلات', 'Systems of equations'), system], ['rank', T('رتبة مصفوفة', 'Rank of a matrix'), rank], ['eigen', T('القيم الذاتية', 'Eigenvalues'), eigen]] },
];

/** size exercises of one type, or a mix of the whole subject when type is empty. level: 1 to 3. */
export function makeSet(subject, type, level, size, r = Math.random) {
  const types = SUBJECTS.find((s) => s.id === subject).types, order = type ? [] : shuffle(r, types), seen = new Set(), out = [];
  for (let tries = 0; out.length < size; tries++) {
    const [id, name, make] = type ? types.find(([t]) => t === type) : order[out.length % order.length], ex = make(r, level), key = JSON.stringify([ex.show, ex.ask.en]);
    if (seen.has(key) && tries < 60) continue; // the easiest levels can repeat themselves
    seen.add(key); out.push({ ...ex, type: id, name });
  }
  return out;
}

const tidy = (s) => plainDigits(String(s)).trim().replace(/[−–—]/g, '-').replace(/٫/g, '.').replace(/،/g, ',');
function number(s) {
  const m = /^([+-]?\d+(?:[.,]\d+)?)(?:\/([+-]?\d+(?:[.,]\d+)?))?$/.exec(tidy(s).replace(/\s+/g, '').replace(/^\((.*)\)$/, '$1').replace(/^-\((.*)\)$/, '-$1'));
  if (!m) return NaN;
  return Number(m[1].replace(',', '.')) / (m[2] ? Number(m[2].replace(',', '.')) : 1);
}
const numbers = (s) => tidy(s).replace(/-\s+/g, '-').replace(/[a-zA-Zλ]\d?\s*=/g, ' ').split(/[^\d.\-/+]+/).filter(Boolean).map(number);
function parts(s) {
  const text = tidy(s).toLowerCase().replace(/[\s()*]/g, '').replace(/−/g, '-');
  if (!/^[+-]?(\d+|\d*i)([+-](\d+|\d*i))?$/.test(text)) return null;
  let a = 0, b = 0;
  for (const [t] of text.matchAll(/[+-]?(?:\d*i|\d+)/g)) { if (t.endsWith('i')) { const v = t.slice(0, -1); b += v === '' || v === '+' ? 1 : v === '-' ? -1 : Number(v); } else a += Number(t); }
  return [a, b];
}
/** true, false, or null when the answer cannot be read, so the person can write it again. */
export function check(ex, given) {
  if (ex.kind === 'choice') return given === ex.answer;
  const text = tidy(given);
  if (!text) return null;
  if (ex.kind === 'digits' || ex.kind === 'bits') {
    const clean = (s) => s.toUpperCase().replace(/[\s_]/g, '').replace(/^0X/, '').replace(/^\((.*)\)[₀-₉]*$/, '$1'), g = clean(text), a = clean(ex.answer);
    if (!/^[0-9A-F]+$/.test(g)) return null;
    return ex.kind === 'bits' ? g === a : g.replace(/^0+(?=.)/, '') === a.replace(/^0+(?=.)/, '');
  }
  if (ex.kind === 'number') { const g = number(text); return Number.isFinite(g) ? Math.abs(g - number(ex.answer)) < 1e-9 : null; }
  if (ex.kind === 'list' || ex.kind === 'set') {
    const g = numbers(text), a = numbers(ex.answer);
    if (!g.length || g.some((n) => !Number.isFinite(n))) return null;
    if (ex.kind === 'set') { g.sort((x, y) => x - y); a.sort((x, y) => x - y); }
    return g.length === a.length && g.every((n, i) => Math.abs(n - a[i]) < 1e-9);
  }
  if (ex.kind === 'complex') { const g = parts(text), a = parts(ex.answer); return g && g[0] === a[0] && g[1] === a[1]; }
  const f = readBoolean(given, ex.names);
  return f && range(0, 2 ** ex.names.length - 1).every((n) => f.run(bitsOf(n, ex.names.length)) === Number(ex.ones.includes(n))) && f.size <= ex.size;
}
/** The function given is right but longer than the shortest one. */
export const tooLong = (ex, given) => { const f = ex.kind === 'boolean' && readBoolean(given, ex.names); return Boolean(f) && f.size > ex.size && range(0, 2 ** ex.names.length - 1).every((n) => f.run(bitsOf(n, ex.names.length)) === Number(ex.ones.includes(n))); };
