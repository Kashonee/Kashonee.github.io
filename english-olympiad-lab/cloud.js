/* Supabase Auth + database RLS. Public project key only; passwords are not stored. */
(() => {
'use strict';
const config=window.LAB_CLOUD_CONFIG||{},url=String(config.url||'').replace(/\/$/,''),key=String(config.publishableKey||'');
const enabled=/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url)&&/^sb_publishable_[A-Za-z0-9_-]{12,}$/.test(key);
const C={enabled,user:null,profile:null,initialPayload:null,feedback:[],revision:0,status:enabled?'Қосылуда':'Сервер қосылмаған',conflict:false};
window.LAB_CLOUD=C;
const authKey='olympiad-auth:'+url,pendingKey=()=>`olympiad-pending:${url}:${C.user.id}`;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let session=null,refreshing=null,pending=null,uploading=null,delay=null,listener=()=>{},started=false,students=[],rows=[],feedbackRows=[];
const stable=v=>JSON.stringify(v&&typeof v==='object'?Array.isArray(v)?v.map(x=>JSON.parse(stable(x))):Object.fromEntries(Object.keys(v).sort().map(k=>[k,JSON.parse(stable(v[k]))])):v);
function announce(status){C.status=status;listener(status);}
C.onStatus=fn=>{listener=fn;};
function authStore(){try{session?sessionStorage.setItem(authKey,JSON.stringify(session)):sessionStorage.removeItem(authKey);}catch{/* A blocked session store only requires signing in again after reload. */}}
function rememberPending(){if(!C.user)return;try{if(pending)localStorage.setItem(pendingKey(),JSON.stringify({revision:C.revision,payload:pending}));else localStorage.removeItem(pendingKey());}catch{announce('Жергілікті көшірме сақталмады; серверге жіберуді тексер.');}}
async function raw(path,options={},auth=true){
 const {timeoutMs=15000,...fetchOptions}=options;
 const headers={'apikey':key,'Content-Type':'application/json',...options.headers};if(auth&&session?.access_token)headers.Authorization='Bearer '+session.access_token;
 const controller=typeof AbortController==='function'?new AbortController():null,timer=controller?setTimeout(()=>controller.abort(),timeoutMs):null;
 let response;try{response=await fetch(url+path,{...fetchOptions,headers,cache:'no-store',...(controller?{signal:controller.signal}:{})});}catch{const e=new Error('Серверге қосылу мүмкін емес. Интернетті тексер.');e.offline=true;throw e;}finally{if(timer)clearTimeout(timer);}
 const text=await response.text();let data;try{data=text?JSON.parse(text):null;}catch{throw new Error('Сервер жауабы оқылмады.');}
 if(!response.ok){const e=new Error(response.status===409?'Басқа құрылғы жаңа нұсқа сақтады.':response.status===401?'Кіру мерзімі аяқталды.':response.status===429?'Тым көп әрекет. Біраздан кейін қайтала.':'Сұрау орындалмады. Тіркелгіні және база баптауын тексер.');e.status=response.status;const code=data?.error_code||data?.code;e.authCode=typeof code==='string'&&/^[a-z][a-z0-9_]{0,79}$/.test(code)?code:null;e.reviewReason=typeof data?.reason==='string'?data.reason:null;if(response.status===401&&/^invalid api key\.?$/i.test(String(data?.message||'')))e.authCode='invalid_api_key';throw e;}
 return data;
}
async function refresh(){if(refreshing)return refreshing;refreshing=(async()=>{if(!session?.refresh_token)throw new Error('Қайта кіру қажет.');const data=await raw('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:JSON.stringify({refresh_token:session.refresh_token})},false);session=data;session.expires_at=data.expires_at||Math.floor(Date.now()/1000)+data.expires_in;authStore();})();try{await refreshing;}finally{refreshing=null;}}
async function api(path,options={}){if(!session)throw new Error('Алдымен жүйеге кір.');if(session.expires_at*1000<Date.now()+30000)await refresh();try{return await raw(path,options);}catch(e){if(e.status!==401)throw e;await refresh();return raw(path,options);}}
async function loadIdentity(){const user=await api('/auth/v1/user');const profiles=await api('/rest/v1/lab_profiles?select=id,login,display_name,role,teacher_id,school_grade&id=eq.'+encodeURIComponent(user.id));if(profiles.length!==1)throw new Error('Бұл тіркелгіге рөл әлі тағайындалмаған. Мұғалімге хабарлас.');C.user=user;C.profile=profiles[0];if(!['student','teacher'].includes(C.profile.role))throw new Error('Тіркелгі рөлі сәйкес емес.');}
async function loadProgress(){if(C.profile.role!=='student')return;const records=await api('/rest/v1/lab_progress?select=payload,revision,updated_at&student_id=eq.'+C.user.id);const row=records[0];C.revision=row?.revision||0;C.initialPayload=row?.payload||null;C.feedback=await api('/rest/v1/lab_feedback?select=*&student_id=eq.'+C.user.id);
 try{const old=JSON.parse(localStorage.getItem(pendingKey())||'null');if(old?.payload){if(row&&stable(old.payload)===stable(row.payload)){localStorage.removeItem(pendingKey());}else{pending=old.payload;if(old.revision===C.revision)C.initialPayload=pending;else C.conflict=true;}}}catch{announce('Бұрынғы жіберілмеген көшірмені тексеру қажет.');C.conflict=true;}
 if(!C.conflict)announce(pending?'Жіберілмеген жұмыс қалпына келтірілді.':row?'Серверден соңғы нұсқа ашылды.':'Жаңа тіркелгі — алғашқы жұмыс әлі сақталмаған.');
}
C.login=async(login,password)=>{if(!enabled)throw new Error('Сервер әлі қосылмаған.');login=String(login).trim().toLowerCase();if(!/^[a-z0-9][a-z0-9._-]{2,39}$/.test(login))throw new Error('Логин: 3–40 латын әрпі, сан, нүкте, сызықша.');let result;try{result=await raw('/auth/v1/token?grant_type=password',{method:'POST',body:JSON.stringify({email:login+'@'+(config.loginDomain||'olympiad-lab.invalid'),password})},false);}catch(e){const messages={email_not_confirmed:'Тіркелгінің email мекенжайы расталмаған. Supabase Authentication → Users бөлімінде растауды тексер.',email_provider_disabled:'Supabase жобасында email және құпиясөз арқылы кіру өшірілген.',user_banned:'Бұл тіркелгіге кіру уақытша бұғатталған.',invalid_api_key:'Сайттың Supabase ашық кілті қабылданбады. Жоба баптауын тексер.',invalid_credentials:'Логин немесе құпиясөз дұрыс емес.'};if(Object.hasOwn(messages,e.authCode))throw new Error(messages[e.authCode]);if(e.authCode&&[400,401,403].includes(e.status))throw new Error('Кіру орындалмады. Supabase Auth баптауын тексер. Код: '+e.authCode);if(e.status===400||e.status===401)throw new Error('Логин немесе құпиясөз дұрыс емес.');throw e;}session=result;session.expires_at=result.expires_at||Math.floor(Date.now()/1000)+result.expires_in;authStore();try{await loadIdentity();await loadProgress();}catch(e){session=null;C.user=null;C.profile=null;authStore();throw e;}return C.profile;};
C.queue=payload=>{if(!enabled||C.profile?.role!=='student'||C.conflict)return;pending=JSON.parse(JSON.stringify(payload));rememberPending();announce('Серверге жіберілуде…');clearTimeout(delay);delay=setTimeout(()=>C.flush().catch(()=>{}),800);};
C.flush=async()=>{clearTimeout(delay);if(uploading)return uploading;if(!pending||C.conflict||C.profile?.role!=='student')return;
 uploading=(async()=>{while(pending&&!C.conflict){const sent=pending;try{const result=await api('/rest/v1/rpc/lab_save_progress',{method:'POST',body:JSON.stringify({p_expected_revision:C.revision,p_payload:sent})});C.revision=result.revision;if(pending===sent)pending=null;rememberPending();announce(pending?'Жаңа өзгеріс жіберілуде…':'Серверде сақталды');}catch(e){if(e.status===409){try{const rows=await api('/rest/v1/lab_progress?select=payload,revision&student_id=eq.'+C.user.id);if(rows[0]&&stable(rows[0].payload)===stable(sent)){C.revision=rows[0].revision;if(pending===sent)pending=null;rememberPending();announce('Серверде сақталды');continue;}}catch{}C.conflict=true;}announce(C.conflict?'Қақтығыс: сервердегі жаңа нұсқаны алмастырмадық.':'Серверге сақталмады — осы құрылғыдағы көшірме сақталған.');throw e;}}})();try{await uploading;}finally{uploading=null;}
};
C.retry=async()=>{if(C.conflict)throw new Error('Алдымен қақтығысты шеш.');return C.flush();};
C.hasPending=()=>!!pending;
C.downloadPending=()=>{if(!pending)return;const b=new Blob([JSON.stringify(pending,null,2)],{type:'application/json'}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='English_Olympiad_unsent_progress.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),30000);};
C.useServer=()=>{if(pending){localStorage.setItem(pendingKey()+'.recovery',JSON.stringify(pending));localStorage.removeItem(pendingKey());}pending=null;C.conflict=false;location.reload();};
C.refreshFeedback=async()=>{if(C.profile?.role==='student')C.feedback=await api('/rest/v1/lab_feedback?select=*&student_id=eq.'+C.user.id);return C.feedback;};
C.loadStudents=async()=>{if(C.profile?.role!=='teacher')throw new Error('Мұғалімге ғана қолжетімді.');const result=await Promise.all([api('/rest/v1/lab_profiles?select=id,login,display_name,role,teacher_id,school_grade&role=eq.student&teacher_id=eq.'+C.user.id+'&order=display_name'),api('/rest/v1/lab_progress?select=student_id,payload,revision,updated_at'),api('/rest/v1/lab_feedback?select=*')]);[students,rows,feedbackRows]=result;return students.map(p=>({profile:p,progress:rows.find(r=>r.student_id===p.id)||null,feedback:feedbackRows.filter(f=>f.student_id===p.id)}));};
C.saveFeedback=async data=>{if(C.profile?.role!=='teacher'||!students.some(s=>s.id===data.student_id))throw new Error('Бұл оқушыға қолжетімділік жоқ.');const body={student_id:data.student_id,task_id:data.task_id,teacher_id:C.user.id,essay_text:data.essay_text,content:data.content,organization:data.organization,language:data.language,feedback:data.feedback};const result=await api('/rest/v1/lab_feedback?on_conflict=student_id,task_id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=representation'},body:JSON.stringify(body)});return result[0];};
C.changePassword=async password=>{if(String(password).length<12)throw new Error('Кемінде 12 таңба қолдан.');await api('/auth/v1/user',{method:'PUT',body:JSON.stringify({password})});};
C.logout=async()=>{if(pending)await C.flush();if(pending)throw new Error('Жіберілмеген жұмыс бар. Алдымен сақта немесе көшірмесін жүкте.');try{await api('/auth/v1/logout?scope=local',{method:'POST'});}catch{announce('Серверден шығу расталмады. Қайта әрекет жаса.');throw new Error('Шығу расталмады. Интернетті тексер.');}session=null;authStore();C.user=null;C.profile=null;C.feedback=[];location.reload();};
// AI feedback is server-owned and never merged into pupil progress or teacher grades.
C.aiAvailable=null;C.aiProvider=null;C.aiVersion=null;C.aiReviews=[];C.aiMessage='';
const aiMessages={
 ai_not_configured:'ИИ тексеруі әлі қосылмаған. Мұғалім қызметті баптауы керек.',
 ai_missing_groq_key:'Groq кілті табылмады. Мұғалім Supabase Secrets ішінде GROQ_API_KEY атауын дәл осылай сақтауы керек.',
 ai_provider_config:'ИИ қызметінің баптауы сәйкес емес. Мұғалім AI_PROVIDER мәнін тексеруі керек.',
 ai_provider_auth:'ИИ қызметі API кілтін қабылдамады. Мұғалім сервердегі кілт пен рұқсаттарды тексеруі керек.',
 ai_provider_rate_limit:'ИИ қызметінің уақытша сұрау шегіне жетті. Біраздан кейін қайталап көр. Қайталанса, мұғалім сервис лимиттерін тексерсін.',
 ai_provider_quota:'ИИ қызметінің кредиті немесе шығын лимиті аяқталған. Мұғалім сол қызметтің балансын және лимитін тексеруі керек.',
 ai_provider_model:'Таңдалған ИИ моделі қолжетімсіз. Мұғалім сервердегі модель баптауын тексеруі керек.',
 ai_storage_unavailable:'ИИ нәтижелерін сақтау қызметі дайын емес. Мұғалімге хабарлас.',
 ai_unauthorized:'Кіру мерзімі аяқталған. Кабинетке қайта кір.',
 ai_forbidden:'Бұл жұмысты тексеруге қолжетімділік жоқ.',
 ai_invalid_task:'Бұл тапсырмаға ИИ тексеруі қолжетімсіз.',
 ai_not_submitted:'Алдымен диагностиканы немесе нұсқаны толық жібер.',
 ai_text_changed:'Сервердегі мәтін өзгерген. Соңғы нұсқаны сақтап, қайта тексер.',
 ai_too_short:'Талдау үшін кемінде 30 сөз жаз.',
 ai_too_long:'ИИ тексеруі үшін мәтін 12 000 таңбадан аспауы керек.',
 ai_busy:'Бұл оқушының жұмысы тексеріліп жатыр. Екі минуттан кейін нәтижелерді жаңарт.',
 ai_daily_limit:'Осы оқушы үшін 24 сағаттағы 6 тексеру шегіне жеттің. Кейінірек қайтала.',
 ai_global_limit:'Платформаның тәуліктік ИИ тексеру шегіне жетті. Кейінірек қайтала.',
 ai_cooldown:'Келесі тексеруге дейін бір минут күт.',
 ai_provider_limit:'ИИ қызметінің сұрау немесе төлем шегі аяқталған. Мұғалімге хабарлас.',
 ai_provider_error:'ИИ қызметі жауап бермеді. Мұғалім сервердегі қызмет баптауын тексеруі керек.',
 ai_refused:'ИИ бұл мәтінге талдау бере алмады. Жұмысты мұғаліммен талда.',
 ai_incomplete:'ИИ толық жауап қайтармады. Мәтінің сақталған, кейін қайта тексер.',
 ai_invalid_response:'ИИ жауабы тексеруден өтпеді. Қате талдау сақталмады; кейін қайта тексер.',
 ai_service_error:'ИИ қызметімен байланыс үзілді. Жұмысың сақталған. Алдымен нәтижелерді жаңартып көр.'
};
function aiError(e){const reasons={source_id:'AI01',quote_mismatch:'AI01',score:'AI02',sections:'AI03',text_field:'AI04',topic_code:'AI05',json:'AI06',provider_schema:'AI07',message:'AI08',size:'AI09',issue:'AI10',object:'AI10'};const reason=e.authCode==='ai_invalid_response'&&Object.hasOwn(reasons,e.reviewReason)?' Мұғалімге осы кодты хабарла: '+reasons[e.reviewReason]+'.':'';return new Error((aiMessages[e.authCode]||(e.status===404?'ИИ тексеруі әлі қосылмаған. Мұғалім қызметті баптауы керек.':e.offline?aiMessages.ai_service_error:e.message||aiMessages.ai_service_error))+reason);}
C.aiStatus=async()=>{try{const data=await api('/functions/v1/check-writing',{method:'POST',body:JSON.stringify({action:'status'})});C.aiAvailable=data?.available===true;C.aiProvider=C.aiAvailable?(data.provider==='groq'?'groq':'openai'):null;C.aiVersion=C.aiAvailable?data.version||null:null;C.aiMessage=C.aiAvailable?'':aiMessages.ai_not_configured;return C.aiAvailable;}catch(e){C.aiAvailable=false;C.aiProvider=null;C.aiVersion=null;C.aiMessage=aiError(e).message;return false;}};
C.loadAIReviews=async(studentId=C.user?.id)=>{
 if(!C.profile||C.profile.role==='student'&&studentId!==C.user.id||C.profile.role==='teacher'&&!students.some(s=>s.id===studentId))throw new Error(aiMessages.ai_forbidden);
 const reviews=await api('/rest/v1/lab_ai_reviews?select=*&student_id=eq.'+encodeURIComponent(studentId)+'&order=created_at.desc&limit=100');
 C.aiReviews=C.aiReviews.filter(r=>r.student_id!==studentId).concat(reviews);return reviews;
};
C.reviewWriting=async(taskId,essayText,studentId=C.user?.id)=>{
 if(!C.profile||C.profile.role==='student'&&studentId!==C.user.id||C.profile.role==='teacher'&&!students.some(s=>s.id===studentId))throw new Error(aiMessages.ai_forbidden);
 if(!/^(W[12]|P[1-6]|M[1-3])$/.test(taskId))throw new Error(aiMessages.ai_invalid_task);
 if(C.profile.role==='student'){if(C.conflict)throw new Error('Алдымен екі құрылғыдағы нұсқа қақтығысын шеш.');await C.flush();if(C.hasPending())throw new Error('Алдымен мәтіннің серверге сақталуын күт.');}
 try{
  const data=await api('/functions/v1/check-writing',{method:'POST',timeoutMs:95000,body:JSON.stringify({action:'review',task_id:taskId,student_id:studentId,essay_text:essayText})});
  const r=data?.review;if(!r||r.student_id!==studentId||r.task_id!==taskId||r.essay_text!==essayText||!r.result?.scores)throw new Error('ИИ тексеруінің нұсқасы сәйкес емес. Нәтижелерді жаңарт.');
  C.aiReviews=C.aiReviews.filter(x=>x.id!==r.id);C.aiReviews.unshift(r);return r;
 }catch(e){throw aiError(e);}
};

C.assignments=[];C.submissions=[];C.assignmentSupport=null;
C.loadAssignments=async()=>{if(!C.profile)return [];try{const result=await Promise.all([api('/rest/v1/lab_assignments?select=*&archived=eq.false&order=created_at.desc'),api('/rest/v1/lab_assignment_submissions?select=*')]);C.assignments=result[0];C.submissions=result[1];C.assignmentSupport=true;return C.assignments;}catch(e){if(e.status===404||e.status===400){C.assignmentSupport=false;C.assignments=[];C.submissions=[];return [];}throw e;}};
C.createAssignment=async data=>{if(C.profile?.role!=='teacher'||!students.some(s=>s.id===data.student_id))throw new Error('Бұл оқушыға қолжетімділік жоқ.');if(!['diagnostic','lesson','writing','custom'].includes(data.kind)||!String(data.title||'').trim())throw new Error('Тапсырма түрін және атауын таңдаңыз.');const row={student_id:data.student_id,teacher_id:C.user.id,kind:data.kind,title:String(data.title).trim(),instructions:String(data.instructions||''),target:String(data.target||''),due_at:data.due_at||null};const result=await api('/rest/v1/lab_assignments',{method:'POST',headers:{Prefer:'return=representation'},body:JSON.stringify(row)});C.assignments.unshift(result[0]);return result[0];};
C.respondAssignment=async(assignmentId,text,completed)=>{if(C.profile?.role!=='student'||!C.assignments.some(a=>a.id===assignmentId&&a.student_id===C.user.id))throw new Error('Бұл тапсырма қолжетімді емес.');const result=await api('/rest/v1/lab_assignment_submissions?on_conflict=assignment_id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=representation'},body:JSON.stringify({assignment_id:assignmentId,student_id:C.user.id,response_text:String(text||''),completed:!!completed})});C.submissions=C.submissions.filter(s=>s.assignment_id!==assignmentId).concat(result[0]);return result[0];};

function gate(title,body){document.getElementById('app').innerHTML=`<main class="auth-page"><aside class="auth-brand-panel"><a class="brand" href="./"><img class="q-mark" src="assets/qaisar-mark.svg" width="40" height="40" alt=""><span class="brand-name">QAISAR <b>OLYMP</b><small>САНАЛЫ ДАЙЫНДАЛ. СЕНІММЕН САЙЫС.</small></span></a><div><h2>Келесі жетістігің<br><em>өзіңнен</em> басталады.</h2><p>Мақсатты дайындық. Саналы ілгерілеу. Әлеуетіңді ашатын айқын оқу жолы.</p></div><small>© 2026 QAISAR OLYMP · Саятұлы Қайсар</small></aside><section class="card auth-card"><a href="./" class="text-link">← Платформаға оралу</a><h1>${esc(title)}</h1>${body}</section></main>`;}
function conflictGate(){gate('Екі құрылғыдағы нұсқа әртүрлі','<p>Серверде жаңа жұмыс бар. Осы құрылғының жіберілмеген көшірмесін алдымен жүктеп ал. Ол сервердегі жұмысты автоматты алмастырмайды.</p><div class="tools-row"><button class="btn" id="auth-backup">Көшірмені жүктеу</button><button class="btn light" id="auth-server">Сервердегі нұсқаны ашу</button></div>');document.getElementById('auth-backup').onclick=C.downloadPending;document.getElementById('auth-server').onclick=C.useServer;}
C.showLogin=start=>{gate('Жеке кабинетке кіру','<p>Мұғалім мен оқушы өз логині және құпиясөзімен кіреді. Рөл тіркелгіге серверде бекітілген.</p><form id="auth-form"><p class="note">Логинді енгіз: мысалы, teacher немесе student.</p><label for="auth-login">Логин</label><input id="auth-login" class="answer-input" name="username" autocomplete="username" required minlength="3" maxlength="40"><label for="auth-password">Құпиясөз</label><input id="auth-password" class="answer-input" name="password" type="password" autocomplete="current-password" required maxlength="128"><p id="auth-error" role="alert"></p><button class="btn" id="auth-submit" type="submit">Кіру</button></form><p class="note">Құпиясөз ұмытылса, мұғалімге хабарлас. Сайтта ашық тіркелу жоқ.</p>');document.getElementById('auth-form').onsubmit=async e=>{e.preventDefault();const button=document.getElementById('auth-submit'),error=document.getElementById('auth-error');button.disabled=true;error.textContent='';try{const input=document.getElementById('auth-password');await C.login(document.getElementById('auth-login').value,input.value);input.value='';if(C.conflict){conflictGate();return;}start();if(pending)C.flush().catch(()=>{});}catch(err){error.textContent=err.message;}finally{button.disabled=false;}};};
C.pendingView=()=>gate('Тіркелгілер әлі іске қосылмаған','<p>Онлайн кабинет әлі іске қосылған жоқ. Әзірге осы браузерде сақталатын жеке дайындықты қолдана аласың. Мұғалім серверді қосқаннан кейін тіркелгімен кіру қолжетімді болады.</p><div class="tools-row"><a class="btn" href="setup.html">Қосу нұсқаулығы</a><a class="btn light" href="#/home">Жергілікті дайындыққа оралу</a></div>');
C.boot=async start=>{if(!enabled){start();return;}if(started)return;started=true;gate('Қосылуда…','<p>Жеке тіркелгі мен сервердегі жұмысты тексеріп жатырмыз.</p>');try{try{session=JSON.parse(sessionStorage.getItem(authKey)||'null');}catch{session=null;}if(!session){if(C.publicLanding)start();else C.showLogin(start);return;}await loadIdentity();await loadProgress();if(C.conflict){conflictGate();return;}start();if(pending)C.flush().catch(()=>{});}catch(e){if(e.status===400||e.status===401){session=null;authStore();C.showLogin(start);}else{gate('Кабинет ашылмады',`<p>${esc(e.message)}</p><button id="auth-retry" class="btn">Қайта әрекет</button>`);document.getElementById('auth-retry').onclick=()=>location.reload();}}};
window.addEventListener('online',()=>{if(pending&&!C.conflict)C.flush().catch(()=>{});});
window.addEventListener('pageshow',e=>{if(!e.persisted||!C.user)return;try{const stored=JSON.parse(sessionStorage.getItem(authKey)||'null');if(!stored||stored.access_token!==session?.access_token)location.reload();}catch{location.reload();}});
if(window.__TEST__)C.__test={api,stable,getSession:()=>session};
})();
