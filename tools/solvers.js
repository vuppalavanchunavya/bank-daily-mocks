// Shared solvers. Each one works from the wording of a question, never from the key.
const CON = ['Only conclusion I follows', 'Only conclusion II follows', 'Either conclusion I or conclusion II follows', 'Neither conclusion I nor conclusion II follows', 'Both conclusions I and II follow'], SH = ['I only', 'II only', 'Either', 'Neither', 'Both'];
const norm = s => String(typeof s === 'number' ? +s.toFixed(6) : s).replace(/[₹,°%]/g, '').replace('−', '-').replace(/\s*(days?|years|hours?|minutes|seconds|km\/h|km|litres|cm²|m²|cm|m)$/, '').trim();
const verdict = models => { const a = models.every(m => m[0]), b = models.every(m => m[1]); return a && b ? 4 : a ? 0 : b ? 1 : models.every(m => m[0] !== m[1]) ? 2 : 3; };
const OPS = { '>': (a, b) => a > b, '<': (a, b) => a < b, '=': (a, b) => a === b, '≥': (a, b) => a >= b, '≤': (a, b) => a <= b };
// st: one or more chains, separated by commas or semicolons
const ineq = (st, c1, c2) => {
  const chains = st.split(/[,;]/).map(z => z.trim().split(/\s+/)), v = [...new Set(chains.flatMap(t => t.filter((_, i) => i % 2 === 0)))], out = [], B = v.length;
  const f = (c, m) => { const [a, o, b] = c.split(' '); return OPS[o](m[a], m[b]); };
  for (let k = 0; k < B ** B; k++) { const m = {}; v.forEach((x, i) => m[x] = Math.floor(k / B ** i) % B); if (chains.every(t => t.every((x, i) => i % 2 === 0 || OPS[x](m[t[i - 1]], m[t[i + 1]])))) out.push([f(c1, m), f(c2, m)]); }
  if (!out.length) throw Error('no model for ' + st); return verdict(out);
};
// sets as unions of the regions of n circles; every set has members. A term is a bit: 1, 2, 4, 8
const syl = (st, c1, c2) => {
  const n = Math.log2(Math.max(...[...st, c1, c2].flatMap(s => s.slice(1)))) + 1, regs = Array.from({ length: 2 ** n - 1 }, (_, i) => i + 1), out = [];
  const ok = (s, R) => { const [k, a, b] = s, A = R.filter(r => r & a), AB = A.filter(r => r & b); return k === 'All' ? AB.length === A.length : k === 'No' ? !AB.length : k === 'Some' ? AB.length > 0 : k === 'Few' ? AB.length > 0 && AB.length < A.length : AB.length < A.length; };
  for (let mask = 1; mask < 2 ** regs.length; mask++) { const R = regs.filter((_, i) => mask >> i & 1); if (Array.from({ length: n }, (_, i) => 1 << i).every(b => R.some(r => r & b)) && st.every(s => ok(s, R))) out.push([ok(c1, R), ok(c2, R)]); }
  if (!out.length) throw Error('no model'); return verdict(out);
};
const walk = (s, face) => { let x = 0, y = 0, d = 'NESW'.indexOf(face); for (const z of s.split(' ')) { if (z === 'R') d = (d + 1) % 4; else if (z === 'L') d = (d + 3) % 4; else { x += [0, 1, 0, -1][d] * z; y += [1, 0, -1, 0][d] * z; } } return { x, y, d: Math.hypot(x, y), t: ((y > 0 ? 'north' : y < 0 ? 'south' : '') + (x && y ? '-' : '') + (x > 0 ? 'east' : x < 0 ? 'west' : '')) }; };
const roots = (b, c) => { const d = Math.sqrt(b * b - 4 * c); return [(-b + d) / 2, (-b - d) / 2]; };
const rel = (x, y) => { const s = new Set(x.flatMap(a => y.map(b => Math.sign(a - b)))), h = (...z) => [...s].every(k => z.includes(k)); return h(1) ? 'x > y' : h(-1) ? 'x < y' : h(0) ? 'eq' : h(1, 0) ? 'x ≥ y' : h(-1, 0) ? 'x ≤ y' : 'none'; };
const num = v => { const f = { '½': .5, '¾': .75, '¼': .25 }; return String(v).replace(/(\d*)([½¾¼])/g, (_, a, b) => +(a || 0) + f[b]); };
const calc = e => Function('return ' + num(e).replace(/(\d+(?:\.\d+)?)% of (\d+(?:\.\d+)?)/g, '($1/100*$2)').replace(/ of /g, '*').replace(/∛(\d+)/g, 'Math.cbrt($1)').replace(/√(\d+(?:\.\d+)?)/g, 'Math.sqrt($1)').replace(/²/g, '**2').replace(/³/g, '**3').replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/'))();
module.exports = { CON, SH, norm, verdict, ineq, syl, walk, roots, rel, num, calc };
