/* Preparation uses fresh questions and keeps archive work and practice evidence separate. */
window.OLYMPIAD_PREP = (() => {
 'use strict';
 const {stages,archive}=window.OLYMPIAD_PREP_DATA;
 const labels={district:'Аудандық',regional:'Облыстық',national:'Республикалық'};
 const empty=()=>({answers:{},submitted:false,production:''});
 const normal=value=>String(value??'').normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").trim().replace(/[.!?]+$/,'').trim().replace(/\s+/g,' ');
 let ctx;
 const E=value=>ctx.esc(value);
 const link=(path,label,style='btn light')=>`<a class="${style}" href="#${path}">${E(label)}</a>`;
 const base=grade=>grade===8?'/grade8/prep':'/grade11';
 const archivePath=(grade,stage='')=>grade===8?'/grade8':'/grade11/archive'+(stage?'/'+stage:'');
 const title=(label,sub)=>`<div class="page-head"><div><h1>${E(label)}</h1><p>${E(sub)}</p></div></div>`;
 const key=(grade,stage,phase)=>grade+'/'+stage+'/'+phase;
 const keyParts=id=>{
  if(typeof id!=='string')return null;
  const [rawGrade,stage,rawPhase,extra]=id.split('/'),grade=Number(rawGrade),phase=Number(rawPhase);
  if(extra!==undefined||!['8','11'].includes(rawGrade)||!Object.hasOwn(labels,stage)||!['0','1'].includes(rawPhase))return null;
  return {grade,stage,phase,form:stages[grade][stage].forms[phase]};
 };
 const data=()=>ctx.getState().olympiadPrep;
 const record=(grade,stage,phase)=>data()[key(grade,stage,phase)]||empty();

 function sanitize(raw){
  const result={};
  if(!raw||typeof raw!=='object')return result;
  for(const [id,entry] of Object.entries(raw)){
   const parsed=keyParts(id);
   if(!parsed||!entry||typeof entry!=='object')continue;
   const row=empty();
   parsed.form.items.forEach((_,i)=>{
    if(typeof entry.answers?.[i]==='string')row.answers[i]=entry.answers[i].slice(0,500);
   });
   row.submitted=entry.submitted===true&&Object.values(row.answers).some(s=>normal(s));
   if(parsed.form.production&&typeof entry.production==='string')row.production=entry.production.slice(0,16000);
   result[id]=row;
  }
  return result;
 }

 function results(form,entry){
  return form.items.map((item,i)=>{
   const answer=normal(entry.answers[i]);
   return answer?item.answers.some(value=>normal(value)===answer)?'correct':'wrong':'blank';
  });
 }
 const score=(result,type)=>result.filter(value=>value===type).length;

 function overview(grade){
  ctx.shell(title(grade+' сынып · Олимпиадаға дайындық','Өткен нұсқалар тапсырма түрін көрсетеді. Дағдыны жаңа мәтін мен жаңа сұрақ арқылы жаттықтыр.')+
   `<div class="tools-row">${link(archivePath(grade),'Өткен олимпиадалар архиві')}${grade===11?link('/path','Жеке оқу жолым','text-link'):''}</div>
   <section class="card spaced"><h2>Бір кезеңге арналған дайындық реті</h2><ol>
   <li><strong>Бастапқы тексеру.</strong> 5–10 минут. Төменнен кезеңді таңдап, жаңа тапсырмаларға көмексіз жауап бер.</li>
   <li><strong>Жаттығу.</strong> Қате кеткен дағдыға екі қысқа сабақ бөл. Бірінші сабақта ережені түсін, екіншісінде оны басқа мысалға қолдан.</li>
   <li><strong>Жаңа тексеру.</strong> Бірнеше күннен кейін басқа мәтін мен сұраққа жауап бер. Алғашқы тексерумен бірдей дағды салыстырылады.</li>
   <li><strong>Толық сынақ.</strong> Кілтін әлі ашпаған архив нұсқасын орында. Уақыт пен талапты сол нұсқаның өзінен ал.</li></ol></section>
   <div class="study-questions spaced">${Object.entries(stages[grade]).map(([stage,s])=>{
    const first=record(grade,stage,0),second=record(grade,stage,1);
    return `<section class="card"><h2>${E(labels[stage])} кезең</h2><p>${E(s.focus)}</p><p class="note">${E(s.evidence)}</p>
      <div class="tools-row">${link(base(grade)+'/'+stage,first.submitted?'Алғашқы жауаптарды қарау':'Бастапқы тексеруді бастау','btn')}${first.submitted?link(base(grade)+'/'+stage+'/check',second.submitted?'Жаңа тексеру нәтижесі':'Жаңа тексеруге өту'):''}</div></section>`;
   }).join('')}</div>`,grade+' сынып · Дайындық жоспары');
 }

 function workbook(grade,stage,phase){
  const section=stages[grade][stage],form=section.forms[phase],id=key(grade,stage,phase),entry=record(grade,stage,phase),first=record(grade,stage,0);
  const outcomes=results(form,entry);
  const firstOutcomes=results(section.forms[0],first);
  const back=base(grade),stagePath=back+'/'+stage;
  const compare=phase===1&&entry.submitted?form.items.map((item,i)=>{
   const status={correct:'дұрыс',wrong:'қайта қарау керек',blank:'жауап жоқ'};
   return `<li>${E(item.skill)}: ${status[firstOutcomes[i]]} → ${status[outcomes[i]]}</li>`;
  }).join(''):'';
  let message=phase===1?'Сол дағдыларды басқа тапсырмамен тексер.':'Жауап жіберілген соң түсіндірме мен келесі жаттығуды көресің.';
  if(entry.submitted)message=`${score(outcomes,'correct')} дұрыс · ${score(outcomes,'wrong')} қайта қарау керек · ${score(outcomes,'blank')} жауапсыз.`;
  const work=form.items.map((item,i)=>{
   const inputId='prep-answer-'+i;
   const outcome=outcomes[i];
   const feedback=outcome==='blank'?'Жауап берілмеді. Бұл дағды бойынша дәлел жоқ.':outcome==='correct'?'Дұрыс.':'Қайта қара.';
   return `<section class="card"><h2>${i+1}. ${E(item.skill)}</h2><label for="${inputId}" lang="en">${E(item.prompt)}</label>
     <input class="answer-input" id="${inputId}" data-prep-field="${i}" data-prep-id="${id}" value="${E(entry.answers[i]||'')}" maxlength="500" lang="en" spellcheck="false" autocomplete="off" ${entry.submitted||!ctx.canPractice?'readonly':''}>
     ${entry.submitted?`<div class="feedback ${outcome==='wrong'?'wrong':''}"><strong>${feedback}</strong><p>Жауап: <b lang="en">${E(item.answers.join(' / '))}</b>. ${E(item.why)}</p>${outcome==='wrong'&&item.practice?link(item.practice,'Осы дағдыны жаттықтыру','text-link'):''}</div>`:''}</section>`;
  }).join('');
  const production=form.production?`<section class="card spaced"><h2>${form.production.startsWith('Speaking:')?'Speaking · мұғаліммен':'Writing · мұғаліммен'}</h2>
    <label for="prep-production" lang="en">${E(form.production)}</label>
    <textarea class="writing-area spaced" id="prep-production" data-prep-field="production" data-prep-id="${id}" maxlength="16000" lang="en" ${!ctx.canPractice?'readonly':''}>${E(entry.production)}</textarea>
    <p class="note">Мәтінді немесе сөйлеу жоспарын сақта. Мұғаліммен үш өлшемді тексер: тапсырманы орындау, ойдың құрылымы және тілдің анықтығы.</p></section>`:'';
  ctx.shell(title(labels[stage]+' кезең · '+(phase?'Жаңа тексеру':'Бастапқы тексеру'),message)+
   `<div class="tools-row">${link(back,'Дайындық жоспарына оралу','text-link')}${phase?link(stagePath,'Алғашқы тексеру','text-link'):''}</div>
   <p class="note spaced">Жауапты білмесең, бос қалдыр. Бос жауаптан әлсіздік туралы қорытынды жасалмайды.</p>
   ${form.audio?`<section class="card spaced"><h2>Тыңдалым</h2><p>Жаңа мәтінді екі рет тыңдап көр.</p><audio controls preload="none" src="materials/practice/listening-${form.audio}.mp3">Аудионы ашу үшін басқа браузер қолданып көр.</audio></section>`:''}
   <div class="study-questions spaced">${work}</div>
   ${entry.submitted?`<section class="card spaced"><h2>${compare?'Дағды бойынша салыстыру':'Келесі қадам'}</h2>${compare?`<ul>${compare}</ul>`:''}<p>${E(section.train)}</p>
       <div class="tools-row">${!phase?link(stagePath+'/check','Дайын болғанда жаңа тексеруге өту','btn'):link(archivePath(grade,stage),'Архивтен толық нұсқа таңдау','btn')}</div></section>`:
     ctx.canPractice?`<div class="tools-row spaced"><button class="btn" type="button" data-action="prep-submit" data-prep-id="${id}">Жауаптарды тексеру</button><span class="note" id="prep-message" role="status"></span></div>`:''}
   ${production}`,grade+' сынып · '+(phase?'Жаңа тексеру':'Бастапқы тексеру'));
 }

 function seniorArchive(stage){
  const files=stage?archive.filter(file=>file.stage===stage):archive;
  const asset=(name,label)=>`<a class="text-link" href="materials/grade11/${E(name)}" target="_blank" rel="noopener">${E(label)}</a>`;
  ctx.shell(title('11 сынып · Өткен олимпиадалар','Бұрынғы аудандық, облыстық және республикалық тапсырмалар. Шарттар нұсқадан нұсқаға өзгереді.')+
   `<div class="tools-row">${link('/grade11','Дайындық жоспары','btn')}${link('/grade11/archive','Барлық кезең')}${Object.entries(labels).map(([id,label])=>link('/grade11/archive/'+id,label)).join('')}</div>
   <div class="study-questions spaced">${files.map(file=>`<section class="card"><h2>${E(labels[file.stage])} · ${E(file.year)}</h2>
   <p>${E(file.types)} · ${file.minutes} минут</p><div class="tools-row">${asset(file.paper,'Түпнұсқа тапсырма (PDF)')}${file.speaking?asset(file.speaking,'II тур · Speaking (PDF)'):''}</div>
   <details class="spaced"><summary>Жауап кілтін ашу</summary>${asset(file.keys,file.keys.endsWith('txt')?'11 сынып кілтінен үзінді':'Жауап кілті (PDF)')}</details></section>`).join('')}</div>
   <p class="note spaced">Түпнұсқа аудиосы көрсетілмеген нұсқаларды пайдаланғанда тыңдалым нәтижесін жалпы балға қоспа. Оқу жоспарында бөлек жаңа тыңдалым жаттығулары бар. <a class="text-link" href="https://daryn.kz/ru/respa/" target="_blank" rel="noopener">«Дарын» олимпиада архиві</a></p>`,'11 сынып · Олимпиада архиві');
 }

 function route(parts){
  const grade=parts[0]==='grade8'&&parts[1]==='prep'?8:parts[0]==='grade11'?11:0;
  if(!grade)return false;
  const stage=parts[grade===8?2:1];
  if(grade===11&&stage==='archive'){seniorArchive(Object.hasOwn(labels,parts[2])?parts[2]:'');return true;}
  if(!Object.hasOwn(labels,stage)){overview(grade);return true;}
  const retest=parts[grade===8?3:2]==='check';
  const canRetest=record(grade,stage,0).submitted;
  if(retest&&!canRetest)history.replaceState(history.state,'','#'+base(grade)+'/'+stage);
  workbook(grade,stage,Number(retest&&canRetest));
  return true;
 }

 function input(el){
  if(!ctx.canPractice)return;
  const id=el.dataset.prepId,parsed=keyParts(id),field=el.dataset.prepField;
  if(!parsed)return;
  const entry=data()[id]??(data()[id]=empty());
  if(field==='production'&&parsed.form.production)entry.production=el.value.slice(0,16000);
  else if(!entry.submitted&&/^\d$/.test(field)&&parsed.form.items[Number(field)])entry.answers[field]=el.value.slice(0,500);
  else return;
  ctx.save();
 }

 function submit(id){
  if(!ctx.canPractice||!keyParts(id))return;
  const entry=data()[id];
  if(!entry||!Object.values(entry.answers).some(answer=>normal(answer))){
   document.getElementById('prep-message').textContent='Тексеру үшін кемінде бір жауап енгіз.';
   return;
  }
  if(entry.submitted)return;
  entry.submitted=true;
  ctx.save();
  ctx.render();
 }

 function teacherSummary(prep){
  const rows=Object.entries(prep||{}).map(([id,entry])=>{
   const {grade,stage,phase,form}=keyParts(id);
   const outcome=results(form,entry);
   if(!entry.submitted&&!entry.production.trim())return '';
   return `<details><summary>${grade} сынып · ${E(labels[stage])} · ${phase?'Жаңа тексеру':'Бастапқы тексеру'}</summary>
    ${entry.submitted?`<p>${score(outcome,'correct')} дұрыс · ${score(outcome,'wrong')} қате · ${score(outcome,'blank')} жауапсыз.</p>
    <ul>${form.items.map((item,i)=>`<li>${E(item.skill)}: <span lang="en">${E(entry.answers[i]||'—')}</span> · ${{correct:'дұрыс',wrong:'қайта қарау',blank:'дәлел жоқ'}[outcome[i]]}</li>`).join('')}</ul>`:''}
    ${entry.production.trim()?`<p lang="en">${E(form.production)}</p><div class="teacher-text" lang="en">${E(entry.production)}</div>`:''}</details>`;
  }).join('');
  return rows?`<section class="card spaced"><h2>Жаңа дайындық тапсырмалары</h2>${rows}</section>`:'';
 }

 return {init:context=>{ctx=context;},route,input,submit,sanitize,teacherSummary};
})();
