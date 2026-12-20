/* Christmas 2026 · the cinematic hero pick · MET-3512 r2 · the ONLY place with words and images of the pick (same rule as the control's own config).
   Subset of ~/metalandiaos-deploy-events-dec/metateen-ep5-stage/config.js (same ids, names, images, credits; the image files are copied to ./img by build.py):
   sets (mother, teen) · (reader, writer) · (woman, director). The film frame reads ui + sets (id, name, production, accent). The pages read the rest:
   `land` = what the landing shows after the pick, `prog` = what /christmas/programme/?hero=<id> shows. Prices and dates: only facts the brief allows; a fact without a source is left out (r5, 20.12: no open marks in this file).
   Differences from the ep5 config: `woman` has no image there (ep4 hero Waterhouse, from ~/metalandiaos-deploy-events-dec/img/nz-ep4/manifest.json) and an empty production (here: Нова Жена). */
const MR = 'Метачетене', MT = 'Метатийн', MW = 'Метаписане', NW = 'Нова Жена', I4 = 'И4';
const DEPOSIT_TWO = 'Едно капаро до 23 декември пази мястото и в двата избрани курса; използвате ги до края на 2027 г.';   /* his word 18.12 „YEs, they can use the courses till end of 2027“ */
const JAN = '29 януари – 2 февруари 2027', FEB = '10–14 февруари 2027';
/* r5 (20.12, his word „one page with different versions, different packages that the user is selecting“): the four packages. `k` = the key the programme page already reads.
   Names: maitapp.com/new-woman/retreat/nov2026/ and maitapp.com/i4/programa/. */
const PACKAGES = [
  { id: 'retreat-12-months', k: 'full', col: 3, name: 'Ритрийт + 12 месеца', short: '+12 мес.', text: 'Петте дни и клубните срещи цяла година' },
  { id: 'retreat', k: 'retreat', col: 2, name: 'Ритрийт', short: 'Ритрийт', text: 'Петте дни на ритрийта' },
  { id: 'course-in-person', k: 'course', col: 1, name: 'Курс, присъствено', short: 'Курс', text: 'Само курсът, присъствено' },
  { id: 'online', k: 'online', col: 0, name: 'Онлайн курс', short: 'Онлайн', text: 'Само курсът, от вкъщи' },
];
/* price of one seat per package. GRID_A: Метачетене, Метатийн, Нова Жена (his words 13.12 and 18.12 MET-3520; nov2026 page). GRID_B: И4 (live page maitapp.com/i4/programa/, named packages) and Метаписане (the same four sums, staging /metapisane/programa; MET-3520 „price same as given at program“). */
const GRID_A = { 'retreat-12-months': 1597, retreat: 1321, 'course-in-person': 789, online: 610 };
const GRID_B = { 'retreat-12-months': 1514, retreat: 1281, 'course-in-person': 990, online: 611 };
/* tag, bullets: his own pages metareading.com/koledna2026/ (Метачетене, Метаписане, Нова Жена, Метатийн) and maitapp.com/i4/ (И4). pain: live pages of the same course. */
const PRODUCTIONS = {
  mr: { id: 'mr', name: MR, when: JAN, where: 'Банско или онлайн', seats: '12 места', price: GRID_A, tag: 'фокус, свобода и скоростно четене без напрежение.', pain: 'Четете много. <em>Помните малко.</em>',
    bullets: ['Фоточетене и скоростно четене', 'Упражнения за очите, паметта и концентрацията', 'Мисловни карти, целеполагане и планиране'] },
  mw: { id: 'mw', name: MW, when: FEB, where: 'Банско или онлайн', price: GRID_B, tag: 'яснота, структура и пречистващо писане.', pain: 'Идеята има. <em>Думите не идват.</em>',
    bullets: ['Отпушвате писането и преодолявате блокажите', 'Структура за текст: от идея до готово послание', 'Лични истории и вътрешен диалог, с повече лекота'] },
  nw: { id: 'nw', name: NW, when: FEB, where: 'Банско или онлайн', price: GRID_A, tag: 'спокойствие, присъствие и вътрешна опора.', pain: 'Не спя. Не спирам. <em>Не съм си на мястото.</em>',
    bullets: ['Истории, музика и работа с въображението', 'Практики за тялото и вниманието срещу стреса', 'Граници, грижа за себе си, партньорство и роли'] },
  i4: { id: 'i4', name: I4, when: 'датата Ви казваме лично', where: '', price: GRID_B, tag: 'изкуствен интелект с игри и изкуство.', pain: 'Имате мисия, <em>по-голяма от денонощието.</em>',
    bullets: ['Виждате коя задача е за асистент и коя за агент', 'Асистентите ги вършат, Вие само проверявате', 'Повече време за творчество и за това, което обичате'] },
};
const C_MR = PRODUCTIONS.mr;
const C_MT = { name: MT, when: JAN, where: 'Банско', seats: '12 места', price: GRID_A, bullets: ['Концентрация, възприемане и мотивация за учене', 'Подкрепа при бавно четене и трудно запомняне', 'Повече увереност и радост в училище'] };
/* his words 18.12 „he can also pick two productions and have the biggest discount“: every pair of two different productions */
const TWO_OK = (a, b) => a !== b;
/* the side-by-side table. in = online, course, retreat, retreat + 12 months (1 = included). Sources: the four live pages (v2, 20.12), his Notion programme 1.0, koledna2026 (club: 2 practices a month, 2 hours each). {course} = the picked course(s). only: 'teen' = parent and teen. */
const ROWS = [
  { in: '1111', t: 'Среща „Индивидуално внимание“', d: 'Личната Ви цел, какво пречи по пътя и персонален план с водач. Включена е в капарото.' },
  { in: '1111', t: 'Курсът {course}', d: '{bullets}' },
  { in: '0111', t: 'Метатийн за детето', only: 'teen', d: 'Ролева филмова игра: детето създава герой, избира мисия и в последния ден заснема филм с 8 сцени. Без сравнение и без оценки.' },
  { in: '0111', t: 'Пет дни на живо, заедно', d: 'Присъствено, в група, с ролеви игри. Води Димитър Караманчев.' },
  { in: '0011', t: 'Ритрийтът: и извън залата', d: 'Изпитания сред природата, хранене и сън, общи пътешествия и време за тишина.' },
  { in: '0001', t: '24 клубни срещи със записи', d: 'Две срещи на месец по 2 часа, цяла година.' },
  { in: '0001', t: 'Практика и общност, 12 месеца', d: 'По 8 минути на ден и хора, с които вървите заедно.' },
];
/* r3 (his word 18.12): the nav brand follows the hero; the proof block shows only REAL published quotes of that course's students. Searched 18.12: ~/metalandiaos-deploy-nz-dec/new-woman/(index.html, retreat/*), ~/metalandiaos-deploy-events-dec/i4/index.html, ~/metalandiaos-deploy-maitapp-home/metapisane, projects/maitapp-site, drafts/2026-12-10-offer-packs/metapisane:
   no published student quote of Нова Жена, И4 or Метаписане exists (new-woman/index.html:820 says the recording "още не е тук"; offer-pack landing-result.md:101 and call-script.md:48 list the Метаписане reviews as [ЛИПСВА]). So the proof stays the Метачетене one and says so. */
const PROOF_MR = { marksLead: 'Средно за курсистите на Метачетене, преди → след:', proofLead: 'Думи на курсисти от Метачетене.' };
const PARENT = {
  tag: 'mr+mt',                                   /* r4: the productions of a parent and a child in the sign-up tag (Метачетене + Метатийн) */
  land: {
    h1b: null,                                   /* the headline stays the base one */
    frame: '<b>Метачетене за Вас, Метатийн за детето:</b> пет дни заедно, всеки със своята група. Води Димитър Караманчев.',
    brand: MR,
    nav: '· 29 януари – 2 февруари · <span data-място></span> · родител и дете',
    lead: 'Заявка → среща „Индивидуално внимание“ за родител и дете → капаро до 23 декември 2026. Заявката не Ви задължава да купувате.',
    invite: 'Пет дни, дванайсет места, един път за двамата.',
    ph: 'Вашата цел, името и възрастта на детето или въпрос',
    courses: [C_MR, C_MT],
  },
  prog: { kind: 'parent' },                      /* the programme page for a parent and a child stays as it is */
};
/* r4: the two first choices of the page and the one-or-two-production texts. The page (build.py inlines this file as a classic script, so the still path also works from file://) composes the text of a „Курс за мен“ hero from the picked productions. */
const INTERESTS = [
  { id: 'teen', label: 'Метатийн · родител и тийн', set: 0, heroes: ['mother', 'teen'] },
  { id: 'me', label: 'Курс за мен · един или два', set: 1, heroes: ['reader', 'writer', 'woman', 'director'] },
];
const ME = {
  ask: 'Какво Ви интересува?', askHero: 'Изберете героя си', askProd: 'Изберете една или две програми', max: 'Можете да добавите и втора.',
  one: 'Две програми заедно получават най-голямата отстъпка.',
  two: 'Две програми: най-голямата отстъпка. Точната сума Ви казваме лично.',
  frameOne: p => '<b>' + p.name + ':</b> ' + p.tag + ' Води Димитър Караманчев.',
  frameTwo: (a, b) => '<b>' + a.name + '</b> и <b>' + b.name + '</b>: два курса, един път към целта Ви. Води Димитър Караманчев.',
  ph: 'Вашата цел или въпрос',
};
/* the words of the offer, under the four packages. % only for parent and child (his word 13.12); for two programmes his word 18.12 names „the biggest discount“ and no number */
const OFFER = {
  none: 'Всяка цена е за един човек, едно място. Две програми или двама души заедно получават най-голямата отстъпка.',
  one: 'Цената е за един човек, едно място. Добавите ли втора програма, получавате най-голямата отстъпка.',
  two: 'Всяка цена е за един човек, едно място. <b>Две програми = най-голямата отстъпка.</b> Точната сума Ви казваме лично.',
  teen: 'Всяка цена е за едно място, родителят и детето са две. Коледна отстъпка, когато сте заедно: <b>до 34%</b> наведнъж · <b>21%</b> на 3 вноски · <b>13%</b> с годишен абонамент. Точната сума Ви казваме лично.',
  teenOnline: 'само за родителя: Метатийн е на живо',
};
export default {
  interests: INTERESTS, productions: PRODUCTIONS, packages: PACKAGES, rows: ROWS, offer: OFFER, twoOk: TWO_OK, depositTwo: DEPOSIT_TWO, me: ME,
  ui: { stage: 'Филмова въртележка · 6 героя', sets: 'Снимачна площадка', heroes: 'Героите', back: 'Назад', title: '', titleEm: '', subtitle: '', invite: '', role: 'Метагерой', production: 'Курс', next: '', nextHref: '#' },
  sets: [
    { id: 'set-1', accent: '#D4895E', heroes: [
      { id: 'mother', name: 'Майка', production: 'Метачетене', accent: '#D4895E',
        img: '/christmas/carousel/img/mother-klimt-three-ages.webp', pos: '44% 50%', credit: 'Gustav Klimt · The Three Ages of Woman · 1905', ...PARENT },
      { id: 'teen', name: 'Тийн', production: 'Метатийн', accent: '#D4895E',
        img: '/christmas/carousel/img/teen-millais-autumn-leaves.webp', pos: '50% 40%', credit: 'John Everett Millais · Autumn Leaves · 1856', ...PARENT } ] },
    { id: 'set-2', accent: '#6FB59A', heroes: [
      { id: 'reader', name: 'Читател', production: 'Метачетене', accent: '#6FB59A',
        img: '/christmas/carousel/img/reader-lady-with-an-ermine.jpg', pos: '50% 50%', credit: 'Leonardo da Vinci · Lady with an Ermine · c. 1490',
        own: 'mr', land: { brand: MR, ...PROOF_MR },
        prog: { kind: 'pair' } },
      { id: 'writer', name: 'Писателка', production: 'Метаписане', accent: '#6FB59A',
        img: '/christmas/carousel/img/writer-magic-circle.webp', pos: '50% 50%', credit: 'John William Waterhouse · The Magic Circle · 1886',
        own: 'mw', land: { brand: MW, ...PROOF_MR },
        prog: { kind: 'pair' } } ] },
    { id: 'set-3', accent: '#E8C77E', heroes: [
      { id: 'woman', name: 'Жена', production: 'Нова Жена', accent: '#E8C77E',
        img: '/christmas/carousel/img/woman-soul-of-the-rose.webp', pos: '50% 40%', credit: 'John William Waterhouse · The Soul of the Rose · 1908',
        own: 'nw', land: { brand: NW, ...PROOF_MR },
        prog: { kind: 'pair' } },
      { id: 'director', name: 'Режисьор', production: 'И4', accent: '#EFE4C9',
        img: '/christmas/carousel/img/director-perseus-on-pegasus.webp', pos: '50% 45%', credit: 'Frederic Leighton · Perseus on Pegasus · 1895',
        own: 'i4', land: { brand: I4, ...PROOF_MR },
        prog: { kind: 'pair' } } ] },
  ],
};
