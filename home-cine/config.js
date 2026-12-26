/* home v6 (MET-3456, 21.12) · his word 21.12 „No rembrand - almost all the paintings are not correct“ → his master out of every card; his word 21.12 „we are not using the new paintings in the artifacts like NewWoman - they should be used in the website“ → the six cards with no word take a New Woman card-game painting as a STAND-IN (asked); his picks 21.12 „1C 2 C 3B 4A“ → mother, teen, man, reader are his; „the old for 5 and 6“ → storyteller Dürer, writer Vermeer Art of Painting (v5). Table: metabrain/inbox/MET-3456/home-v6/README.md */
/* home v5 (MET-3456, 21.12) · cinematic v1 (sandbox 7b9fd12) on screen 1 · ONLY the words of this file changed, every other file of /home-cine/ is a byte copy.
   Why: his word 14.12 (cinematic-v9/ROUNDS.md) „we still do not reveal the 8 agents … We communicate New Woman or communicate meta reading“ → no agent name and
   no agent class in any visible text; name = the role of the home (HOLA.roles), cls = its production, production = the next meeting (HOLA.clubs). Paintings, ids,
   order, accents, focus and credits are those of 7b9fd12, with one swap: И4 (director) gets Leonardo's Lady with an Ermine, his word 14.12 „the lady with the Hermelin
   is for I4“ (round 12, 787d1d63); mother took v1's director painting until he names one (v6: taken out by his word 21.12). The original v1 header follows. */
/* cinematic-v9 · the only place with words and pictures of the cinematic hero control (drops in for control/home-now/config.js).
   One card = one awakener = one whole classical painting (public domain). The hero ids are the ids of home-now/config.js and of the home's ROLES
   (projects/maitapp-home/build.py): the page keeps listening for { type:'ep5-role', hero:<id> }.
   Which painting goes with which id = TREASURE in projects/maitapp-home/build.py (the home's own picks), except storyteller: there the home shows the guide
   (Friedrich), here it is Фибо (Dürer), so all 8 awakeners of the brief are on the reel. Credits = CREDITS of the same file; Dürer added.
   Order = the order of the awakeners (1 Доверка … 8 Творея). Dates = the brief (pre-production meetings); each hero gets the club of HERO_CLUB in build.py (its next meeting).
   img = file in ./art/ · pos = focus of the figure in the painting (x y, for the breath and the light) · accent = the colour of the hero. */
const CFG = {
  ui: { stage: 'Осемте героя на Металандия', sets: 'Герои', heroes: 'Изберете героя си', back: 'Назад',
        hint: 'Докоснете картината, за да изберете героя си', picked: 'Вашият герой' },
  sets: [
    { id: 'set-1', accent: '#2E8B6F', heroes: [{ id: 'mother', name: 'Майка', cls: 'МетаРодител',
      production: 'МетаТийн · вт 05.01@20 | вт 19.01', img: 'nw-nw-n17.jpg', pos: '50% 40%', credit: 'Caspar David Friedrich · Woman before the Rising Sun · c. 1818' }] },
    { id: 'set-2', accent: '#D6537F', heroes: [{ id: 'woman', name: 'Жена', cls: 'Нова Жена',
      production: 'Нова Жена · пон 04.01 | пон 18.01', img: 'hero-lyubka-waterhouse-soul-of-the-rose.jpg', pos: '50% 36%', credit: 'John William Waterhouse · The Soul of the Rose · 1908' }] },
    { id: 'set-3', accent: '#2F6DB5', heroes: [{ id: 'director', name: 'Режисьор', cls: 'И4',
      production: 'FrAIday · пт 08.01 | пт 15.01', img: 'hero-doverka-leonardo-ermine.jpg', pos: '52% 40%', credit: 'Leonardo da Vinci · Lady with an Ermine · c. 1490' }] },
    { id: 'set-4', accent: '#C8502B', heroes: [{ id: 'teen', name: 'Тийн', cls: 'МетаТийн',
      production: 'МетаТийн · вт 05.01@20 | вт 19.01', img: 'nw-d01-16.jpg', pos: '50% 40%', credit: 'John Everett Millais · The Boyhood of Raleigh · 1870' }] },
    { id: 'set-5', accent: '#B8962E', heroes: [{ id: 'man', name: 'Мъж', cls: 'МеттаМъж',
      production: 'FrAIday · пт 08.01 | пт 15.01', img: 'nw-nw-n08.jpg', pos: '50% 40%', credit: 'Caspar David Friedrich · Wanderer above the Sea of Fog · c. 1818' }] },
    { id: 'set-6', accent: '#5F8A3A', heroes: [{ id: 'reader', name: 'Читател', cls: 'Метачетене',
      production: 'Метачетене · вт 29.12@20 | вт 12.01', img: 'nw-d03-11.jpg', pos: '50% 40%', credit: 'Johannes Vermeer · The Geographer · 1669' }] },
    { id: 'set-7', accent: '#4B4FA8', heroes: [{ id: 'storyteller', name: 'Разказвач', cls: 'ТРИП',
      production: 'Метачетене · вт 29.12@20 | вт 12.01', img: 'hero-fibonachko-durer.jpg', pos: '50% 36%', credit: 'Albrecht Dürer · Self-Portrait · 1500' }] },
    { id: 'set-8', accent: '#8E44AD', heroes: [{ id: 'writer', name: 'Писател', cls: 'Метаписане',
      production: 'Метачетене · вт 29.12@20 | вт 12.01', img: 'hero-tvoreya-vermeer-art-of-painting.jpg', pos: '58% 40%', credit: 'Johannes Vermeer · The Art of Painting · c. 1668' }] },
  ],
};

/* 25.12 MET-3456: the hero's caption shows the first date that is not over, as clubOf in index.html; „@20“ = over at 20:00, else at midnight; none left = only the name. */
const now = new Date();
CFG.sets.forEach((s) => s.heroes.forEach((h) => {
  const [name, dates] = h.production.split(' · ');
  const left = (dates || '').split(' | ').find((x) => {
    const m = /(\d{1,2})\.(\d{1,2})(?:@(\d+))?$/.exec(x); if (!m) return false;
    const d = new Date(now.getFullYear(), m[2] - 1, +m[1], +(m[3] || 24)); if (now - d > 183 * 864e5) d.setFullYear(d.getFullYear() + 1); else if (d - now > 183 * 864e5) d.setFullYear(d.getFullYear() - 1);
    return d > now;
  });
  h.production = left ? name + ' · ' + left.replace(/@\d+$/, '') : name;
}));
export default CFG;
