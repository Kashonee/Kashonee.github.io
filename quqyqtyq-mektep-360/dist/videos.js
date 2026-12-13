// User-provided videos indexed by station, then scenario (both zero-based).
export const videos = [
  {src:'videos/station-1.mp4',poster:'videos/station-1.webp',label:'Оқушының құқығы'},
  {src:'videos/station-2.mp4',poster:'videos/station-2.webp',label:'Мектеп тәртібі'},
  {src:'videos/station-3.mp4',poster:'videos/station-3.webp',label:'Ата-ананың қысымы'},
  {src:'videos/station-4.mp4',poster:'videos/station-4.webp',label:'Телефон қолдану'},
  {src:'videos/station-5.mp4',poster:'videos/station-5.webp',label:'Қоршаған ортаны қорғау'},
  {src:'videos/station-6.mp4',poster:'videos/station-6.webp',label:'Педагогтің еңбек құқығы'}
].map((firstScenario, i) => [
  firstScenario,
  ...[2, 3].map(scenario => ({
    src: `videos/station-${i + 1}-scenario-${scenario}.mp4`,
    poster: `videos/station-${i + 1}-scenario-${scenario}.webp`,
    label: `${scenario}-жағдаят`
  }))
]);
