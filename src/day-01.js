const Q = require('./01-quant'), R = require('./01-reasoning'), E = require('./01-english'), A = require('./01-awareness');
const note = 'Easy to basic-moderate level. All questions are original and PYQ-style: they follow question types reported from the IBPS Clerk 2026 papers, and none is copied from a paper.';
const base = { day: 1, exam: 'IBPS Clerk', note, tips: { ...Q.tips, ...R.tips, ...E.tips, ...A.tips } };
module.exports = [
  { ...base, id: 'day-01-prelims', stage: 'Prelims', sets: { ...Q.sets, ...R.sets, ...E.setsPrelims }, sections: [
    { name: 'English Language', short: 'English', marks: 30, sec: 1200, qs: E.prelims },
    { name: 'Numerical Ability', short: 'Numerical', kind: 'quant', marks: 35, sec: 1200, qs: Q.prelims },
    { name: 'Reasoning Ability', short: 'Reasoning', marks: 35, sec: 1200, qs: R.prelims }] },
  { ...base, id: 'day-01-mains', stage: 'Mains', note: note + ' This is a half-length Mains: half the questions, marks and time of the real paper in every section.', sets: { ...Q.sets, ...R.sets, ...E.setsMains }, sections: [
    { name: 'General / Financial Awareness', short: 'Awareness', marks: 25, sec: 600, qs: A.mains },
    { name: 'General English', short: 'English', marks: 20, sec: 1050, qs: E.mains },
    { name: 'Reasoning Ability', short: 'Reasoning', marks: 30, sec: 1050, qs: R.mains },
    { name: 'Quantitative Aptitude', short: 'Quant', kind: 'quant', marks: 25, sec: 1050, qs: Q.mains }] }
];
