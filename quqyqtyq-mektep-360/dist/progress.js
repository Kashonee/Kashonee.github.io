import {stations} from './data.js?v=5';

// Original keys stay valid so an existing learner's progress is preserved.
export const answerKey=(station,scenario,question)=>scenario===0?`${station}-${question}`:`${station}-${scenario}-${question}`;
export function scenarioStatus(state,station,scenario){
  const questions=stations[station].scenarios[scenario].questions;
  const answers=questions.map((q,j)=>state.answers?.[answerKey(station,scenario,j)]);
  if(answers.some((a,j)=>Number.isInteger(a?.choice)&&a.choice>=0&&a.choice<3&&a.choice!==questions[j].correct))return 'failed';
  if(answers.every((a,j)=>a?.done===true&&a.choice===questions[j].correct))return 'passed';
  return 'pending';
}
export function stationProgress(state,station){
  const statuses=stations[station].scenarios.map((_,s)=>scenarioStatus(state,station,s));
  const passed=statuses.indexOf('passed');
  return {statuses,passed:passed>=0,solvedScenario:passed,active:passed>=0?passed:statuses.indexOf('pending')};
}
export function getProgress(state){
  const details=stations.map((_,i)=>stationProgress(state,i));
  const completed=details.flatMap((s,i)=>s.passed?[i]:[]);
  const failedStation=details.findIndex(s=>s.statuses.every(status=>status==='failed'));
  return {details,completed,total:stations.length,failedStation,terminated:failedStation>=0,canIssueCertificate:failedStation<0&&completed.length===stations.length};
}
