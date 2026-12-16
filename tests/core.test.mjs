import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {initialState,recordAnswer,chooseQuestions,daysLeft,currentStreak,validateBackup,stats} from '../src/core.js';
const bank=JSON.parse(fs.readFileSync('src/bank.json','utf8'));
test('imported bank preserves 40 questions and valid clean choices',()=>{const pdf=bank.filter(q=>q.id.startsWith('pdf-'));assert.equal(pdf.length,40);assert.equal(new Set(bank.map(q=>q.id)).size,bank.length);for(const q of pdf){assert.equal(q.choices.length,4);assert.ok(q.choices.every(c=>c.length<150&&!c.includes('PART ')&&!c.includes('Passage ')));assert.ok(q.answer>=0&&q.answer<4);if(['reading','cloze'].includes(q.category))assert.ok(q.passage.length>150);}assert.ok(bank.find(q=>q.id==='pdf-36').passage.includes('by 15 June'));});
test('diagnostic uses unseen questions balanced across four skills',()=>{let s=initialState();let qs=chooseQuestions(bank,s,'diagnostic');assert.equal(qs.length,12);for(const c of ['vocab','grammar','cloze','reading'])assert.equal(qs.filter(q=>q.category===c).length,3);recordAnswer(s,qs[0],qs[0].answer);assert.ok(!chooseQuestions(bank,s,'diagnostic').includes(qs[0]));});
test('repeated practice cannot inflate first-attempt accuracy or farm rewards',()=>{const s=initialState(),q=bank[0],wrong=(q.answer+1)%4;recordAnswer(s,q,wrong);assert.equal(s.xp,3);recordAnswer(s,q,q.answer);assert.equal(s.xp,8);const coins=s.coins;recordAnswer(s,q,wrong);recordAnswer(s,q,q.answer);assert.equal(s.xp,8);assert.equal(s.coins,coins);assert.equal(s.answers[q.id].firstCorrect,false);assert.equal(stats(bank,s)[0].correct,0);});
test('a hinted first answer is tracked as assisted, not independent success',()=>{const s=initialState(),q=bank[0];recordAnswer(s,q,q.answer,{assisted:true});assert.equal(s.answers[q.id].firstCorrect,false);assert.equal(s.answers[q.id].mastered,false);assert.equal(s.xp,3);});
test('exam countdown and streak use Vietnam calendar days',()=>{assert.equal(daysLeft('2026-11-22','2026-10-29'),24);assert.equal(daysLeft('2026-11-22','2026-11-23'),0);const s=initialState();s.sessions=[{date:'2026-10-28',count:2},{date:'2026-10-29',count:3}];assert.equal(currentStreak(s,'2026-10-29'),2);assert.equal(currentStreak(s,'2026-11-01'),0);});
test('backup rejects broken data before replacing learner history',()=>{let s=initialState();recordAnswer(s,bank[0],1);assert.equal(validateBackup(structuredClone(s),bank).xp,10);s.answers['made-up']={};assert.throws(()=>validateBackup(s,bank));});
import {mergeStates} from '../src/core.js';
test('mergeStates keeps answers with more attempts and unions sessions',()=>{
 const a=initialState(),b=initialState();
 a.answers['pdf-1']={firstCorrect:true,mastered:true,attempts:2,lastChoice:1,due:'2026-12-20',lastDate:'2026-12-16'};
 b.answers['pdf-1']={firstCorrect:true,mastered:false,attempts:1,lastChoice:0,due:'2026-12-17',lastDate:'2026-12-15'};
 b.answers['pdf-2']={firstCorrect:false,mastered:false,attempts:1,lastChoice:2,due:'2026-12-17',lastDate:'2026-12-15'};
 a.sessions=[{id:'s1',date:'2026-12-16',count:4,correct:3,seconds:100,label:'x'}];b.sessions=[{id:'s0',date:'2026-12-15',count:4,correct:2,seconds:90,label:'x'},{id:'s1',date:'2026-12-16',count:4,correct:3,seconds:100,label:'x'}];
 a.xp=50;b.xp=80;
 const m=mergeStates(a,b);
 assert.equal(m.answers['pdf-1'].attempts,2);assert.ok(m.answers['pdf-2']);assert.equal(m.sessions.length,2);assert.equal(m.xp,80);
});

test('Stage 7 bank has eight questions per unit with balanced answer positions',()=>{const s7=bank.filter(q=>q.unit);assert.equal(s7.length,72);for(let n=1;n<=9;n++)assert.equal(s7.filter(q=>q.unit===n).length,8);for(const q of s7){assert.equal(q.choices.length,4);assert.equal(new Set(q.choices).size,4);assert.ok(q.explanation.length>10);}const pos=[0,1,2,3].map(i=>s7.filter(q=>q.answer===i).length);assert.ok(Math.max(...pos)<=30);const s=initialState();s.profile.unit=3;assert.equal(validateBackup(structuredClone(s),bank).profile.unit,3);s.profile.unit=12;assert.throws(()=>validateBackup(s,bank));});
