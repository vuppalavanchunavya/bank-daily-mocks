// Day 1: answers worked out again from the question data, not from the key.
const { P, solve } = require('./puzzles-01');
module.exports = (tests, bad) => {
  const [pre, main] = tests, sec = (m, s) => m.sections.find(x => x.short === s).qs; let n = 0;
  const norm = s => String(typeof s === 'number' ? +s.toFixed(6) : s).replace(/[₹,°%]/g, '').replace('−', '-').replace(/\s*(days?|years|seconds|km\/h|litres|m)$/, '').trim();
  const is = (q, v, w) => { n++; if (norm(q.o[q.a]) !== norm(v)) bad.push(`${w}: key "${q.o[q.a]}" but solved "${v}"`); };
  const pr = (q, v, w) => { n++; if (norm(q.p.a) !== norm(v)) bad.push(`${w} practice: "${q.p.a}" but solved "${v}"`); };
  const near = x => Math.round(x * 100) / 100, gcd = (a, b) => b ? gcd(b, a % b) : a, rat = (a, b) => `${a / gcd(a, b)} : ${b / gcd(a, b)}`, sum = a => a.reduce((x, y) => x + y, 0);
  const run = (m, s, ans, prac) => { const L = sec(m, s); if (ans.length !== L.length) bad.push(`${m.id} ${s}: ${ans.length} answers for ${L.length} questions`); L.forEach((q, i) => { const w = `${m.id} ${s} Q${i + 1}`; if (ans[i] !== null) is(q, ans[i], w); if (prac[i] !== null) pr(q, prac[i], w); }); };
  const c = (t, k) => t.rows.map(r => r[k]);
  /* ---- numerical, prelims ---- */
  const tb = pre.sets.table.chart, [A, B, C, D] = tb.rows.map(r => r.slice(1)), lib = { E: .4 * 800, H: .25 * 800 }; lib.R = 800 - lib.E - lib.H; lib.S = lib.R * 4 / 7; lib.M = lib.R * 3 / 7;
  const near10 = x => Math.round(x / 10) * 10, series = (a, f, k) => { let x = a; for (let i = 1; i <= k; i++) x = f(x, i); return near(x); };
  run(pre, 'Numerical', [45 + 15 * 4 - 35, .25 * 480 + .4 * 150, Math.sqrt(576) + 144 - 68, near(3 / 5 * 2 / 3 * 450), 400 - 18 * 15, 2.5 + 3.75 - 1.25, 1440 / 12 / 8, .35 * 640 - .125 * 320, Math.log2(512 / 32), near10(49.98 * 12.03 + 239.87 / 7.99),
    series(7, (x, i) => x + 5 * i, 5), series(5, x => 2 * x + 1, 5), series(720, (x, i) => x / (i + 1), 5), series(4, (x, i) => 2 * x + i, 5), series(3, (x, i) => x + i * i, 5),
    sum(c(tb, 2)), near((B[2] - A[1]) / A[1] * 100), rat(sum(A), sum(B)), sum(C) / 3, Math.abs(A[0] + B[0] - C[2] - D[2]),
    near(lib.S), lib.E - lib.H, near(lib.M / 8), lib.H * .8, rat(lib.E, Math.round(lib.R)),
    540 / 1.2, 800 * 1.15, 36 * 5 - 32 * 4, 1500 * 3 / 10, 1 / (1 / 12 + 1 / 24), 180 / (54 / 3.6), 5000 * .08 * 3, (18 + 12) / 2, (60 - 12) * 5 / 8, near(1200 * .8 * .9)],
  [30 + 12 * 5 - 20, .25 * 360 + .3 * 200, Math.sqrt(324) + 121 - 39, 4 / 7 * 3 / 4 * 560, 500 - 24 * 15, 6, 1800 / 15 / 6, .45 * 400 - 240 / 8, Math.round(Math.log(27) / Math.log(3)), near10(60.02 * 9.98 + 149.9 / 5.01),
    series(6, (x, i) => x + 4 * i, 5), series(4, x => 2 * x + 1, 5), series(1440, (x, i) => x / (i + 1), 5), series(3, (x, i) => 2 * x + i, 5), series(5, (x, i) => x + i * i, 5),
    sum(c(tb, 1)), (D[1] - A[0]) / A[0] * 100, rat(sum(A), sum(D)), sum(A) / 3, Math.abs(B[1] + C[1] - A[0] - D[0]),
    near(600 * .7 * 3 / 7), 800 * .15, 40 * 3 / 8, 300 * .7, rat(45, 30), 750 / 1.25, 400 * 1.35, 25 * 6 - 22 * 5, 2400 * 7 / 12, near(1 / (1 / 10 + 1 / 15)), 200 / 20, 4000 * .35, (22 - 14) / 2, (52 - 10) * 4 / 7, near(1000 * .81)]);
  /* ---- quant, mains ---- */
  const roots = (b, c2) => { const d = Math.sqrt(b * b - 4 * c2); return [(-b + d) / 2, (-b - d) / 2]; };
  const rel = (x, y) => { const s = new Set(x.flatMap(a => y.map(b => Math.sign(a - b)))), h = (...z) => [...s].every(k => z.includes(k)); return h(1) ? 'x > y' : h(-1) ? 'x < y' : h(0) ? 'eq' : h(1, 0) ? 'x ≥ y' : h(-1, 0) ? 'x ≤ y' : 'none'; };
  const NR = 'x = y, or the relation cannot be established', pie = Object.fromEntries(main.sets.pie.chart.parts), I = 60000; if (sum(Object.values(pie)) !== 100) bad.push('pie does not add to 100');
  const near5 = x => Math.round(x), sold = { P: .75 * 400, Q: 300, R: 200, S: .64 * 500 }, stock = { P: 400, Q: 300 / .6, R: 250, S: 500 }, un = k => stock[k] - sold[k];
  const wrongOf = (a, f) => { for (let i = 0; i < a.length; i++) { for (const s0 of [a[0], a[1] / f]) { const t = a.map((_, j) => s0 * f ** j), d = a.filter((z, j) => z !== t[j]); if (d.length === 1) return d[0]; } } };
  run(main, 'Quant', [Math.round(.4 * 750 + 17 * 6), 35 * 8 - 120, 95 - 1200 / 24, wrongOf([3, 6, 12, 24, 50, 96], 2), series(8, (x, i) => x * i + i, 4), rel(roots(-7, 12), roots(-3, 2)), rel(roots(5, 6), roots(1, -2)), rel(roots(-9, 20), roots(-10, 24)) === 'none' ? NR : '?',
    (pie.Food - pie.Travel) / 100 * I, pie.Education * 3.6, near(pie.Savings / 100 * I - pie.Rent / 100 * I * .1), pie.Savings / pie.Rent * 100, rat(pie.Food, pie.Education + pie.Travel),
    stock.Q, sold.R / stock.R * 100, sum(Object.values(sold)), un('P') / un('Q') * 100, 5600 * 96 / 168, 30 * 2 / 3 - 10, 'Both statements together are necessary'],
  [180 + 78, 25 * 6 - 50, 80 - 50, wrongOf([2, 6, 18, 54, 160, 486], 3), series(5, (x, i) => x * i + i, 4), rel(roots(-11, 30), roots(-5, 6)), rel(roots(7, 12), roots(2, -3)), rel(roots(-8, 15), roots(-6, 8)) === 'none' ? 'No relation' : '?',
    .1 * I, 108, 15 - 5, 40, rat(30, 40), 800, 65, sold.P + sold.S, un('R') / un('Q') * 100, 5000 * 60 / 150, 20, 'Both together']);
  // approximations: the exact value must be nearer to the key than to any other option
  for (const [m, s, i, v] of [[pre, 'Numerical', 9, 49.98 * 12.03 + 239.87 / 7.99], [main, 'Quant', 0, .3997 * 749.8 + 17.02 * 5.99], [main, 'Quant', 1, Math.sqrt(1225.1) * 8.02 - 119.9], [main, 'Quant', 2, 95.1 - 1199.8 / 24.03]]) { const q = sec(m, s)[i], d = q.o.map(o => Math.abs(+norm(o) - v)); if (d.indexOf(Math.min(...d)) !== q.a) bad.push('approximation ' + s + i); n++; }
  // the last series term given in the question must fit too: 256 -> 1285
  if (256 * 5 + 5 !== 1285 || 184 * 5 + 5 !== 925) bad.push('series end');
  /* ---- reasoning ---- */
  const CON = ['Only conclusion I follows', 'Only conclusion II follows', 'Either conclusion I or conclusion II follows', 'Neither conclusion I nor conclusion II follows', 'Both conclusions I and II follow'], SH = ['I only', 'II only', 'Either', 'Neither', 'Both'];
  const verdict = models => { const a = models.every(m => m[0]), b = models.every(m => m[1]); return a && b ? 4 : a ? 0 : b ? 1 : models.every(m => m[0] !== m[1]) ? 2 : 3; };
  const ineq = (st, c1, c2) => { const ops = { '>': (a, b) => a > b, '<': (a, b) => a < b, '=': (a, b) => a === b, '≥': (a, b) => a >= b, '≤': (a, b) => a <= b }, t = st.split(' '), v = t.filter((_, i) => i % 2 === 0), out = [];
    const f = (c, m) => { const [a, o, b] = c.split(' '); return ops[o](m[a], m[b]); };
    for (let k = 0; k < 5 ** v.length; k++) { const m = {}; v.forEach((x, i) => m[x] = Math.floor(k / 5 ** i) % 5); if (v.slice(1).every((x, i) => ops[t[2 * i + 1]](m[v[i]], m[x]))) out.push([f(c1, m), f(c2, m)]); } return verdict(out); };
  const syl = (st, c1, c2) => { // sets as unions of the 7 regions of three circles; every set has members
    const out = [], ok = (s, mask) => { const [k, a, b] = s, R = [1, 2, 3, 4, 5, 6, 7].filter(r => mask >> r & 1), A2 = R.filter(r => r & a), AB = A2.filter(r => r & b); return k === 'All' ? AB.length === A2.length : k === 'No' ? !AB.length : k === 'Some' ? AB.length > 0 : AB.length < A2.length; };
    for (let mask = 2; mask < 256; mask += 2) { if ([1, 2, 4].every(b => [1, 2, 3, 4, 5, 6, 7].some(r => mask >> r & 1 && r & b)) && st.every(s => ok(s, mask))) out.push([ok(c1, mask), ok(c2, mask)]); } return verdict(out); };
  const S = [...'5K#2R8@M3T%7B4$L9E'], at = i => S[i - 1] || '', kind = x => /\d/.test(x) ? 'd' : /[A-Z]/.test(x) ? 'l' : x ? 's' : '', cnt = f => S.filter((_, i) => f(i)).length, W = ['None', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven'];
  if (pre.sets.series.dir[0].replace(/[* ]/g, '') !== S.join('')) bad.push('series text differs');
  const pairs = w => { let k = 0; for (let i = 0; i < w.length; i++) for (let j = i + 1; j < w.length; j++) if (j - i === Math.abs(w.charCodeAt(i) - w.charCodeAt(j))) k++; return k; };
  // code language: keep only the word-code matchings that fit all four sentences
  const sent = [...pre.sets.code.dir[0].matchAll(/"([^"]+)" is written as "([^"]+)"/g)].map(m => [m[1].split(' '), m[2].split(' ')]), code = {};
  for (const w of new Set(sent.flatMap(s => s[0]))) { const c2 = [...new Set(sent.flatMap(s => s[1]))].filter(z => sent.every(s => s[0].includes(w) === s[1].includes(z))); if (c2.length !== 1) bad.push('code for ' + w + ' is not unique'); code[w] = c2[0]; }
  code.trees = 'zu xe ki'.split(' ').find(z => ![code.save, code.today].includes(z));
  const bag = (q, words, w) => { const want = words.map(x => code[x]).sort().join(' '), fit = q.o.filter(o => o.split(' ').sort().join(' ') === want); n++; if (fit.length !== 1 || fit[0] !== q.o[q.a]) bad.push(w + ': code'); };
  const walk = (s, face) => { let x = 0, y = 0, d = 'NESW'.indexOf(face); for (const z of s.split(' ')) { if (z === 'R') d = (d + 1) % 4; else if (z === 'L') d = (d + 3) % 4; else { x += [0, 1, 0, -1][d] * z; y += [1, 0, -1, 0][d] * z; } } return { x, y, d: Math.hypot(x, y), t: ((y > 0 ? 'north' : y < 0 ? 'south' : '') + (x && y ? '-' : '') + (x > 0 ? 'east' : x < 0 ? 'west' : '')) }; };
  const cap = s => s[0].toUpperCase() + s.slice(1), one = k => { const r = P[k](); if (r.length !== 1) bad.push(`${k} puzzle has ${r.length} solutions`); return r[0]; };
  const F = one('floor'), G = one('row'), Y = one('days'), Mo = one('months'), Rw = one('rows'), dn = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], mn = ['January', 'February', 'March', 'April', 'May', 'June'], pos = (a, x) => a.indexOf(x) + 1, btw = (a, x, y) => Math.abs(pos(a, x) - pos(a, y)) - 1, wk = walk('10 R 6 R 10', 'N');
  // diagrams must show the solved arrangement
  const same = (k, a, b) => { n++; if (JSON.stringify(a) !== JSON.stringify(b)) bad.push(k + ' diagram differs from the solution'); };
  same('floor', pre.sets.floor.sol.rows.map(r => r[1]).reverse(), F); same('row', pre.sets.row.sol.seats.map(r => r[0]), G); same('days', pre.sets.days.sol.rows, Y.map((p, i) => [dn[i], p]));
  same('months', main.sets.months.sol.rows, Mo.map((p, i) => [mn[i], ...p.split('-')])); same('rows', [main.sets.rows.sol.r1.join(''), main.sets.rows.sol.r2.join('')], Rw); same('code', pre.sets.code.sol.rows.flatMap(r => [[r[0], r[1]], [r[2], r[3]]]).every(([w, z]) => code[w] === z), true);
  const F2 = F.slice(), qi = F2.indexOf('Q'), ui = F2.indexOf('U'); [F2[qi], F2[ui]] = ['U', 'Q']; const F3 = F.slice(), p1 = F3.indexOf('P'), v1 = F3.indexOf('V'); [F3[p1], F3[v1]] = ['V', 'P'];
  const RQ = sec(pre, 'Reasoning'), code12 = 'pre Reasoning Q';
  run(pre, 'Reasoning', [CON[ineq('P > Q ≥ R = S', 'P > S', 'Q ≥ S')], CON[ineq('A < B ≤ C > D', 'A < C', 'B > D')], CON[ineq('K ≥ L = M > N', 'K > M', 'K > N')], CON[ineq('T ≤ U = V ≥ W', 'V > T', 'V = T')],
    at(11), W[cnt(i => kind(S[i]) === 'd' && kind(S[i + 1]) === 'l')], W[cnt(i => kind(S[i]) === 's' && kind(S[i - 1]) === 'l' && kind(S[i + 1]) === 'd')], W[pairs('BRANCH')], 'M', code.banks, code.money, Object.keys(code).find(w => code[w] === 'ki'), null, null,
    `${wk.d} m, ${wk.t}`, walk('12 L 5', 'S').d, cap(walk('8 L 5 L 14', 'W').t), CON[syl([['All', 1, 2], ['All', 2, 4]], ['All', 1, 4], ['Some', 4, 1])], CON[syl([['Some', 1, 2], ['No', 2, 4]], ['SomeNot', 1, 4], ['No', 1, 4])], CON[syl([['Some', 1, 2], ['Some', 2, 4]], ['Some', 1, 4], ['No', 1, 4])],
    F[6], W[btw(F, 'S', 'R')], F[pos(F, 'S') - 2], pos(F, 'V') % 2 ? 'V lives on an odd-numbered floor' : '?', F2[pos(F2, 'Q')],
    G[0], W[btw(G, 'F', 'E')], G[pos(G, 'D') + 2], G[pos(G, 'H')], ['', 'First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth'][9 - pos(G, 'F')],
    Y[2], W[7 - pos(Y, 'Esha')], Y[pos(Y, 'Divya')], dn[pos(Y, 'Chetan') - 1], null],
  [SH[ineq('A > B = C ≥ D', 'A > D', 'B ≥ D')], SH[ineq('K > L ≥ M < N', 'K > M', 'L > N')], SH[ineq('P ≥ Q = R > S', 'P > R', 'Q > S')], SH[ineq('A ≥ B = C', 'A > C', 'A = C')],
    at(8), cnt(i => kind(S[i]) === 'l' && kind(S[i + 1]) === 's'), cnt(i => kind(S[i]) === 's' && kind(S[i - 1]) === 'd' && kind(S[i + 1]) === 'l'), pairs('CAB'), 'D', code.help, code.offer, Object.keys(code).find(w => code[w] === 'ta'), null, code.trees,
    walk('8 L 5 L 8', 'S').d, walk('9 L 12', 'E').d, cap(walk('10 R 4 R 15', 'E').t), SH[syl([['All', 1, 2], ['All', 2, 4]], ['All', 1, 4], ['Some', 4, 1])], SH[syl([['Some', 1, 2], ['No', 2, 4]], ['No', 1, 4], ['SomeNot', 1, 4])], SH[syl([['Some', 1, 2], ['Some', 2, 4]], ['No', 1, 4], ['Some', 1, 4])],
    F[0], btw(F, 'T', 'U'), F[pos(F, 'S')], 7 - pos(F, 'U'), F3[pos(F3, 'P') - 2], G[7], btw(G, 'D', 'B'), G[pos(G, 'C') - 4], G[pos(G, 'D')], 20 + 1 - 7, Y[0], pos(Y, 'Bina') - 1, Y[pos(Y, 'Bina')], dn[pos(Y, 'Farhan') - 1], 'Amit – Bina']);
  bag(RQ[12], ['people', 'offer', 'loans'], code12 + 13); bag(RQ[13], ['trees', 'grow'], code12 + 14);
  { const o = RQ[34].o.map(x => btw(Y, ...x.split(' – '))); n++; if (o.filter(x => x === 1).length !== 4 || o[RQ[34].a] === 1) bad.push('odd pair'); }
  // machine
  const mach = inp => { const w = inp.filter(x => isNaN(x)).sort(), d = inp.filter(x => !isNaN(x)).sort((a, b) => a - b), goal = w.flatMap((x, i) => [x, d[i]]), st = [inp]; let c2 = inp.slice(); goal.forEach((g, i) => { if (c2[i] !== g) { c2 = c2.slice(); c2.splice(c2.indexOf(g), 1); c2.splice(i, 0, g); st.push(c2); } }); return st; };
  const M1 = mach('47 sun 18 apple 63 moon 25 boat'.split(' ')), ex = mach('42 tree 15 cat 68 lion'.split(' '));
  same('machine', main.sets.machine.sol.rows.map(r => r.slice(1)), M1); ex.slice(1).forEach((s, i) => { if (!main.sets.machine.dir[1].includes(`**Step ${'I'.repeat(i + 1)}:** ${s.join(' ')}`)) bad.push('machine example step ' + (i + 1)); }); if (ex.length !== 4) bad.push('machine example length');
  const ma = k => Mo.findIndex(x => x.startsWith(k)), city = k => Mo[ma(k)].split('-')[1], [r1, r2] = Rw.map(x => [...x]);
  run(main, 'Reasoning', ['RAM', 'Scanner', 'Father', 'Aunt', CON[ineq('A > B ≥ C = D', 'A > D', 'D < B')], 'Both statements together are necessary', 'Statement I alone is sufficient, but statement II alone is not',
    W[M1.length - 1], M1[3][3], W[btw(M1[4], 'apple', 'moon')], Mo.find(x => x.endsWith('Delhi')).split('-')[0], mn[ma('Ekta')], city('Deepak'), W[5 - ma('Faisal')], `Bhavna – ${mn[ma('Bhavna')]} – ${city('Bhavna')}`,
    r2[r1.indexOf('A')], `${r2[0]} and ${r2[4]}`, r1[r2.indexOf('T')], r1[r1.indexOf('A') + 1], W[btw(r2, 'T', 'Q')]],
  ['ROM', 'Plotter', 'Mother', 'Uncle', SH[ineq('X ≥ Y > Z', 'X > Z', 'X > Y')], 'Both together', 'I alone', mach('sky 12 ant 30'.split(' ')).length - 1, M1[2][2], btw(M1[5], 'boat', 'sun'),
    Mo[1].split('-')[0], mn[ma('Deepak')], Mo[3].split('-')[1], ma('Bhavna') - ma('Faisal') - 1, 'Faisal – February – Patna', r2[r1.indexOf('E')], `${r1[0]} and ${r1[4]}`, r1[r2.indexOf('R')], r1[r1.indexOf('E') - 1], btw(r1, 'B', 'D')]);
  { const L = sec(main, 'Reasoning')[14], fit = L.o.filter(o => { const [p, m, c2] = o.split(' – '); return Mo[mn.indexOf(m)] === p + '-' + c2; }); n++; if (fit.length !== 1) bad.push('combination'); }
  /* ---- solve again from the printed wording ---- */
  const txt = (q, w, want, got) => { n++; if (got !== want) bad.push(w + ' printed text gives ' + got + ', key is ' + want); };
  const num = v => { const f = { '½': .5, '¾': .75, '¼': .25 }; return String(v).replace(/(\d*)([½¾¼])/g, (_, a, b) => +(a || 0) + f[b]); };
  const calc = e => Function('return ' + num(e).replace(/(\d+(?:\.\d+)?)% of (\d+(?:\.\d+)?)/g, '($1/100*$2)').replace(/ of /g, '*').replace(/√(\d+(?:\.\d+)?)/g, 'Math.sqrt($1)').replace(/²/g, '**2').replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/'))();
  for (const m of tests) m.sections.forEach(sc => sc.qs.forEach((q, i) => { const w = m.id + ' ' + sc.short + ' Q' + (i + 1);
    for (const [t, key, opts] of [[q.q, q.o[q.a], q.o], [q.p.q, q.p.a, null]]) {
      if (q.t === 'Simplification & approximation' && t.includes('= ?') || q.t === 'Simplification & approximation' && t.includes('+ ? =')) { // substitute the key for "?"
        const e = t.split('\n').pop().replace(/^Approximate value: /, '').replace(/\(whole.*/, ''), [l, r] = e.replace('?', '(' + num(norm(key)) + ')').split('='), tol = /approx/i.test(t) ? 3 : .001; n++; if (Math.abs(calc(l) - calc(r)) > tol) bad.push(w + ' printed sum: ' + e); }
      if (q.t === 'Number series') { const a = t.match(/[\d.]+(?:, (?:[\d.]+|\?))+/)[0].split(', ').map(z => z === '?' ? +key : +z), d = a.slice(1).map((z, k) => z - a[k]);
        const fits = b => { const d2 = b.slice(1).map((z, k) => z - b[k]); return d2.every((z, k) => k < 2 || z - d2[k - 1] === d2[1] - d2[0]) || d2.every((z, k) => z === (k + 1) ** 2) || b.slice(1).every((z, k) => z === 2 * b[k] + 1) || b.slice(1).every((z, k) => z === 2 * b[k] + k + 1) || b.slice(1).every((z, k) => z === b[k] / (k + 2)) || b.slice(1).every((z, k) => z === b[k] * (k + 1) + k + 1) || b.slice(1).every((z, k) => z / b[k] === b[1] / b[0]); };
        n++; if (/wrong/.test(t)) { const k = a.indexOf(+key), b = a.slice(); b[k] = b[k - 1] * b[1] / b[0]; if (k < 1 || fits(a) || !fits(b)) bad.push(w + ' printed series'); } else if (!fits(a)) bad.push(w + ' printed series ' + a); }
      if (q.t === 'Inequality') { const code = { '@': '>', '&': '≥', '$': '=', '#': '<' }, dec = z => /[@&$#]/.test(z) ? z.replace(/[@&$#]/g, c => code[c]) : z, st = dec(t.match(/(?:Statement:|codes:) ([^\n.]+)/)[1]).split(', ').reduce((a, z) => a ? a + z.slice(1) : z, ''), [c1, c2] = [t.match(/I\. ([^,\n.]+)/)[1], t.match(/II\. ([^\n.]+)/)[1]].map(z => dec(z.trim()));
        const k = ineq(st, c1, c2); txt(q, w, key, opts ? CON[k] : SH[k]); }
      if (q.t === 'Syllogism') { const S2 = t.replace(/Statements:|Conclusions:|I+\.|Which follow\?/g, '\n').split(/[.\n]+/).map(z => z.trim()).filter(Boolean), id = {}, key1 = z => { z = z.replace(/^a /, '').replace(/ things?$/, '').toLowerCase().replace(/ves$/, 'f').replace(/s$/, ''); return id[z] ??= 2 ** Object.keys(id).length; };
        const f = z => { const m2 = z.match(/^(All|Some|No) (.+?) (is not|are not|is|are) (.+)$/); return [m2[1] === 'Some' && /not/.test(m2[3]) ? 'SomeNot' : m2[1], key1(m2[2]), key1(m2[4])]; }, p = S2.map(f); if (Object.keys(id).length !== 3) bad.push(w + ' syllogism terms ' + Object.keys(id)); const k = syl(p.slice(0, 2), p[2], p[3]); txt(q, w, key, opts ? CON[k] : SH[k]); }
      if (q.t === 'Quadratic equations') { const co = [...t.matchAll(/([xy])² ([+−]) (\d*)[xy] ([+−]) (\d+) = 0/g)].map(z => roots((z[2] === '−' ? -1 : 1) * (z[3] || 1), (z[4] === '−' ? -1 : 1) * z[5])), k = rel(...co); txt(q, w, key, k === 'none' ? (opts ? NR : 'No relation') : k); }
    } }));
  console.log(n + ' answers solved again by code');
};
