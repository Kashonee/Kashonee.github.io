/* Original training tasks, with sources recorded separately from the exercises. */
window.OLYMPIAD_PREP_DATA = (() => {
 'use strict';
 const item=(skill,prompt,answers,why,practice)=>({skill,prompt,answers:answers.split('|'),why,practice});
 const form=(items,production='',audio='')=>({items,production,audio});
 const stages={
  8: {
   district: {
    focus:'Мәтіннің негізгі ойын тап. Шақты, сұрақтағы сөз тәртібін және көмекші сөздерді контексте қолдан.',
    evidence:'Екі аудандық нұсқада негізгі ой мен астарлы мағынаға 9, шаққа 8, сұрақ құрылымына 7, предлогқа 6 тармақ белгіленген.',
    train:'Екі уақыт белгісін салыстыр. Сұрақта қай сөз бастауыштың орнында тұрғанын анықта. Предлогты тіркесімен жатта.',
    forms:[
     form([
      item('Шақ','Maya ___ (keep) this notebook since October, and she still uses it every week. Use the correct form of KEEP.','has kept|has been keeping','Since October өткендегі басталу нүктесін көрсетеді, іс әлі жалғасып тұр.','/grade8/train/G01'),
      item('Сұрақ құрау','Ask about the time: The film starts at seven. Begin: What time …?','what time does the film start','Бастауыш the film болса, сұрақта does + start қолданылады.','/grade8/train/Q01'),
      item('Тіркес','Fill in one word: This route differs ___ the one on our old map.','from','Differ from — айырмашылықты көрсететін қалыпты тіркес.','/grade8/train/G15'),
     ]),
     form([
      item('Шақ','The science club ___ (meet) every Thursday since September. It still meets this term. Use the correct form of MEET.','has met|has been meeting','Since September және әлі жалғасатын кездесу present perfect тұлғасын қажет етеді.','/grade8/train/G01'),
      item('Сұрақ құрау','Ask about the time: The library closes at six. Begin: What time …?','what time does the library close','Does шақты көрсетеді, close бастапқы тұлғада қалады.','/grade8/train/Q01'),
      item('Тіркес','Fill in one word: We are responsible ___ returning the keys before Friday.','for','Responsible for + зат есім немесе -ing тұлғасы.','/grade8/train/G15'),
     ]),
    ],
   },
   regional: {
    focus:'Сөйлемдердің байланысын байқа. Түбірден қажетті сөз табын жаса. Passive арқылы іс пен орындаушының қатынасын көрсет.',
    evidence:'Екі облыстық нұсқада Reading-тегі нақты ақпаратқа 20, мәтін байланысына 10, сөзжасамға 10 және Passive-ке 6 тармақ белгіленген.',
    train:'Мәтіндегі себеп пен қарсылықты белгіле. Бос орынның алдындағы және кейінгі сөздер арқылы сөз табын анықта.',
    forms:[
     form([
      item('Мәтін байланысы','The garden had very little shade. ___, the team kept the young plants in pots indoors for another week. Choose Therefore or However.','therefore','Екінші сөйлем бірінші сөйлемдегі жағдайдың салдарын айтады.','/grade8/train/R03'),
      item('Сөзжасам','The volunteers gave clear ___ about how to sort the glass. Form a plural noun from INSTRUCT.','instructions','Clear сөзінен кейін зат есім керек. Бірнеше нұсқау болғандықтан plural қолданылады.','/grade8/train/V01'),
      item('Passive','Complete in the passive: The staff will test the alarm tomorrow. → The alarm ___ tomorrow.','will be tested','Future passive: will + be + past participle.','/grade8/train/G02'),
     ],'Write a story (120–130 words). Begin with: “When I opened the cupboard, the box was gone.” Show what you decided to do and how it turned out.'),
     form([
      item('Мәтін байланысы','The first climbing wall was too slippery. ___, the group moved to an indoor wall. Choose Consequently or Nevertheless.','consequently','Басқа жерге көшу — тайғақ қабырғаның салдары.','/grade8/train/R03'),
      item('Сөзжасам','The coach made two useful ___ after watching our first attempt. Form a plural noun from SUGGEST.','suggestions','Make suggestions тіркесінде зат есім керек. Two көптік жалғауын талап етеді.','/grade8/train/V01'),
      item('Passive','Complete in the passive: The builders will repair the bridge on Monday. → The bridge ___ on Monday.','will be repaired','Бастауыш — the bridge. Future passive тұлғасы will be repaired.','/grade8/train/G02'),
     ],'Write a story (120–130 words). Begin with: “Only one ticket was left, but two of us were waiting.” Give the story a clear turning point and ending.'),
    ],
   },
   national: {
    focus:'Абзацтан дәлел тап, сөйлемді мағынасын сақтап өзгерт және жазылымда жанрды ұстан.',
    evidence:'Екі республикалық нұсқада нақты ақпаратқа 24, мәтін байланысына 20, емле мен сөзді тануға 18 тармақ белгіленген. Жазылым жанры мен көлемі нұсқаға қарай өзгерген.',
    train:'Жауабыңа тірек сөзді белгіле. Парафраздан кейін шақты, болымдылықты және негізгі мағынаны салыстыр. Жазбаны тапсырманың әр тармағы бойынша қайта оқы.',
    forms:[
     form([
      item('Мәтіндегі дәлел','Nora borrowed three umbrellas for an outdoor sale. The rain stopped early, but sales stayed low until the signs were moved closer to the gate. What change coincided with better sales? A: The rain stopped. B: The signs were moved. C: The umbrellas were returned.','b','Until the signs were moved жақсарудың қай өзгерістен кейін болғанын көрсетеді.','/grade8/train/R01'),
      item('Емле','Write the correctly spelled word only: embarass, embarrass, embaras.','embarrass','Embarrass сөзінде екі r және соңында екі s бар.','/grade8/train/V05'),
      item('Парафраз','Keep the meaning using ENOUGH: The rope is too short to reach the shelf. → The rope is ___ to reach the shelf.','not long enough','Too short тіркесіндегі шектеу not long enough түрінде мағынасын сақтайды.','/grade8/train/G10'),
     ],'Write an opinion essay (150–160 words). Should students be allowed to redesign one shared space in their school each year? Give a clear position and address one objection.'),
     form([
      item('Мәтіндегі дәлел','At first, only a few students joined the lunchtime repair table. Even after it moved indoors, attendance stayed low until students could drop in without booking. What change coincided with more participation? A: The move indoors. B: A longer lunch break. C: Removing the booking requirement.','c','Until students could drop in without booking шешуші өзгерісті көрсетеді.','/grade8/train/R01'),
      item('Емле','Write the correctly spelled word only: neccessary, necesary, necessary.','necessary','Necessary: бір c, екі s.','/grade8/train/V05'),
      item('Парафраз','Keep the meaning using ENOUGH: The path is too narrow for two bicycles. → The path is ___ for two bicycles.','not wide enough','Too narrow және not wide enough бір шектеуді білдіреді.','/grade8/train/G10'),
     ],'Write an opinion essay (150–160 words). Should your town close one central street to cars every Sunday? Give a clear position and respond to a concern from a resident.'),
    ],
   },
  },
  11: {
   district: {
    focus:'Қысқа мәтіндегі талап пен салдарды ажырат. Сөзжасамды, тіркесті және түзетуді контексте қолдан.',
    evidence:'2024–2025 нұсқасында сұрақ–жауап сәйкестігі, мәтін, хабарлама, сөзжасам, түзету және Writing бар. 2025–2026 деп топтастырылған нұсқада тыңдалым, True/False/Not Given, трансформация және бірнеше жазылым жанры кездеседі.',
    train:'Жауапқа керекті бір сөйлемді көрсет. Туынды сөздің табын анықта. Түзеткенде бастауышты бөлек белгіле.',
    forms:[
     form([
      item('Reading · шарт','Notice: Evening registration closes at 6 p.m. on Thursday. People already on the list can collect passes on Friday. Who can collect a pass on Friday? A: Anyone who arrives before six on Friday. B: People who registered in time. C: People adding their names on Friday.','b','Already on the list талабы өтініштің бұрын тіркелгенін білдіреді.','/reading'),
      item('Сөзжасам','The panel questioned the ___ of the two measuring devices. Form a noun from RELIABLE.','reliability','The … of құрылымында сапаны білдіретін зат есім керек.','/learn/V01'),
      item('Сөйлемді түзету','Correct the underlined verb only: Each of the final proposals [have] a separate budget.','has','Each жекеше бастауыш болады. Proposals — of тіркесінің бөлігі.','/learn/G08'),
     ],'Write an article (150–160 words) for your school magazine. Explain how students could stop useful equipment from being thrown away, and propose two practical steps.'),
     form([
      item('Reading · шарт','Notice: Saturday tours can be booked until noon on Wednesday. After that, visitors with confirmed bookings can change their time by phone. Who can request another time on Thursday? A: Anyone planning a visit. B: People who have not booked. C: People with a confirmed booking.','c','Confirmed bookings — уақыт өзгертуге құқық беретін шарт.','/reading'),
      item('Сөзжасам','The council is investigating the ___ of its public transport announcements. Form a noun from ACCURATE.','accuracy','The … of құрылымында accurate сын есімінен жасалған accuracy зат есімі керек.','/learn/V01'),
      item('Сөйлемді түзету','Correct the verb in brackets only: Every one of the emergency exits [are] inspected weekly.','is','Every one жекеше, сондықтан is inspected.','/retest/G08'),
     ],'Write an article (150–160 words) for a youth website. Explain one obstacle to volunteering and give two practical ways a school could help students take part.'),
    ],
   },
   regional: {
    focus:'Аудиода өзгерген мәліметті ұста, мәтіннен парафразды таны және мағынаны сақтап күрделі сөйлем құрастыр.',
    evidence:'Екі облыстық жинақта айтылған деректі жазу немесе тыңдалымнан таңдау, мәтінмен жұмыс, сөзжасам не күрделі грамматика және Writing бар. Екі маусымның II тур материалдарында Speaking тапсырмалары бар.',
    train:'Тыңдар алдында нақты нені іздейтініңді белгіле. Трансформацияда инверсияға көмекші етістік қажет пе, соны тексер.',
    forms:[
     form([
      item('Listening · түзетілген мәлімет','Listen. Which room should the group go to? Write the room number only.','18','Room 12 бастапқы жоспар. Қазіргі орын — room 18.',''),
      item('Reading · парафраз','The project drew little attention until visitors could handle the exhibits. Which change made the difference? A: A longer exhibition. B: Hands-on access. C: More advertising.','b','Handle the exhibits және hands-on access бір әрекетті сипаттайды.','/reading'),
      item('Инверсия','Rewrite using NOT UNTIL: I realised the file was missing only after the meeting. → Not until after the meeting ___ the file was missing.','did i realise|did i realize','Not until басында тұрғанда негізгі сөйлемде did + subject + infinitive қолданылады.','/learn/G11'),
     ],'Speaking: You have two minutes to propose a way to make your school more welcoming to new students. Give two reasons. Then answer: What could prevent your plan from working?', 'regional-start'),
     form([
      item('Listening · түзетілген мәлімет','Listen. Which platform should the group go to? Write the platform number only.','6','Platform 3 — кестедегі ескі жазба. Соңғы хабарламада platform 6 делінген.',''),
      item('Reading · парафраз','People rarely returned the questionnaire until it could be completed anonymously. What improved the response rate? A: A shorter deadline. B: A prize. C: Privacy for respondents.','c','Completed anonymously дегеніміз — респонденттің аты белгісіз қалады.','/reading'),
      item('Инверсия','Rewrite using NOT UNTIL: She understood the instructions only after the demonstration. → Not until after the demonstration ___ the instructions.','did she understand','Not until алдында тұрса, did she understand тұлғасы қажет.','/retest/G11'),
     ],'Speaking: You have two minutes to suggest one improvement to public transport for students. Compare it with another option. Then answer: How would you check whether your suggestion helped?', 'regional-check'),
    ],
   },
   national: {
    focus:'Бланкке дәл деректі жаз, грамматикалық ерекшелікті тан және дерекке сүйенген есеп құрастыр.',
    evidence:'2024–2025 жазбаша жинағында трансформация, үш контекске ортақ сөз, түзету және ұзақ жазылым бар. 2025–2026 нұсқасында телефон хабарламасынан бланк толтыру, Reading, грамматикалық жіктеу және 180–200 сөздік есеп кездеседі.',
    train:'Алдымен бос орынға сан, код не сөз керек екенін белгіле. Есепте фактіні, қорытындыны және ұсынысты бөлек жаз.',
    forms:[
     form([
      item('Listening · код','Listen. Complete the booking note with the final reference code: ____ .','rq217','Алғашқы RQ271 — қате. Сөйлеуші RQ217 деп түзетті.',''),
      item('Reading · дәлел','The survey found that 31 students wanted earlier opening, but only 12 actually visited in the first morning slot. Which claim is supported? A: Expressed interest exceeded recorded use of the first slot. B: Most early visitors had answered the survey. C: The later slots were unpopular.','a','31 мен 12 саны белгілі. Сауалнамаға кім жауап бергені немесе кейінгі келушілер туралы дерек жоқ.','/reading'),
      item('Грамматикалық жіктеу','Which sentence has a reduced relative clause? A: The reports submitted yesterday are on the desk. B: The clerk submitted the reports yesterday. C: The reports were submitted yesterday.','a','Submitted yesterday — which were submitted yesterday деген анықтауыштың ықшам тұлғасы.','/learn/G16'),
     ],'Write a report (180–200 words) for a school committee. A quiet study room was tried for three weeks. Forty students registered, about eighteen attended daily, two tables were used for group talk, and ten students requested later hours. Explain the findings and make two justified recommendations. Use the data given.', 'national-start'),
     form([
      item('Listening · код','Listen. Complete the delivery note with the final tracking code: ____ .','lm594','Алдымен LM549 айтылды. Last three digits five nine four деген түзету дұрыс кодты береді.',''),
      item('Reading · дәлел','Twenty-four pupils planned to bring a bike, but only nine bicycles were counted at the gate. Which claim is supported? A: The remaining pupils travelled by car. B: All cyclists had registered an intention to cycle. C: Fewer bikes were counted than planned.','c','24 жоспар мен 9 велосипедті салыстыруға болады. Басқа көлік туралы дерек берілмеген.','/reading'),
      item('Грамматикалық жіктеу','Which sentence has a reduced relative clause? A: The parks reopen in June. B: The parks damaged by the storm reopen in June. C: The parks were damaged by the storm.','b','Damaged by the storm — that were damaged by the storm деген анықтауыштың ықшам тұлғасы.','/retest/G16'),
     ],'Write a report (180–200 words) for the organisers of a club fair. Fourteen clubs took part, seventy students visited, twenty-five requested clearer signs, and three clubs ran out of printed schedules. Explain the findings and make two justified recommendations. Use the data given.', 'national-check'),
    ],
   },
  },
 };
 const archive=[
  {stage:'district',year:'2024–2025',paper:'district-2024.pdf',keys:'district-2024-keys.txt',types:'Reading · Use of English · Writing',minutes:120},
  {stage:'district',year:'2025–2026',paper:'district-2025.pdf',keys:'district-2025-keys-and-script.pdf',types:'Listening · Reading · Use of English · Writing',minutes:120},
  {stage:'regional',year:'2024–2025',paper:'regional-2024.pdf',keys:'regional-2024-keys.pdf',speaking:'regional-2024-speaking.pdf',types:'Listening · Reading · Use of English · Writing',minutes:120},
  {stage:'regional',year:'2025–2026',paper:'regional-2025.pdf',keys:'regional-2025-keys.pdf',speaking:'regional-2025-speaking.pdf',types:'Listening · Reading · Use of English · Writing',minutes:120},
  {stage:'national',year:'2024–2025',paper:'national-2024.pdf',keys:'national-2024-keys.pdf',types:'Listening · Reading · Use of English · Writing',minutes:120},
  {stage:'national',year:'2025–2026',paper:'national-2025.pdf',keys:'national-2025-keys.pdf',types:'Listening · Reading · Use of English · Writing',minutes:150},
 ];
 return {stages,archive};
})();
