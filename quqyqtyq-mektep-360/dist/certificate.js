export function formatCompletionDate(date=new Date()){
  const parts=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{year:'numeric',month:'numeric',day:'numeric',timeZone:'Asia/Almaty'}).formatToParts(date).map(p=>[p.type,p.value]));
  const months=['қаңтар','ақпан','наурыз','сәуір','мамыр','маусым','шілде','тамыз','қыркүйек','қазан','қараша','желтоқсан'];
  return `${parts.year} жылғы ${Number(parts.day)} ${months[Number(parts.month)-1]}`;
}
export function createCertificate(name,total){
  const el=document.createElement('article');
  el.className='certificate-sheet';
  const date=formatCompletionDate();
  el.innerHTML=`<aside class="cert-aside"><div class="cert-brand"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 39h32M12 39V19l12-9 12 9v20M7 20l17-13 17 13M20 39V28h8v11M19 20h1m8 0h1"/></svg><span>ҚҰҚЫҚТЫҚ<br>МЕКТЕП КЕҢІСТІГІ</span></div><div class="cert-emblem"><svg viewBox="0 0 80 80" aria-hidden="true"><path d="m40 8 25 10v19c0 17-25 35-25 35S15 54 15 37V18L40 8Z"/><path d="m27 39 9 9 18-20"/></svg></div><div class="cert-values">ӨЗ ҚҰҚЫҒЫҢДЫ БІЛ.<br>ӨЗГЕНІҢ ҚҰҚЫҒЫН<br>ҚҰРМЕТТЕ.</div><div class="cert-aside-bottom">ТЕОРИЯДАН<br>ТӘЖІРИБЕГЕ</div></aside><section class="cert-main"><div class="cert-eyebrow">360° БІЛІМ БЕРУ КВЕСТІ</div><h1>СЕРТИФИКАТ</h1><p class="cert-subtitle">квестті толық аяқтағаны үшін беріледі</p><div class="cert-name" data-recipient></div><div class="cert-name-rule"></div><p class="cert-course">«Құқықтық мектеп кеңістігі:<br>теориядан тәжірибеге»</p><p class="cert-description">білім беру квестінің барлық ${total} бекетін сәтті аяқтап,<br>құқықтық жағдаяттарды шешуде білімін қолданды.</p><div class="cert-footer"><div><span class="cert-meta-label">АЯҚТАЛҒАН КҮНІ</span><span class="cert-date"></span></div><div class="cert-seal"><strong>${total} / ${total}</strong><span>БЕКЕТ АЯҚТАЛДЫ</span></div><div class="cert-purpose"><span class="cert-meta-label">ҚҰҚЫҚТЫҚ САУАТТЫЛЫҚ</span><span>Білім. Құрмет. Жауапкершілік.</span></div></div></section>`;
  el.querySelector('[data-recipient]').textContent=name;
  el.querySelector('.cert-date').textContent=date;
  return el;
}
