import assert from 'node:assert/strict';
import fs from 'node:fs';
import{laws,stations,sources,getSaved}from'../dist/data.js';
import{answerKey,scenarioStatus,stationProgress,getProgress}from'../dist/progress.js';
import{formatCompletionDate}from'../dist/certificate.js';
import{videos}from'../dist/videos.js';
assert.equal(videos.length,stations.length);
const videoPaths=new Set();
for(const [i,station] of stations.entries()){
  assert.equal(videos[i].length,station.scenarios.length);
  for(const video of videos[i]){
    assert.ok(!videoPaths.has(video.src),'each scenario has its own video');videoPaths.add(video.src);
    const mp4=fs.readFileSync(`dist/${video.src}`);
    assert.ok(mp4.length>100000);assert.ok(fs.statSync(`dist/${video.poster}`).size>500);
    assert.ok(mp4.indexOf(Buffer.from('moov'))<mp4.indexOf(Buffer.from('mdat')),'video metadata loads before media');
  }
}
assert.equal(laws.length,9);assert.equal(stations.length,6);assert.equal(stations.flatMap(s=>s.questions).length,18);
for(const s of stations){assert.equal(s.questions.length,3);for(const q of s.questions){assert.equal(q.options.length,3);assert.ok(Number.isInteger(q.correct)&&q.correct>=0&&q.correct<3);assert.ok(q.why.length>30)}for(const r of s.refs)assert.ok(sources[r])}
assert.deepEqual(getSaved({getItem:()=>'{broken'}),{completed:[],answers:{},read:[]});assert.deepEqual(getSaved({getItem:()=>JSON.stringify({completed:[0,0,-1,6,'1',2],read:[1,9],answers:{}})}),{completed:[0,2],read:[1],answers:{}});
for(const name of ['exterior','lobby','classroom','corridor','office','lesson','garden','staff'])for(const face of ['front','back','left','right','up','down'])assert.ok(fs.statSync(`dist/panoramas/${name}-${face}.webp`).size>500);
const signs=JSON.parse(fs.readFileSync('dist/signs.json','utf8'));assert.equal(Object.keys(signs).length,8);assert.ok(signs.lobby.length>=11);for(const entries of Object.values(signs))for(const sign of entries){assert.equal(sign.corners.length,4);assert.ok(sign.lines.length>0);for(const corner of sign.corners)assert.ok(corner.every(Number.isFinite))}
for(const f of ['dist/app.js','dist/panorama.js','dist/data.js'])assert.ok(fs.readFileSync(f,'utf8').length>100);
assert.equal(stations.flatMap(s=>s.scenarios).length,18);
assert.equal(stations.flatMap(s=>s.scenarios.flatMap(c=>c.questions)).length,54);
for(const s of stations){assert.equal(s.scenarios.length,3);for(const c of s.scenarios){assert.ok(c.scenario.length>30);assert.equal(c.questions.length,3);for(const q of c.questions){assert.equal(q.options.length,3);assert.ok(q.correct>=0&&q.correct<3);assert.ok(q.why.length>30)}for(const r of c.refs)assert.ok(sources[r])}}
const fresh=()=>({completed:[],answers:{},read:[]});
const solve=(state,i,c)=>stations[i].scenarios[c].questions.forEach((q,j)=>state.answers[answerKey(i,c,j)]={choice:q.correct,done:true,firstCorrect:true});
const fail=(state,i,c,j=0)=>state.answers[answerKey(i,c,j)]={choice:(stations[i].scenarios[c].questions[j].correct+1)%3,done:false,firstCorrect:false};
let attempt=fresh();assert.equal(getProgress(attempt).canIssueCertificate,false);
attempt.completed=[0,1,2,3,4,5];assert.equal(getProgress(attempt).canIssueCertificate,false,'flags alone never unlock a certificate');
fail(attempt,0,0,2);assert.equal(stationProgress(attempt,0).active,1);
fail(attempt,0,1,1);assert.equal(stationProgress(attempt,0).active,2);
const beforeThird=structuredClone(attempt);solve(attempt,0,2);assert.equal(getProgress(attempt).completed.length,1);assert.equal(getProgress(attempt).terminated,false);
attempt=beforeThird;fail(attempt,0,2);assert.equal(getProgress(attempt).terminated,true);assert.equal(getProgress(attempt).canIssueCertificate,false);
const restored=getSaved({getItem:()=>JSON.stringify(attempt)});assert.equal(getProgress(restored).terminated,true,'third failure remains terminal after reload');
for(let i=1;i<6;i++)solve(attempt,i,0);assert.equal(getProgress(attempt).canIssueCertificate,false,'other stations cannot override a terminal failure');
attempt=fresh();for(let i=0;i<6;i++)solve(attempt,i,0);assert.equal(getProgress(attempt).canIssueCertificate,true,'solving the first case skips both fallback cases');
attempt=fresh();for(let i=0;i<6;i++){fail(attempt,i,0);fail(attempt,i,1);solve(attempt,i,2)}assert.equal(getProgress(attempt).canIssueCertificate,true,'a successful third case passes the station');
delete attempt.answers[answerKey(5,2,2)];assert.equal(getProgress(attempt).canIssueCertificate,false,'five stations and an unfinished sixth never unlock a certificate');
assert.equal(scenarioStatus(attempt,5,2),'pending');
assert.equal(formatCompletionDate(new Date('2026-12-13T22:00:00Z')),'2026 жылғы 14 желтоқсан');
console.log('PASS: 6 stations, 18 alternative scenarios, 54 authored questions; fallback routing, third-failure termination, saved progress and certificate eligibility.');
