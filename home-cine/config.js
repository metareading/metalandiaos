/* home v5 (MET-3456, 21.12) · cinematic v1 (sandbox 7b9fd12) on screen 1 · ONLY the words of this file changed, every other file of /home-cine/ is a byte copy.
   Why: his word 14.12 (cinematic-v9/ROUNDS.md) „we still do not reveal the 8 agents … We communicate New Woman or communicate meta reading“ → no agent name and
   no agent class in any visible text; name = the role of the home (HOLA.roles), cls = its production, production = the next meeting (HOLA.clubs). Paintings, ids,
   order, accents, focus and credits are those of 7b9fd12, with one swap: И4 (director) gets Leonardo's Lady with an Ermine, his word 14.12 „the lady with the Hermelin
   is for I4“ (round 12, 787d1d63); mother takes v1's director painting (Rembrandt) until he names one. The original v1 header follows. */
/* cinematic-v9 · the only place with words and pictures of the cinematic hero control (drops in for control/home-now/config.js).
   One card = one awakener = one whole classical painting (public domain). The hero ids are the ids of home-now/config.js and of the home's ROLES
   (projects/maitapp-home/build.py): the page keeps listening for { type:'ep5-role', hero:<id> }.
   Which painting goes with which id = TREASURE in projects/maitapp-home/build.py (the home's own picks), except storyteller: there the home shows the guide
   (Friedrich), here it is Фибо (Dürer), so all 8 awakeners of the brief are on the reel. Credits = CREDITS of the same file; Dürer added.
   Order = the order of the awakeners (1 Доверка … 8 Творея). Dates = the brief (pre-production meetings); each hero gets the club of HERO_CLUB in build.py (its next meeting).
   img = file in ./art/ · pos = focus of the figure in the painting (x y, for the breath and the light) · accent = the colour of the hero. */
export default {
  ui: { stage: 'Осемте героя на Металандия', sets: 'Герои', heroes: 'Изберете героя си', back: 'Назад',
        hint: 'Докоснете картината, за да изберете героя си', picked: 'Вашият герой' },
  sets: [
    { id: 'set-1', accent: '#2E8B6F', heroes: [{ id: 'mother', name: 'Майка', cls: 'МетаРодител',
      production: 'МетаТийн · вт 22.12', img: 'hero-eko-rembrandt-aristotle.jpg', pos: '45% 40%', credit: 'Rembrandt · Aristotle with a Bust of Homer · 1653' }] },
    { id: 'set-2', accent: '#D6537F', heroes: [{ id: 'woman', name: 'Жена', cls: 'Нова Жена',
      production: 'Нова Жена · пон 21.12', img: 'hero-lyubka-waterhouse-soul-of-the-rose.jpg', pos: '50% 36%', credit: 'John William Waterhouse · The Soul of the Rose · 1908' }] },
    { id: 'set-3', accent: '#2F6DB5', heroes: [{ id: 'director', name: 'Режисьор', cls: 'И4',
      production: 'FrAIday · пт 18.12', img: 'hero-doverka-leonardo-ermine.jpg', pos: '52% 40%', credit: 'Leonardo da Vinci · Lady with an Ermine · c. 1490' }] },
    { id: 'set-4', accent: '#C8502B', heroes: [{ id: 'teen', name: 'Тийн', cls: 'МетаТийн',
      production: 'МетаТийн · вт 22.12', img: 'hero-kurajku-raphael-young-man.jpg', pos: '50% 40%', credit: 'Raphael · Portrait of a Young Man · c. 1514' }] },
    { id: 'set-5', accent: '#B8962E', heroes: [{ id: 'man', name: 'Мъж', cls: 'МеттаМъж',
      production: 'FrAIday · пт 18.12', img: 'hero-obemko-holbein-gisze.jpg', pos: '48% 38%', credit: 'Hans Holbein the Younger · The Merchant Georg Gisze · 1532' }] },
    { id: 'set-6', accent: '#5F8A3A', heroes: [{ id: 'reader', name: 'Читател', cls: 'Метачетене',
      production: 'Метачетене · вт 29.12', img: 'hero-hola-vermeer-astronomer.jpg', pos: '45% 42%', credit: 'Johannes Vermeer · The Astronomer · 1668' }] },
    { id: 'set-7', accent: '#4B4FA8', heroes: [{ id: 'storyteller', name: 'Разказвач', cls: 'ТРИП',
      production: 'Метаписане · пон 21.12', img: 'hero-fibonachko-durer.jpg', pos: '50% 36%', credit: 'Albrecht Dürer · Self-Portrait · 1500' }] },
    { id: 'set-8', accent: '#8E44AD', heroes: [{ id: 'writer', name: 'Писател', cls: 'Метаписане',
      production: 'Метаписане · пон 21.12', img: 'hero-tvoreya-vermeer-art-of-painting.jpg', pos: '58% 40%', credit: 'Johannes Vermeer · The Art of Painting · c. 1668' }] },
  ],
};
