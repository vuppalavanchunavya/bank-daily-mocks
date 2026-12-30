// node tools/build.js 1  ->  data/day-01-prelims.js, data/day-01-mains.js, data/days.js
const fs = require('fs'), path = require('path'), crypto = require('crypto'), root = path.join(__dirname, '..');
const val = s => { const m = String(s).replace(/[₹,]/g, '').replace('−', '-').match(/^(-?\d+(?:\.\d+)?)\s*([a-z%°/]*.*)$/i); return m ? { v: +m[1], u: m[2] } : null; };
function place(sec, seed) {
  const used = [0, 0, 0, 0, 0]; sec.qs.forEach(q => { if (q.a !== undefined) used[q.a]++; });
  let r = seed; const rnd = n => (r = (r * 48271) % 2147483647) % n;
  return sec.qs.map(q => {
    if (q.o) return q;
    const { r: right, x, ...rest } = q, all = [[right, null], ...x], nums = all.map(z => val(z[0]));
    if (nums.every(n => n && n.u === nums[0].u)) { // number order; run it downwards when that uses a rarer answer letter
      all.sort((a, b) => val(a[0]).v - val(b[0]).v); const at = all.findIndex(z => z[1] === null); if (used[4 - at] < used[at]) all.reverse(); }
    else if (all.every(z => /^[A-Z]$/.test(z[0]))) all.sort((a, b) => a[0] < b[0] ? -1 : 1);
    else { // shuffle the wrong options, then put the key in the least used place
      const w = all.slice(1); for (let i = w.length - 1; i > 0; i--) { const j = rnd(i + 1); [w[i], w[j]] = [w[j], w[i]]; }
      const min = Math.min(...used), free = [0, 1, 2, 3, 4].filter(i => used[i] === min), at = free[rnd(free.length)];
      w.splice(at, 0, all[0]); all.splice(0, 5, ...w);
    }
    const a = all.findIndex(z => z[1] === null); used[a]++;
    return { ...rest, o: all.map(z => z[0]), a, w: all.map(z => z[1]) };
  });
}
const days = [];
for (const f of fs.readdirSync(path.join(root, 'src')).filter(f => /^day-\d+\.js$/.test(f)).sort()) for (const m of require('../src/' + f)) {
  m.sections = m.sections.map((s, i) => ({ ...s, qs: place(s, 7919 * (i + 1) + m.day * 104729 + m.stage.length) }));
  const topics = new Set(m.sections.flatMap(s => s.qs.map(q => q.t))), sets = new Set(m.sections.flatMap(s => s.qs.map(q => q.set)));
  m.tips = Object.fromEntries(Object.entries(m.tips).filter(([k]) => topics.has(k))); m.sets = Object.fromEntries(Object.entries(m.sets).filter(([k]) => sets.has(k)));
  // shuffle practice options too, so the answer is not always first
  let k = 0; m.sections.forEach(s => s.qs.forEach(q => { if (q.p.o && !q.p.o.every(o => /^[A-Z]$|^(I only|II only|Either|Neither|Both|Yes|No)$/.test(o))) { const o = q.p.o.filter(z => z !== q.p.a); o.splice(k++ % q.p.o.length, 0, q.p.a); q.p.o = o; } }));
  m.sections.forEach(s => s.qs.forEach(q => { if (/^[\d, ?]+$/.test(q.p.q)) q.p.q = 'Find the missing number: ' + q.p.q; }));
  m.v = crypto.createHash('md5').update(JSON.stringify(m)).digest('hex').slice(0, 8);
  fs.writeFileSync(path.join(root, 'data', m.id + '.js'), 'window.MOCK = ' + JSON.stringify(m) + ';\n');
  days.push({ id: m.id, day: m.day, exam: m.exam, stage: m.stage, ...(m.free ? { free: true } : {}), sections: m.sections.map(s => ({ name: s.name, q: s.qs.length, marks: s.marks, sec: s.sec })) });
}
fs.writeFileSync(path.join(root, 'data', 'days.js'), 'window.DAYS = ' + JSON.stringify(days, null, 1) + ';\n');
console.log(days.map(d => d.id + ': ' + d.sections.map(s => s.q).join('+')).join('\n'));
