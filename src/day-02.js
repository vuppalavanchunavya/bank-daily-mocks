const Q = require('./02-quant'), R = require('./02-reasoning'), E = require('./02-english'), A = require('./02-awareness'), T = require('./02-drills');
const note = 'Easy to basic-moderate level, one small step above Day 1. All questions are original and PYQ-style: they follow question types that candidates reported from the SBI Clerk 2026 papers, and none is copied from a paper.';
const base = { day: 2, exam: 'SBI Clerk', note, tips: { ...Q.tips, ...R.tips, ...E.tips, ...A.tips } };
module.exports = [
  { ...base, id: 'day-02-prelims', stage: 'Prelims', sets: { ...Q.sets, ...R.sets, ...E.setsPrelims }, sections: [
    { name: 'English Language', short: 'English', marks: 30, sec: 1200, qs: E.prelims },
    { name: 'Numerical Ability', short: 'Numerical', kind: 'quant', marks: 35, sec: 1200, qs: Q.prelims },
    { name: 'Reasoning Ability', short: 'Reasoning', marks: 35, sec: 1200, qs: R.prelims }] },
  { ...base, id: 'day-02-mains', stage: 'Mains', note: note + ' This is a half-length Mains: half the questions, marks and time of the real paper in every section.', sets: { ...Q.sets, ...R.sets, ...E.setsMains }, sections: [
    { name: 'General / Financial Awareness', short: 'Awareness', marks: 25, sec: 1050, qs: A.mains },
    { name: 'General English', short: 'English', marks: 20, sec: 1050, qs: E.mains },
    { name: 'Quantitative Aptitude', short: 'Quant', kind: 'quant', marks: 25, sec: 1350, qs: Q.mains },
    { name: 'Reasoning Ability & Computer Aptitude', short: 'Reasoning', marks: 30, sec: 1350, qs: R.mains }] },
  { ...base, id: 'day-02-drills', stage: 'Topic Practice', free: true, tips: T.tips, note: 'Question types that did not fit in today\'s two mocks. All questions are original and PYQ-style.', sets: T.sets, sections: [
    { name: 'Quantitative Aptitude', short: 'Quant', kind: 'quant', marks: 20, sec: 0, qs: T.quant },
    { name: 'Reasoning Ability', short: 'Reasoning', marks: 20, sec: 0, qs: T.reasoning },
    { name: 'English Language', short: 'English', marks: 14, sec: 0, qs: T.english },
    { name: 'General Awareness', short: 'Awareness', marks: 6, sec: 0, qs: T.awareness }] }
];
