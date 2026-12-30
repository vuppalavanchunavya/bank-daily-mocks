// Day 2 puzzles: each clue as code. Every entry must give exactly one arrangement.
const { solve } = require('./puzzles-01');
const abs = Math.abs, adj = (x, y) => abs(x - y) === 1;
// seats around a table are numbered 1-8 clockwise. Facing the centre: left = clockwise. Facing outside: right = clockwise.
const cw = (a, b) => ((b - a) % 8 + 8) % 8, near = (a, b) => [1, 7].includes(cw(a, b));
const cross = (people, things, ok) => { const out = []; for (const p of people) { const a = {}; p.forEach((x, i) => a[x] = i + 1); for (const t of solve(things, t => ok(a, t))) out.push(p.map((x, i) => [x, t[i]])); } return out; };
const P = {
  // slots 1-8 = 12 March, 25 March, 12 April, 25 April, 12 July, 25 July, 12 September, 25 September
  dates: () => solve([...'ABCDEFGH'], a => { const m = x => Math.ceil(a[x] / 2);
    return a.C === 5 && a.F - a.C === 3 && m('A') === m('C') - 1 && a.A % 2 === 1 && a.H === a.A - 1 && a.B > a.C && a.D < a.E && a.G - a.E === 3; }),
  // M is fixed on seat 1, because a rotated circle is the same arrangement
  circle: () => solve([...'JKLMNOPQ'], a => a.M === 1 && cw(a.K, a.M) === 3 && [2, 6].includes(cw(a.K, a.P)) && cw(a.J, a.P) === 4 && cw(a.O, a.J) === 1 && cw(a.L, a.K) === 4 && !near(a.O, a.L) && !near(a.N, a.L)),
  // 1 = bottom
  boxes: () => solve([...'RSTUVWXY'], a => a.Y === 5 && a.Y - a.X === 3 && a.T === a.W + 1 && a.R - a.S === 2 && a.V < a.S && a.U === 1),
  // a row of unknown length n, facing north; returns [n, A, B, C, D]
  crowd: () => { const out = []; for (let n = 4; n <= 40; n++) { const A = 3, D = n; for (let B = 1; B <= n; B++) for (let C = 1; C <= n; C++) if (new Set([A, B, C, D]).size === 4 && abs(A - B) === 5 && C === B - 2 && abs(C - D) === 4) out.push([n, A, B, C, D]); } return out; },
  floors: () => cross(solve([...'ABCDEFG'], a => a.A === 4 && a.B - a.C === 4 && a.D === a.B + 1 && a.F > a.G && a.E < a.C), ['apple', 'banana', 'grapes', 'guava', 'mango', 'orange', 'papaya'],
    (a, t) => t.mango === a.D && a.D === 7 && t.banana === a.C + 1 && t.apple === a.A + 1 && t.orange === a.E && t.grapes === a.C && t.guava > t.papaya),
  // odd seats are corners (face the centre), even seats are middles (face outside); S is fixed on corner 1
  square: () => solve([...'STUVWXYZ'], a => a.S === 1 && cw(a.S, a.T) === 4 && cw(a.S, a.W) === 1 && (a.W % 2 ? cw(a.Z, a.W) : cw(a.W, a.Z)) === 2 && cw(a.T, a.Y) === 2 && near(a.X, a.T) && !near(a.U, a.S)),
  // slots 1-6 = 1A, 1B, 2A, 2B, 3A, 3B
  flats: () => solve([...'JKLMNO'], a => { const f = x => Math.ceil(a[x] / 2), w = x => a[x] % 2; return a.J === 4 && f('K') === f('M') + 1 && w('K') === w('M') && f('L') === f('J') - 1 && w('L') === w('J') && w('N') === w('J') && f('O') === 1; }),
  // 1 = shortest
  heights: () => solve([...'PQRSTU'], a => a.T === 3 && a.U > a.R && a.U < a.T && a.S > a.Q && a.P < a.Q),
  // slots = 1972, 1980, 1985, 1991, 1998, 2004
  years: () => solve(['Arun', 'Bela', 'Chitra', 'Dev', 'Eva', 'Firoz'], a => { const y = [1972, 1980, 1985, 1991, 1998, 2004], Y = x => y[a[x] - 1]; return 2026 - Y('Bela') === 41 && abs(a.Bela - a.Dev) === 2 && a.Arun === a.Bela + 1 && Y('Dev') > Y('Arun') && a.Firoz === 6 && Y('Eva') < Y('Chitra'); }),
  // 1 = General Manager ... 6 = Manager
  posts: () => solve([...'GHIJKL'], a => a.K === 3 && a.J - a.G === 3 && a.L === a.K + 1 && a.H !== 1)
};
module.exports = { P };
if (require.main === module) for (const k in P) { const r = P[k](); console.log(k, r.length, JSON.stringify(r.slice(0, 3))); }
