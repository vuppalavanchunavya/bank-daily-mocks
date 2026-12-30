/* Daily bank mock engine. Reads MOCK from data/<id>.js; new days need no change here. */
(function(){
'use strict';
const $ = id => document.getElementById(id), L = 'ABCDE';
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');           // data is plain text; only **bold** is allowed
const fmt = s => { s = Math.max(0, Math.round(s)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
const num = x => String(+(+x).toFixed(2)).replace('-', '−');
const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const id = new URLSearchParams(location.search).get('t') || '';
const RUN = 'bdm:run:' + id, HIST = 'bdm:hist';
let M, Q = [], S = null, tick = null;

if (!/^day-\d{2,3}-(prelims|mains|drills)$/.test(id)) { location.replace('index.html'); return; }
const sc = document.createElement('script'); sc.src = 'data/' + id + '.js';
sc.onload = () => { M = window.MOCK; init(); };
sc.onerror = () => { $('start').classList.remove('hidden'); $('sTitle').textContent = 'Test not found'; $('sBody').innerHTML = '<div class="card">This test is not available yet. <a href="index.html">See all tests</a>.</div>'; };
document.head.appendChild(sc);

const show = x => ['start', 'exam', 'result'].forEach(k => $(k).classList.toggle('hidden', k !== x));
const title = () => `Day ${M.day} · ${M.stage}`;
const secQ = s => Q.filter(x => x.s === s);
const per = x => M.sections[x.s].marks / M.sections[x.s].qs.length;
const free = () => !!M.free;                                              // untimed topic practice: open sections, no negative marks
const fine = x => free() ? 0 : per(x) / 4;
const learn = () => S.mode === 'practice';

function init(){
  document.title = `${title()} mock · ${M.exam}`;
  M.sections.forEach((sec, s) => sec.qs.forEach((q, n) => Q.push({ q, s, n, i: Q.length })));
  const saved = get(RUN, null), want = new URLSearchParams(location.search).get('mode');
  if (saved && saved.v === M.v && saved.ans.length === Q.length) { S = saved; S.paused = true; openExam(); return; }
  if (want === 'practice' || want === 'exam') return begin(free() ? 'practice' : want);
  startScreen();
}
function startScreen(){
  if (free()) return freeScreen();
  show('start'); $('sTitle').innerHTML = `${esc(title())}<span class="sub">${esc(M.exam)} pattern</span>`;
  const tm = M.sections.reduce((a, s) => a + s.sec, 0), mk = M.sections.reduce((a, s) => a + s.marks, 0);
  $('sBody').innerHTML = `<div class="card"><h2>${esc(M.exam)} ${esc(M.stage)}: ${Q.length} questions, ${mk} marks, ${fmt(tm)}</h2><p>${esc(M.note)}</p>
    <div class="tablewrap"><table class="pat"><tr><th>Section</th><th>Questions</th><th>Marks</th><th>Time</th></tr>${M.sections.map(s => `<tr><td>${esc(s.name)}</td><td>${s.qs.length}</td><td>${s.marks}</td><td>${fmt(s.sec)}</td></tr>`).join('')}</table></div>
    <ul class="tight"><li>Sections open in this order, each with its own clock. A finished section stays closed.</li><li>A wrong answer loses 1/4 of that question's marks. A skipped question loses nothing.</li></ul></div>
    <div class="modes"><button class="mode" id="mP"><b>Practice mode</b><div class="meta">See right or wrong at once, with the full explanation. The clock stops while you read it.</div><span class="go">Start practice</span></button>
    <button class="mode" id="mE"><b>Exam simulation</b><div class="meta">No answers or hints until you submit. You can change answers while the section is open.</div><span class="go">Start exam</span></button></div>`;
  $('mP').onclick = () => begin('practice'); $('mE').onclick = () => begin('exam');
}
function freeScreen(){
  show('start'); $('sTitle').innerHTML = `${esc(title())}<span class="sub">Untimed, one topic at a time</span>`;
  $('sBody').innerHTML = `<div class="card"><h2>${Q.length} questions, no time limit</h2><p>${esc(M.note)}</p>
    <div class="tablewrap"><table class="pat"><tr><th>Section</th><th>Questions</th><th>Topics</th></tr>${M.sections.map(s => `<tr><td>${esc(s.name)}</td><td>${s.qs.length}</td><td>${esc([...new Set(s.qs.map(q => q.t))].join(', '))}</td></tr>`).join('')}</table></div>
    <ul class="tight"><li>Every section is open. Move between them at any time.</li><li>You see right or wrong at once, with the full explanation. Wrong answers lose nothing.</li></ul></div>
    <div class="modes"><button class="mode" id="mP"><b>Topic practice</b><div class="meta">Work slowly and learn the method. Your place is saved if you leave.</div><span class="go">Start</span></button></div>`;
  $('mP').onclick = () => begin('practice');
}
function begin(mode){
  S = { v: M.v, mode, sec: 0, cur: 0, left: M.sections.map(s => s.sec), ans: Q.map(() => null), mark: Q.map(() => 0), vis: Q.map(() => 0), time: Q.map(() => 0), tried: {}, pauses: 0, paused: false };
  history.replaceState(null, '', 'test.html?t=' + id);
  openExam();
}
function openExam(){
  show('exam'); window.scrollTo(0, 0);
  $('examTitle').innerHTML = `${esc(title())}<span class="sub">${esc(M.exam)} · ${learn() ? 'Practice mode' : 'Exam simulation'}</span>`;
  $('btnClear').classList.toggle('hidden', learn());
  go(S.cur); setPause(S.paused, true);
  S.last = Date.now(); clearInterval(tick); tick = setInterval(onTick, 250);
}
/* The clock stops when paused and, in practice mode, while an explanation is on screen. */
const running = () => !S.paused && !(learn() && S.ans[S.cur] !== null);
function onTick(){
  const now = Date.now(), dt = Math.max(0, now - S.last) / 1000; S.last = now; // never negative, even if the device clock is set back
  if (!running()) return;
  if (free()) { S.time[S.cur] += dt; clock(); if (now - (S.savedAt || 0) > 1000) save(); return; }
  const use = Math.min(dt, S.left[S.sec]);
  S.left[S.sec] -= use; S.time[S.cur] += use; clock();
  if (S.left[S.sec] <= 0.001) { S.left[S.sec] = 0; closeModal(); return nextSection(true); }
  if (now - (S.savedAt || 0) > 1000) save();
}
function save(){ S.savedAt = Date.now(); put(RUN, S); }
function clock(){ if (free()) { $('timer').textContent = 'No limit'; return; } const t = Math.ceil(S.left[S.sec]); $('timer').textContent = fmt(t); $('timer').classList.toggle('low', t <= 60); }
function setPause(p, quiet){
  if (!quiet) { onTick(); if (!S) return; if (p) S.pauses++; }
  S.paused = p; S.last = Date.now();
  $('paused').classList.toggle('hidden', !p); $('btnPause').textContent = p ? 'Resume' : 'Pause';
  $('pTime').textContent = free() ? 'Paused' : fmt(Math.ceil(S.left[S.sec]));
  ['dirPane', 'qPane', 'palPane'].forEach(k => { $(k).inert = p; $(k).style.visibility = p ? 'hidden' : ''; });
  clock(); save();
}
$('btnPause').onclick = () => setPause(!S.paused);
$('btnResume').onclick = () => setPause(false);

const status = i => S.mark[i] ? (S.ans[i] === null ? 'mr' : 'ma') : S.ans[i] !== null ? 'an' : S.vis[i] ? 'na' : 'nv';
function go(i){ onTickSafe(); S.cur = i; S.sec = Q[i].s; S.vis[i] = 1; S.last = Date.now(); render(); $('qPane').scrollTop = 0; save(); }
function onTickSafe(){ if (tick && S.last) { const now = Date.now(); if (running() && free()) S.time[S.cur] += Math.max(0, now - S.last) / 1000; else if (running()) { const u = Math.min(Math.max(0, now - S.last) / 1000, S.left[S.sec]); S.left[S.sec] -= u; S.time[S.cur] += u; } S.last = now; } }
function render(){
  const x = Q[S.cur], q = x.q, set = q.set ? M.sets[q.set] : null, a = S.ans[S.cur], locked = learn() && a !== null;
  $('main').classList.toggle('nodir', !set);
  if (set) {
    const ns = Q.filter(y => y.q.set === q.set).map(y => y.n + 1);
    if ($('dirPane').dataset.set !== q.set) { $('dirPane').dataset.set = q.set; $('dirPane').scrollTop = 0;
      $('dirPane').innerHTML = `<span class="tag">Q${ns[0]}–${ns[ns.length - 1]}</span><h3>${md(set.head)}</h3>${set.dir.map(p => `<p>${md(p)}</p>`).join('')}${set.chart ? chart(set.chart) : ''}`; }
  } else $('dirPane').dataset.set = '';
  $('qNo').textContent = `Question ${x.n + 1} of ${M.sections[x.s].qs.length}`;
  $('qMarks').textContent = free() ? 'No negative marks' : `+${num(per(x))} / −${num(per(x) / 4)}`;
  $('qText').innerHTML = md(q.q);
  $('opts').innerHTML = q.o.map((o, k) => {
    const c = locked ? (k === q.a ? 'ok' : k === a ? 'bad' : '') : a === k ? 'sel' : '';
    return `<button class="opt ${c}" data-k="${k}" ${locked ? 'disabled' : ''} aria-pressed="${a === k}"><span class="l">${L[k]}</span><span>${md(o)}</span>${c === 'ok' ? '<span class="m">✓ Correct</span>' : c === 'bad' ? '<span class="m">✗ Your answer</span>' : ''}</button>`;
  }).join('');
  $('opts').querySelectorAll('.opt').forEach(b => b.onclick = () => pick(+b.dataset.k));
  $('feedback').innerHTML = '';
  if (locked) {
    const ok = a === q.a;
    $('feedback').innerHTML = `<div class="fb ${ok ? 'ok' : 'bad'}">${ok ? '✓ Correct' : `✗ Incorrect. The correct answer is ${L[q.a]}.`}<span>${free() ? 'Read the method before you move on.' : 'The clock is stopped while you read. It starts again on the next question.'}</span></div>` +
      (ok ? `<details class="ex"><summary style="cursor:pointer;font-weight:600">Show the explanation and shortcut</summary>${explain(x, a)}</details>` : explain(x, a));
    wireTry($('feedback'));
  }
  $('btnPrev').disabled = x.n === 0;
  $('btnMark').textContent = S.mark[S.cur] ? 'Unmark' : 'Mark for Review & Next';
  $('btnNext').textContent = (free() ? S.cur === Q.length - 1 : x.n === M.sections[x.s].qs.length - 1) ? 'Save' : 'Save & Next';
  $('tabs').innerHTML = M.sections.map((s, k) => `<span class="tab ${k === S.sec ? 'on' : k < S.sec ? 'done' : ''}">${esc(s.short)}<span class="tt">${k < S.sec ? 'closed' : k > S.sec ? fmt(s.sec) : ''}</span></span>`).join('');
  if (free()) { $('tabs').innerHTML = M.sections.map((s, k) => `<button class="tab ${k === S.sec ? 'on' : ''}" data-s="${k}" aria-pressed="${k === S.sec}">${esc(s.short)}</button>`).join(''); $('tabs').querySelectorAll('button').forEach(b => b.onclick = () => { if (S.paused) return; const l = secQ(+b.dataset.s); go((l.find(y => S.ans[y.i] === null) || l[0]).i); }); }
  $('btnSec').classList.toggle('hidden', free() || !learn() || S.sec === M.sections.length - 1);
  palette(); clock();
}
function palette(){
  const list = secQ(S.sec), c = { an: 0, na: 0, nv: 0, mr: 0 };
  list.forEach(x => { const t = status(x.i); c[t === 'ma' ? 'mr' : t]++; });
  $('cAn').textContent = c.an; $('cNa').textContent = c.na; $('cNv').textContent = c.nv; $('cMr').textContent = c.mr;
  $('palSec').textContent = M.sections[S.sec].name;
  const word = { an: 'answered', na: 'not answered', nv: 'not visited', mr: 'marked for review', ma: 'answered and marked for review' };
  $('pal').innerHTML = list.map(x => `<button class="pb ${status(x.i)} ${x.i === S.cur ? 'cur' : ''}" data-i="${x.i}" aria-label="Question ${x.n + 1}, ${word[status(x.i)]}">${x.n + 1}</button>`).join('');
  $('pal').querySelectorAll('.pb').forEach(b => b.onclick = () => go(+b.dataset.i));
}
function pick(k){
  if (S.paused || (learn() && S.ans[S.cur] !== null)) return;
  onTickSafe(); S.ans[S.cur] = k; save(); render();
}
function step(){ const x = Q[S.cur], n = M.sections[x.s].qs.length; if (x.n < n - 1 || free() && S.cur < Q.length - 1) go(S.cur + 1); else { render(); save(); } }
$('btnNext').onclick = step;
$('btnMark').onclick = () => { S.mark[S.cur] = S.mark[S.cur] ? 0 : 1; if (S.mark[S.cur]) step(); else { render(); save(); } };
$('btnClear').onclick = () => { if (learn()) return; S.ans[S.cur] = null; save(); render(); };
$('btnPrev').onclick = () => { if (Q[S.cur].n > 0) go(S.cur - 1); };
$('palToggle').onclick = () => $('palPane').classList.toggle('collapsed');
function nextSection(auto){
  if (S.sec === M.sections.length - 1) return finish(auto);
  onTickSafe(); S.sec++; go(secQ(S.sec)[0].i); window.scrollTo(0, 0);
  if (auto) toast(`Time is up. ${M.sections[S.sec].name} has started.`);
}
$('btnSec').onclick = () => ask('Move to the next section?', `You can't come back to ${M.sections[S.sec].name} after this. Its remaining time is not carried over.`, 'Next section', () => nextSection(false));
$('btnSubmit').onclick = () => {
  const un = Q.filter(x => S.ans[x.i] === null).length, later = !free() && S.sec < M.sections.length - 1;
  ask('Submit the whole test?', `${Q.length - un} answered, ${un} not answered.${later ? ' You still have sections you have not opened. They will count as not attempted.' : ''}`, 'Submit test', () => finish(false));
};
function ask(h, p, yes, fn){
  $('modalBox').innerHTML = `<h3>${esc(h)}</h3><p>${esc(p)}</p><div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn" id="mNo">Go back</button><button class="btn pri" id="mYes">${esc(yes)}</button></div>`;
  $('modal').classList.remove('hidden'); $('mNo').focus();
  $('mNo').onclick = closeModal; $('mYes').onclick = () => { closeModal(); fn(); };
}
function closeModal(){ $('modal').classList.add('hidden'); }
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
function toast(t){ const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 3500); }

/* ---------------- explanations ---------------- */
function explain(x, a){
  const q = x.q, t = M.tips[q.t], set = q.set ? M.sets[q.set] : null;
  const wrong = q.o.map((o, k) => k).filter(k => k !== q.a);
  let h = `<div class="ex"><p><b>Correct answer: ${L[q.a]}. ${md(q.o[q.a])}</b></p>`;
  if (a !== null && a !== q.a) h += `<h4>Why ${L[a]} is wrong</h4><div class="mis">${md(q.w[a])}</div>`;
  if (set && set.steps) h += `<details ${a !== q.a ? 'open' : ''}><summary style="cursor:pointer;font-weight:600;margin-top:10px">How to solve the full set</summary><ol>${set.steps.map(s => `<li>${md(s)}</li>`).join('')}</ol>${set.sol ? `<div class="diagram">${diagram(set.sol)}<div class="cap">${esc(set.sol.cap)}</div></div>` : ''}</details>`;
  h += `<h4>${M.sections[x.s].kind === 'quant' ? 'Normal method' : 'Step by step'}</h4><ol>${q.e.map(s => `<li>${md(s)}</li>`).join('')}</ol>
    <h4>Easiest way in</h4><p>${md(t.how)}</p>
    <h4>Shortcut (about ${q.sec} seconds)</h4><div class="short"><p>${md(q.k)}</p><p><b>Use it when:</b> ${md(t.use)}</p><p><b>Avoid it when:</b> ${md(t.not)}</p></div>
    <h4>Common mistake</h4><p>${md(q.m || t.miss)}</p>
    <details><summary style="cursor:pointer;font-weight:600;margin-top:8px">Why the other options are wrong</summary><ul class="tight">${wrong.map(k => `<li><b>${L[k]}. ${md(q.o[k])}:</b> ${md(q.w[k])}</li>`).join('')}</ul></details>
    ${tryBox(x)}`;
  return h + (q.src ? `<p class="src">Source: <a href="${esc(q.src[1])}" target="_blank" rel="noopener">${esc(q.src[0])}</a></p>` : '') + '</div>';
}
function tryBox(x, label){
  const p = x.q.p;
  return `<div class="try" data-i="${x.i}"><div class="muted">${label || 'Similar question: check that you have understood'}</div><div class="tq">${md(p.q)}</div>
    <div class="row">${p.o ? p.o.map(o => `<button class="btn" data-v="${esc(o)}">${md(o)}</button>`).join('') : `<input inputmode="decimal" aria-label="Your answer" placeholder="Your answer"><button class="btn pri" data-chk="1">Check</button>`}</div><div class="out" aria-live="polite"></div></div>`;
}
const same = (u, v) => { const c = s => String(s).replace(/[,\s₹%]/g, '').toLowerCase(); return c(u) === c(v) || (c(u) !== '' && +c(u) === +c(v)); };
function wireTry(root, done){
  root.querySelectorAll('.try').forEach(d => {
    const i = +d.dataset.i, p = Q[i].q.p, inp = d.querySelector('input');
    const mark = v => {
      if (String(v).trim() === '') return;
      const ok = same(v, p.a); S.tried[i] = ok ? 1 : 0; if (tick) save();
      d.querySelector('.out').innerHTML = `<b style="color:${ok ? '#12653a' : '#9b2525'}">${ok ? '✓ Correct.' : `✗ Not quite. The answer is ${md(p.a)}.`}</b> ${md(p.e)}`;
      d.querySelectorAll('button,input').forEach(b => b.disabled = true); if (done) done(ok);
    };
    d.querySelectorAll('button').forEach(b => b.onclick = () => mark(b.dataset.chk ? inp.value : b.dataset.v));
    if (inp) inp.onkeydown = e => { if (e.key === 'Enter') mark(inp.value); };
  });
}

/* ---------------- result ---------------- */
function tally(list){
  const r = { n: list.length, c: 0, w: 0, u: 0, score: 0, neg: 0, max: 0, tm: 0 };
  list.forEach(x => { const a = S.ans[x.i], p = per(x); r.max += p; r.tm += S.time[x.i];
    if (a === null) r.u++; else if (a === x.q.a) { r.c++; r.score += p; } else { r.w++; r.neg += fine(x); r.score -= fine(x); } });
  return r;
}
const acc = r => r.c + r.w ? Math.round(100 * r.c / (r.c + r.w)) : null;
const accT = r => acc(r) === null ? '–' : acc(r) + '%';
const bar = p => `<div class="bar"><i style="width:${p || 0}%;background:${p >= 75 ? 'var(--green)' : p >= 50 ? 'var(--amber)' : 'var(--red)'}"></i></div>`;
function finish(auto){
  onTickSafe(); clearInterval(tick); tick = null; localStorage.removeItem(RUN);
  const all = tally(Q), secs = M.sections.map((s, k) => ({ name: s.short, ...tally(secQ(k)) }));
  const tn = [...new Set(Q.map(x => x.q.t))], topics = tn.map(t => { const l = Q.filter(x => x.q.t === t); return { t, s: M.sections[l[0].s].short, target: l.reduce((a, x) => a + x.q.sec, 0), ...tally(l) }; });
  const hist = get(HIST, []), before = hist.filter(h => h.stage === M.stage), prev = before[before.length - 1], other = free() ? null : hist.filter(h => h.stage !== M.stage && ['Prelims', 'Mains'].includes(h.stage)).pop();
  // smoothed share of correct answers, so a one-question topic does not outrank a five-question one
  const rate = r => (r.c + 1) / (r.n + 2);
  const weak = topics.filter(r => r.c < r.n).sort((a, b) => rate(a) - rate(b) || b.n - a.n).slice(0, 3);
  const strong = topics.filter(r => r.c + r.w >= 2 && r.c / r.n >= .8).sort((a, b) => rate(b) - rate(a)).slice(0, 5);
  const slow = Q.filter(x => S.time[x.i] > x.q.sec * 1.5 && S.time[x.i] > x.q.sec + 15).sort((a, b) => S.time[b.i] - S.time[a.i]);
  const rec = { id, day: M.day, exam: M.exam, stage: M.stage, mode: S.mode, date: new Date().toISOString(), score: +all.score.toFixed(2), max: Math.round(all.max), c: all.c, w: all.w, u: all.u, neg: +all.neg.toFixed(2), t: Math.round(all.tm), pauses: S.pauses,
    secs: secs.map(r => ({ name: r.name, score: +r.score.toFixed(2), max: Math.round(r.max), c: r.c, w: r.w, u: r.u, t: Math.round(r.tm) })), topics: topics.map(r => ({ t: r.t, s: r.s, n: r.n, c: r.c, w: r.w, sec: Math.round(r.tm) })) };
  hist.push(rec); put(HIST, hist.slice(-200));

  show('result'); window.scrollTo(0, 0);
  $('resTitle').innerHTML = `${esc(title())} result<span class="sub">${esc(M.exam)} · ${S.mode === 'practice' ? 'Practice mode' : 'Exam simulation'}${auto ? ' · submitted when time ran out' : ''}</span>`;
  const att = all.c + all.w, st = (k, v) => `<div class="stat"><div class="k">${k}</div><div class="v">${v}</div></div>`;
  const pct = r => r ? Math.round(100 * r.score / r.max) : null, diff = prev ? pct(rec) - pct(prev) : 0;
  const row = r => `<td>${r.n}</td><td>${r.c}</td><td>${r.w}</td><td>${r.u}</td><td>${accT(r)}${bar(acc(r))}</td><td>${num(r.score)} / ${num(r.max)}</td>`;
  const extra = pickExtra(weak, topics);
  $('resBody').innerHTML = `
  <div class="card"><h2>${num(all.score)} out of ${num(all.max)}</h2>
    <div class="stats">${st('Questions', all.n)}${st('Correct', all.c)}${st('Incorrect', all.w)}${st('Unattempted', all.u)}${st('Accuracy', accT(all))}${st('Negative marks', num(-all.neg))}${st('Time taken', fmt(all.tm))}${st('Average per question', att ? Math.round(all.tm / att) + ' s' : '–')}</div>
    <p>${prev ? `Compared with your last ${M.stage} (Day ${prev.day}, ${pct(prev)}%): <b>${diff > 0 ? '+' : ''}${num(diff)} percentage points</b>.` : `This is your first ${M.stage} result, so later tests will be compared with it.`}
    ${other ? `Your latest ${other.stage}: ${num(other.score)} / ${other.max} (${pct(other)}%).` : ''}</p>
    <p>${coach(all)}</p></div>
  <div class="card"><h2>Section by section</h2><div class="tablewrap"><table class="res"><tr><th>Section</th><th>Questions</th><th>Correct</th><th>Wrong</th><th>Skipped</th><th>Accuracy</th><th>Marks</th><th>Time</th></tr>${secs.map(r => `<tr><td>${esc(r.name)}</td>${row(r)}<td>${fmt(r.tm)}</td></tr>`).join('')}</table></div></div>
  <div class="card"><h2>Topics</h2>
    <p><b>Strong:</b> ${strong.length ? strong.map(r => esc(r.t)).join(', ') : 'none yet (needs 80% or more with at least two attempts)'}</p>
    <p><b>Weakest three:</b> ${weak.length ? weak.map(r => `${esc(r.t)} (${r.c}/${r.n})`).join(', ') : 'none, every question was correct'}</p>
    <div class="tablewrap"><table class="res"><tr><th>Topic</th><th>Questions</th><th>Correct</th><th>Wrong</th><th>Skipped</th><th>Accuracy</th><th>Marks</th><th>Your time / target</th></tr>${topics.map(r => `<tr><td>${esc(r.t)}<div class="muted">${esc(r.s)}</div></td>${row(r)}<td>${fmt(r.tm)} / ${fmt(r.target)}</td></tr>`).join('')}</table></div>
    <h3>Questions that took too long</h3>${slow.length ? `<ul class="tight">${slow.slice(0, 10).map(x => `<li>${esc(M.sections[x.s].short)} Q${x.n + 1} (${esc(x.q.t)}): ${fmt(S.time[x.i])}, target ${fmt(x.q.sec)}</li>`).join('')}</ul>` : '<p class="muted">None. You stayed close to the target times.</p>'}</div>
  <div class="card"><h2>Five extra questions from your weak topics</h2>${extra.map((x, k) => tryBox(x, `${k + 1}. ${esc(x.q.t)}`)).join('')}<p id="xScore"></p></div>
  <div class="card sheet"><h2>Revision sheet: Day ${M.day} ${esc(M.stage)}</h2>${sheet(weak)}<button class="btn noprint" id="btnPrint">Print or save as PDF</button></div>
  <div class="card"><h2>Report for your coach</h2><p>Your scores stay in this browser. Copy this and paste it into the chat to set the level of the next test.</p><textarea class="rep" id="rep" readonly aria-label="Report"></textarea><p><button class="btn pri" id="btnCopy">Copy report</button></p></div>
  <div class="card"><h2>Solutions</h2><div class="filter" id="filter"></div><div id="solutions"></div></div>`;
  wireTry($('resBody'), (() => { let n = 0, c = 0; return ok => { n++; if (ok) c++; $('xScore').innerHTML = `<b>${c} of ${n} correct.</b>`; }; })());
  $('btnPrint').onclick = () => window.print();
  $('rep').value = report(rec, weak, slow);
  $('btnCopy').onclick = async () => { try { await navigator.clipboard.writeText($('rep').value); } catch (e) { $('rep').select(); document.execCommand('copy'); } toast('Report copied'); };
  let fs = 0, ff = all.w ? 'w' : 'all';
  const chips = () => { $('filter').innerHTML = M.sections.map((s, k) => `<button class="chip ${k === fs ? 'on' : ''}" data-s="${k}">${esc(s.short)}</button>`).join('') + '<span style="width:100%"></span>' + [['all', 'All'], ['w', 'Wrong'], ['u', 'Skipped'], ['c', 'Correct']].map(([f, n]) => `<button class="chip ${f === ff ? 'on' : ''}" data-f="${f}">${n}</button>`).join('');
    $('filter').querySelectorAll('.chip').forEach(b => b.onclick = () => { if (b.dataset.s) fs = +b.dataset.s; else ff = b.dataset.f; chips(); });
    solutions(fs, ff); };
  chips();
}
function coach(r){
  const a = acc(r); if (a === null) return 'Nothing was attempted. Try practice mode first: it teaches each question as you go.';
  if (a < 70) return 'Accuracy comes first. Skip questions you are unsure of, and redo every wrong answer below before the next test.';
  if (r.u > r.n * .25) return 'Your accuracy is sound, so work on speed now. Use the shortcuts below and leave any question after about a minute.';
  if (a < 85) return 'A good base. Clear the wrong answers below, then aim for 85% accuracy before pushing speed.';
  return 'Strong accuracy. Keep it above 85% while the level rises.';
}
function pickExtra(weak, topics){
  const order = [...weak.map(r => r.t), ...topics.filter(r => !weak.includes(r)).sort((a, b) => a.c / a.n - b.c / b.n).map(r => r.t)], out = [];
  // take turns between the weak topics; questions already tried during the test come last
  const pools = order.map(t => Q.filter(x => x.q.t === t).sort((a, b) => (a.i in S.tried) - (b.i in S.tried)));
  const w = pools.slice(0, weak.length || 3); let k = 0;
  while (out.length < 5 && w.some(p => p.length)) { const p = w[k++ % w.length]; if (p.length) out.push(p.shift()); }
  for (const p of pools) while (out.length < 5 && p.length) out.push(p.shift());
  return out;
}
function sheet(weak){
  const wrong = Q.filter(x => S.ans[x.i] !== null && S.ans[x.i] !== x.q.a);
  return (weak.length ? weak.map(r => { const t = M.tips[r.t]; return `<h3>${esc(r.t)}</h3><ul class="tight"><li><b>Start:</b> ${md(t.how)}</li><li><b>Shortcut works when:</b> ${md(t.use)}</li><li><b>Avoid it when:</b> ${md(t.not)}</li><li><b>Watch for:</b> ${md(t.miss)}</li></ul>`; }).join('') : '<p>No weak topics in this test.</p>') +
    (wrong.length ? `<h3>Shortcuts from the questions you got wrong</h3><ul class="tight">${wrong.map(x => `<li><b>${esc(M.sections[x.s].short)} Q${x.n + 1}, ${esc(x.q.t)}:</b> ${md(x.q.k)}</li>`).join('')}</ul>` : '');
}
function report(r, weak, slow){
  return [`DAY ${r.day} ${r.stage.toUpperCase()} (${r.exam}, ${r.mode === 'practice' ? 'practice mode' : 'exam simulation'})`,
    `Score ${r.score}/${r.max} | correct ${r.c}, wrong ${r.w}, skipped ${r.u} | negative ${r.neg} | time ${fmt(r.t)} | pauses ${r.pauses}`,
    ...r.secs.map(s => `${s.name}: ${s.score}/${s.max}, correct ${s.c}, wrong ${s.w}, skipped ${s.u}, time ${fmt(s.t)}`),
    'Topics: ' + r.topics.map(t => `${t.t} ${t.c}/${t.n}`).join('; '),
    'Weakest: ' + (weak.map(w => w.t).join(', ') || 'none'), `Slow questions: ${slow.length}`].join('\n');
}
function solutions(s, f){
  let h = '', last = null;
  secQ(s).forEach(x => {
    const a = S.ans[x.i], r = a === null ? 'u' : a === x.q.a ? 'c' : 'w'; if (f !== 'all' && f !== r) return;
    if (x.q.set && x.q.set !== last) { const set = M.sets[x.q.set]; h += `<details class="setsol"><summary class="hd" style="cursor:pointer">${md(set.head)}</summary><div class="bd">${set.dir.map(p => `<p style="white-space:pre-line">${md(p)}</p>`).join('')}${set.chart ? chart(set.chart) : ''}</div></details>`; }
    last = x.q.set;
    h += `<details class="qsol"><summary class="qt" style="cursor:pointer">Q${x.n + 1}. ${md(x.q.q)} <span class="badge ${r}">${r === 'c' ? '✓ Correct' : r === 'w' ? '✗ Wrong' : 'Skipped'}</span><span class="tm">${fmt(S.time[x.i])}, target ${fmt(x.q.sec)}</span></summary>
      ${x.q.o.map((o, k) => `<div class="o ${k === x.q.a ? 'ok' : k === a ? 'bad' : ''}">${L[k]}. ${md(o)}${k === x.q.a ? ' ✓' : k === a ? ' ✗ your answer' : ''}</div>`).join('')}${explain(x, a)}</details>`;
  });
  $('solutions').innerHTML = h || '<p class="muted">No questions here.</p>'; wireTry($('solutions'));
}

/* ---------------- charts ---------------- */
const HUE = ['#257de0', '#e8622c', '#1e9e78', '#a66a00', '#8b5bd6'];
function chart(c){
  if (Array.isArray(c)) return c.map(chart).join('');
  const t = `<div class="ct">${md(c.title)}</div>`;
  if (c.type === 'table') return `<div class="chart">${t}${diagram({ type: 'table', head: c.head, rows: c.rows })}</div>`;
  if (c.type === 'pie') {
    const R = 100, cx = 190, cy = 150; let a = -Math.PI / 2, s = '';
    c.parts.forEach(([n, v], i) => { const b = a + v / 100 * 2 * Math.PI, m = (a + b) / 2, pt = (g, r) => `${(cx + r * Math.cos(g)).toFixed(1)},${(cy + r * Math.sin(g)).toFixed(1)}`;
      s += `<path d="M${cx},${cy} L${pt(a, R)} A${R},${R} 0 ${v > 50 ? 1 : 0} 1 ${pt(b, R)} Z" fill="${HUE[i]}" stroke="#fffdf6" stroke-width="2"><title>${esc(n)}: ${v}%</title></path>`;
      const [x, y] = pt(m, R + 14).split(','), an = Math.abs(Math.cos(m)) < .25 ? 'middle' : Math.cos(m) > 0 ? 'start' : 'end';
      s += `<text x="${x}" y="${+y + 4}" text-anchor="${an}" font-size="13" fill="#1c2430">${esc(n)} <tspan font-weight="700">${v}%</tspan></text>`; a = b; });
    return `<div class="chart">${t}<svg viewBox="0 0 380 300" width="380" role="img" aria-label="${esc(c.title + ': ' + c.parts.map(p => p[0] + ' ' + p[1] + '%').join(', '))}">${s}</svg></div>`;
  }
  if (c.type === 'bar' || c.type === 'line') {
    // exam-style figure: every value is printed, because the reader has to calculate with it
    const W = 460, H = 280, l = 44, b = 236, top = 34, n = c.cats.length, m = c.series.length, max = c.max, w = (W - l - 10) / n, y = v => b - v / max * (b - top), X = i => l + w * (i + .5);
    let s = '';
    for (let v = 0; v <= max; v += c.step) s += `<line x1="${l}" x2="${W - 10}" y1="${y(v)}" y2="${y(v)}" stroke="${v ? '#e4e2d8' : '#9aa3af'}"/><text x="${l - 7}" y="${y(v) + 4}" text-anchor="end" font-size="11.5" fill="#5b6675">${v}</text>`;
    c.cats.forEach((k, i) => { s += `<text x="${X(i)}" y="${b + 18}" text-anchor="middle" font-size="12.5" fill="#1c2430">${esc(k)}</text>`; });
    const lab = (x, yy, v) => `<text x="${x}" y="${yy}" text-anchor="middle" font-size="12" font-weight="700" fill="#1c2430" stroke="#fffdf6" stroke-width="3" paint-order="stroke">${v}</text>`;
    if (c.type === 'bar') { const bw = Math.min(24, w / (m + 1));
      c.series.forEach(([name, vals], j) => vals.forEach((v, i) => { const x = X(i) + (j - m / 2) * (bw + 2) + 1, r = Math.min(4, b - y(v));
        s += `<path d="M${x},${b} V${y(v) + r} Q${x},${y(v)} ${x + r},${y(v)} H${x + bw - r} Q${x + bw},${y(v)} ${x + bw},${y(v) + r} V${b} Z" fill="${HUE[j]}"><title>${esc(name)}, ${esc(c.cats[i])}: ${v}</title></path>` + lab(x + bw / 2, y(v) - 5, v); }));
    } else {
      c.series.forEach(([name, vals], j) => { s += `<polyline points="${vals.map((v, i) => X(i) + ',' + y(v)).join(' ')}" fill="none" stroke="${HUE[j]}" stroke-width="2"/>`; });
      c.series.forEach(([name, vals], j) => vals.forEach((v, i) => { const above = c.series.every(z => z[1][i] <= v); // the higher point is labelled above, the lower one below
        s += `<circle cx="${X(i)}" cy="${y(v)}" r="5" fill="${HUE[j]}" stroke="#fffdf6" stroke-width="2"><title>${esc(name)}, ${esc(c.cats[i])}: ${v}</title></circle>` + lab(X(i), y(v) + (above ? -10 : 19), v); }));
    }
    const key = m > 1 ? `<div class="key">${c.series.map(([name], j) => `<span><i style="background:${HUE[j]}"></i>${esc(name)}</span>`).join('')}</div>` : '';
    return `<div class="chart">${t}${key}<svg viewBox="0 0 ${W} ${H - 20}" width="${W}" role="img" aria-label="${esc(c.title + '. ' + c.series.map(([name, v]) => name + ': ' + v.map((z, i) => c.cats[i] + ' ' + z).join(', ')).join('. '))}">${s}</svg></div>`;
  }
  return '';
}

/* ---------------- diagrams (from Mock Test 3) ---------------- */
function diagram(d){
  if (d.type === 'linear') {
    if (d.n) {
      let s = '<div class="lin">';
      for (let p = 1; p <= d.n; p++) {
        const name = d.seats[p];
        s += name ? `<div class="seat">${esc(name)}<span class="ar">↑</span><span class="no">${p}</span></div>`
                  : `<div class="seat unk">?<span class="ar" style="color:#b9c4d3">↑</span><span class="no">${p}</span></div>`;
      }
      return s + '</div>';
    }
    return '<div class="lin">' + d.seats.map(([n, f, ex], i) =>
      `<div class="seat">${esc(n)}<span class="ar">${f === 'N' ? '↑' : '↓'}</span>${ex ? `<span class="ex">${esc(ex)}</span>` : ''}<span class="no">${i + 1}</span></div>`).join('') + '</div>';
  }
  if (d.type === 'double') {
    const row = (arr, ar, lab) => `<div style="display:flex;align-items:center;gap:8px;justify-content:center"><span style="font-size:12px;color:var(--muted);width:56px;text-align:right">${lab}</span><div class="lin">` +
      arr.map((n, i) => `<div class="seat" style="min-width:52px">${ar === '↑' ? '<span class="ar">↑</span>' : ''}${esc(n)}${ar === '↓' ? '<span class="ar">↓</span>' : ''}<span class="no">${i + 1}</span></div>`).join('') + '</div></div>';
    return `<div style="font-size:12px;color:var(--muted)">North</div>${row(d.r1, '↓', 'Row 1')}<div style="height:18px;border-left:2px dotted #b9c4d3;width:0;margin:4px auto"></div>${row(d.r2, '↑', 'Row 2')}<div style="font-size:12px;color:var(--muted)">South</div>`;
  }
  if (d.type === 'table')
    return '<table class="grid"><tr>' + d.head.map(x => `<th>${esc(x)}</th>`).join('') + '</tr>' +
      d.rows.map(r => '<tr>' + r.map(x => `<td>${esc(x)}</td>`).join('') + '</tr>').join('') + '</table>';
  if (d.type === 'rect') {
    // seats clockwise: top side left to right, right side, bottom side right to left, left side
    const n = d.side, G = 80, W = (n + 1) * G + 70, H = 260, x0 = 35 + G, yT = 60, yB = H - 60, pts = [];
    for (let i = 0; i < n; i++) pts.push([x0 + i * G, yT, 0, -1]);
    pts.push([W - 35, H / 2, 1, 0]);
    for (let i = n - 1; i >= 0; i--) pts.push([x0 + i * G, yB, 0, 1]);
    pts.push([35, H / 2, -1, 0]);
    let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" style="max-width:100%"><defs>` + [['rc', '#1d4f91'], ['ro', '#c27c0e']].map(([id, c]) =>
      `<marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${c}"/></marker>`).join('') +
      `</defs><rect x="80" y="104" width="${W - 160}" height="${H - 208}" fill="#eef3fa" stroke="#b9c4d3"/><text x="${W / 2}" y="${H / 2 + 4}" text-anchor="middle" font-size="11" fill="#5b6675">centre · ↻ clockwise</text>`;
    d.seats.forEach(([name, f], i) => {
      const [x, y, ux, uy] = pts[i], k = f === 'c' ? -1 : 1, c = f === 'c' ? '#1d4f91' : '#c27c0e';
      s += `<line x1="${x + k * 21 * ux}" y1="${y + k * 21 * uy}" x2="${x + k * 35 * ux}" y2="${y + k * 35 * uy}" stroke="${c}" stroke-width="2" marker-end="url(#${f === 'c' ? 'rc' : 'ro'})"/>
        <circle cx="${x}" cy="${y}" r="19" fill="#fff" stroke="${c}" stroke-width="2"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="15" font-weight="700" fill="#1c2430">${esc(name)}</text>`;
    });
    return s + '</svg>';
  }
  if (d.type === 'circle' || d.type === 'square') {
    const N = d.seats.length, W = 380, cx = W / 2, cy = W / 2, R = 125;
    let pts;
    if (d.type === 'circle') pts = d.seats.map((_, i) => { const th = (-90 + i * 360 / N) * Math.PI / 180; return [Math.cos(th), Math.sin(th)]; });
    else pts = [[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]].map(([x, y]) => [x * 0.78, y * 0.78]);
    let s = `<svg viewBox="0 0 ${W} ${W}" width="350" style="max-width:100%">
      <defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#1d4f91"/></marker>
      <marker id="ao" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#c27c0e"/></marker></defs>`;
    if (d.type === 'circle') s += `<circle cx="${cx}" cy="${cy}" r="${R - 58}" fill="#eef3fa" stroke="#b9c4d3"/>`;
    else s += `<rect x="${cx - R * .78 + 30}" y="${cy - R * .78 + 30}" width="${2 * (R * .78 - 30)}" height="${2 * (R * .78 - 30)}" fill="#eef3fa" stroke="#b9c4d3"/>`;
    s += `<text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="12" fill="#5b6675">centre</text><text x="${cx}" y="${cy + 13}" text-anchor="middle" font-size="11" fill="#9aa3af">↻ clockwise</text>`;
    d.seats.forEach(([n, f, ex], i) => {
      const [px, py] = pts[i];
      const len = Math.hypot(px, py), ux = px / len, uy = py / len;
      const x = cx + R * px, y = cy + R * py;
      const rr = ex ? 27 : 21, col = f === 'c' ? '#1d4f91' : '#c27c0e';
      // arrow from the seat towards (c) or away from (o) the centre
      const sx = x + (f === 'c' ? -1 : 1) * (rr + 2) * ux, sy = y + (f === 'c' ? -1 : 1) * (rr + 2) * uy;
      const ex2 = x + (f === 'c' ? -1 : 1) * (rr + 17) * ux, ey2 = y + (f === 'c' ? -1 : 1) * (rr + 17) * uy;
      s += `<line x1="${sx}" y1="${sy}" x2="${ex2}" y2="${ey2}" stroke="${col}" stroke-width="2" marker-end="url(#${f === 'c' ? 'ah' : 'ao'})"/>
        <circle cx="${x}" cy="${y}" r="${rr}" fill="#fff" stroke="${col}" stroke-width="2"/>
        <text x="${x}" y="${y + (ex ? 0 : 5)}" text-anchor="middle" font-size="15" font-weight="700" fill="#1c2430">${esc(n)}</text>
        ${ex ? `<text x="${x}" y="${y + 13}" text-anchor="middle" font-size="9.5" font-weight="600" fill="#c27c0e">${esc(ex)}</text>` : ''}`;
    });
    return s + '</svg>';
  }
  return '';
}
})();
