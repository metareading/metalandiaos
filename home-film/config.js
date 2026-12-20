/* cinematic-v9 · the only place with words and pictures of the cinematic hero control (drops in for control/home-now/config.js).
   Round 12 (his word 14.12): one card = one PRODUCTION = one whole classical painting (public domain). The 8 agents are never named here:
   players meet them on the first night inside a production. No agent name, no agent class in any visible text.
   The hero ids are role ids of the home (course-v1 content/main-page.json roles, projects/maitapp-home/build.py): the page keeps listening for
   { type:'ep5-role', hero:<id> }. id → production as in main-page.json and HERO_CLUB: woman = Нова Жена · writer = Метаписане · teen = МетаТийн ·
   reader = Метачетене · director = И4 · man = FrAIday (the home sends man to the FrAIday club). mother and storyteller have no card of their own.
   Order = the next date (his words 13.12 and 14.12); И4 has no next date yet (none in the brief, none found in kb 14.12) → no date line.
   name = the production · when = its next meeting · img = file in ./art/ · pos = focus of the figure (x y) · accent = the colour of the card. */
/* home v3 (MET-3456 · 20.12): the 8 heroes of the home, no meeting dates (his word 19.12 „we have the 8 heroes. We don't use the one with the
   specific co-op meeting pre-productions dates. They are at the call to action.“). Only this file differs from cinematic-v10/config.js;
   name = the hero, when = the production (shown under the name). Paintings: the six of v10 + Klimt (mother) and Hughes (storyteller) from the
   home-pick carousel config. */
export default {
  ui: { stage: 'Героите на Металандия', sets: 'Герои', heroes: 'Изберете своя герой', back: 'Назад',
        hint: 'Докоснете картината за избор на герой', picked: 'Това е Вашият герой' },
  sets: [
    { id: 'set-1', accent: '#D6537F', heroes: [{ id: 'woman', name: 'Жена', when: 'НоваЖена',
      img: 'hero-lyubka-waterhouse-soul-of-the-rose.jpg', pos: '50% 36%', credit: 'John William Waterhouse · The Soul of the Rose · 1908' }] },
    { id: 'set-2', accent: '#2F6DB5', heroes: [{ id: 'man', name: 'Мъж', when: 'МеттаМъж',
      img: 'hero-eko-rembrandt-aristotle.jpg', pos: '45% 40%', credit: 'Rembrandt · Aristotle with a Bust of Homer · 1653' }] },
    { id: 'set-3', accent: '#C8502B', heroes: [{ id: 'teen', name: 'Тийн', when: 'МетаТийн',
      img: 'hero-kurajku-raphael-young-man.jpg', pos: '50% 40%', credit: 'Raphael · Portrait of a Young Man · c. 1514' }] },
    { id: 'set-4', accent: '#D4895E', heroes: [{ id: 'mother', name: 'Майка', when: 'МетаРодител',
      img: 'mother-klimt-three-ages.webp', pos: '44% 50%', credit: 'Gustav Klimt · The Three Ages of Woman · 1905' }] },
    { id: 'set-5', accent: '#5F8A3A', heroes: [{ id: 'reader', name: 'Читател', when: 'Метачетене',
      img: 'hero-hola-vermeer-astronomer.jpg', pos: '45% 42%', credit: 'Johannes Vermeer · The Astronomer · 1668' }] },
    { id: 'set-6', accent: '#8E44AD', heroes: [{ id: 'writer', name: 'Писателка', when: 'Метаписане',
      img: 'hero-tvoreya-vermeer-art-of-painting.jpg', pos: '58% 40%', credit: 'Johannes Vermeer · The Art of Painting · c. 1668' }] },
    { id: 'set-7', accent: '#EFE4C9', heroes: [{ id: 'storyteller', name: 'Разказвачка', when: 'ТРИП',
      img: 'hero-storyteller-hughes-midsummer-eve.jpg', pos: '50% 50%', credit: 'Edward Robert Hughes · Midsummer Eve · c. 1908' }] },
    { id: 'set-8', accent: '#2E8B6F', heroes: [{ id: 'director', name: 'Режисьор', when: 'И4',
      img: 'hero-doverka-leonardo-ermine.jpg', pos: '52% 40%', credit: 'Leonardo da Vinci · Lady with an Ermine · c. 1490' }] },
  ],
};
