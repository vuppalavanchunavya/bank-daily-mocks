// q(topic, question, correct, wrongs, steps, shortcut, target seconds, practice, more)
// wrongs: four [option, why it is wrong]. practice: [question, answer, explanation, options?]
// fixed(topic, question, options, index, reasons, ...) keeps the option order (error spotting, conclusions).
const base = (t, q, e, k, s, p, more) => ({ t, q, e, k, sec: s, p: { q: p[0], a: String(p[1]), e: p[2], ...(p[3] ? { o: p[3] } : {}) }, ...(more || {}) });
exports.q = (t, q, r, x, e, k, s, p, more) => ({ ...base(t, q, e, k, s, p, more), r: String(r), x: x.map(([a, b]) => [String(a), b]) });
exports.fixed = (t, q, o, a, w, e, k, s, p, more) => ({ ...base(t, q, e, k, s, p, more), o, a, w });
exports.on = (set, list) => list.map(z => ({ ...z, set }));
