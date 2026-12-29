// Day 1 puzzles: each clue as code. solve() lists every arrangement that fits all clues.
function* perms(a, n = a.length) { if (n <= 1) { yield a.slice(); return; } for (let i = 0; i < n; i++) { yield* perms(a, n - 1); const j = n % 2 ? 0 : i; [a[n - 1], a[j]] = [a[j], a[n - 1]]; } }
const solve = (names, ok) => { const out = []; for (const p of perms(names.slice())) { const at = {}; p.forEach((x, i) => at[x] = i + 1); if (ok(at, p)) out.push(p); } return out; };
const adj = (x, y) => Math.abs(x - y) === 1;
const P = {
  // index 1 = floor 1
  floor: () => solve([...'PQRSTUV'], a => a.P - a.Q === 4 && a.R === a.P + 1 && a.T === a.Q - 1 && a.S % 2 === 0 && a.U > a.V),
  // seat 1 = left end, all face north
  row: () => solve([...'ABCDEFGH'], a => a.A === 3 && Math.abs(a.A - a.B) === 3 && a.C === a.B + 2 && a.E === a.B + 1 && a.D === a.A - 1 && adj(a.F, a.A) && !adj(a.G, a.B)),
  // 1 = Monday
  days: () => solve(['Amit', 'Bina', 'Chetan', 'Divya', 'Esha', 'Farhan', 'Gita'], a => a.Bina === 4 && a.Bina - a.Amit === 2 && a.Chetan === a.Esha + 1 && a.Farhan > a.Chetan && a.Divya < a.Gita),
  months: () => {
    const out = [];
    for (const p of solve(['Anil', 'Bhavna', 'Charu', 'Deepak', 'Ekta', 'Faisal'], a => [1, 3, 5].includes(a.Anil) && a.Bhavna - a.Anil === 2 && a.Faisal === a.Charu + 1 && a.Deepak > a.Ekta))
      for (const c of solve(['Delhi', 'Goa', 'Jaipur', 'Kochi', 'Patna', 'Surat'], c => { const a = {}; p.forEach((x, i) => a[x] = i + 1);
        return c.Kochi === 5 && a.Charu === c.Goa && a.Ekta === c.Surat && c.Delhi === c.Patna + 1 && a.Deepak !== c.Delhi; })) out.push(p.map((x, i) => x + '-' + c[i]));
    return out;
  },
  // both rows numbered from the west (left of the page). A-E in row 1 face south: right = west. P-T in row 2 face north: right = east.
  rows: () => {
    const out = [];
    for (const r1 of solve([...'ABCDE'], a => a.A === 3 && a.B === a.A - 2 && adj(a.C, a.B)))
      for (const r2 of solve([...'PQRST'], b => { const a = {}; r1.forEach((x, i) => a[x] = i + 1);
        return b.P === a.C && b.Q === b.P + 2 && b.R === a.D && [1, 5].includes(b.R) && b.S === b.Q - 1; })) out.push([r1.join(''), r2.join('')]);
    return out;
  }
};
module.exports = { P, perms, solve };
if (require.main === module) for (const k in P) console.log(k, JSON.stringify(P[k]()));
