// node tools/verify.js 1  -> structure and arithmetic checks for any day, then tools/verify-day-NN.js
const fs = require('fs'), path = require('path'), n = String(process.argv[2] || 1).padStart(2, '0'), bad = [];
const load = id => { const window = {}; eval(fs.readFileSync(path.join(__dirname, '../data', id + '.js'), 'utf8')); return window.MOCK; };
const files = fs.readdirSync(path.join(__dirname, '../data')).filter(f => /^day-\d+-/.test(f)).map(f => f.slice(0, -3)), ORDER = ['prelims', 'mains', 'drills'];
const tests = ORDER.map(s => `day-${n}-${s}`).filter(id => files.includes(id)).map(load), seen = new Map(); let eq = 0;
// nothing may repeat an earlier day: questions (with their set text), set texts and number series
const old = new Map(), plain = s => String(s).replace(/\W+/g, ' ').toLowerCase().trim(), nums = s => (String(s).match(/\d+(?:\.\d+)?(?:, (?:\d+(?:\.\d+)?|\?)){4,}/) || [])[0];
const facts = (m, q) => [(q.set ? plain(m.sets[q.set].dir.join(' ')) + '|' : '') + plain(q.q) + (q.set ? '' : '|' + (/Find the part|bold words|does NOT belong|^Which of/.test(q.q) ? plain(q.o.join(' ')) : '')), nums(q.q), nums(q.p.q)].filter(Boolean);
for (const id of files.filter(f => +f.slice(4).split('-')[0] < +n)) { const m = load(id); m.sections.forEach(s => s.qs.forEach((q, i) => facts(m, q).forEach(k => old.set(k, `${id} ${s.short} Q${i + 1}`)))); }
const ev = s => { s = s.replace(/(\d+(?:\.\d+)?)% of/g, '$1/100*').replace(/√(\d+)/g, 'Math.sqrt($1)').replace(/²/g, '**2').replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/[₹,]/g, '').replace(/(^|[^\d)])-/g, '$1-'); return Function('return ' + s)(); };
// every "a op b = c" written in a question, option note, step, shortcut or practice text is recalculated
const T = '(?:₹?√?\\d[\\d,]*(?:\\.\\d+)?²?|\\d+(?:\\.\\d+)?% of ₹?\\d[\\d,]*(?:\\.\\d+)?)', X = `\\(*${T}\\)*(?:\\s*[+−×÷]\\s*\\(*${T}\\)*)*`, RE = new RegExp(`(?<![\\d.\\w²])${X}(?:\\s*=\\s*−?${X})+`, 'g');
function eqs(text, where) { for (const m of String(text).matchAll(RE)) { if (/[a-z)]²?\s*[+−]\s*$/i.test(text.slice(0, m.index)) && /= 0$/.test(m[0])) continue; // x² − 7x + 12 = 0 is an equation to solve
    if (/\?% of $/.test(text.slice(0, m.index))) continue; // "?% of 450 = 126 − 36" has an unknown on the left
    const open = m[0].split('(').length - m[0].split(')').length; if (open > 0) m[0] = m[0].replace(/^\(/, ''); else if (open < 0) m[0] = m[0].replace(/\)$/, '');
    if (/^\(.*=.*\)$/.test(m[0]) && m[0].split('=')[0].split('(').length !== m[0].split('=')[0].split(')').length) m[0] = m[0].slice(1, -1);
    const p = m[0].split('=').map(s => s.trim()); let v; try { v = p.map(ev); } catch (e) { bad.push(`${where}: cannot read "${m[0]}"`); continue; } eq++; if (v.some(z => Math.abs(z - v[0]) > 0.006)) bad.push(`${where}: wrong sum "${m[0]}" -> ${v}`); } }
for (const m of tests) m.sections.forEach(s => {
  const keys = [0, 0, 0, 0, 0];
  s.qs.forEach((q, i) => { const w = `${m.id} ${s.short} Q${i + 1}`;
    keys[q.a]++;
    if (q.o.length !== 5 || new Set(q.o).size !== 5) bad.push(w + ': needs five different options');
    if (!(q.a >= 0 && q.a < 5) || q.w[q.a] !== null || q.w.filter(z => typeof z === 'string' && z.length > 5).length !== 4) bad.push(w + ': key or option notes');
    if (!q.e?.length || !q.k || !q.sec || !m.tips[q.t] || !q.p?.q || q.p.a === undefined || !q.p.e) bad.push(w + ': missing explanation field');
    if (q.p.o ? !q.p.o.includes(q.p.a) || new Set(q.p.o).size !== q.p.o.length : isNaN(+q.p.a)) bad.push(w + ': practice answer');
    if (q.set && !m.sets[q.set]) bad.push(w + ': set missing');
    const key = (q.set || '') + m.id.replace(/.*-/, q.set ? '$&' : '') + q.q; if (seen.has(key)) bad.push(w + ': repeats ' + seen.get(key)); seen.set(key, w);
    facts(m, q).forEach(k => { if (old.has(k)) bad.push(`${w}: repeats ${old.get(k)}`); });
    [q.q, ...q.o, ...q.w, ...q.e, q.k, q.p.q, q.p.e].forEach(t => t && eqs(t, w)); });
  console.log(m.id, s.short, `${s.qs.length} Q, ${s.marks} marks, ${s.sec || 'no '}s, keys A-E ${keys.join('/')}, target ${s.qs.reduce((a, q) => a + q.sec, 0)}s`);
  if (Math.max(...keys) > s.qs.length * .4) bad.push(`${m.id} ${s.short}: one answer letter is used too often`);
});
for (const m of tests) for (const [k, s] of Object.entries(m.sets)) (s.steps || []).forEach(t => eqs(t, m.id + ' set ' + k));
console.log(eq + ' written calculations rechecked');
const day = path.join(__dirname, `verify-day-${n}.js`); if (fs.existsSync(day)) require(day)(tests, bad); else bad.push('no answer checks for this day');
console.log(bad.length ? 'PROBLEMS\n' + bad.join('\n') : 'ALL CHECKS PASSED'); process.exit(bad.length ? 1 : 0);
