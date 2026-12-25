/* MET-3498 · the cinematic reel of the live home (/home-cine/) for the event pages: engine, decor, page, fonts and paintings are byte copies, only the words of this file differ.
   One row per evening, read from ?e=<ddmm>. No date and no other production on a card. Paintings and credits = /home-cine/config.js (his picks, KEEP.md K35, K42 to K47).
   No credit on a card: the page lists every painting once, in its footer (the build reads the names from the rows below). */
const EVENINGS = {
  2812: { stage: 'Кой е героят на Вашата история', cls: 'герой', production: 'на Вашата история', picked: 'Вашият избор' },
};
const E = EVENINGS[new URLSearchParams(location.search).get('e')] || EVENINGS[2812];
const H = [
  ['woman', 'Жена', '#D6537F', 'hero-lyubka-waterhouse-soul-of-the-rose.jpg', '50% 36%', 'John William Waterhouse · The Soul of the Rose · 1908'],
  ['man', 'Мъж', '#B8962E', 'nw-nw-n08.jpg', '50% 40%', 'Caspar David Friedrich · Wanderer above the Sea of Fog · c. 1818'],
  ['teen', 'Тийн', '#C8502B', 'nw-d01-16.jpg', '50% 40%', 'John Everett Millais · The Boyhood of Raleigh · 1870'],
  ['mother', 'Майка', '#2E8B6F', 'nw-nw-n17.jpg', '50% 40%', 'Caspar David Friedrich · Woman before the Rising Sun · c. 1818'],
  ['storyteller', 'Разказвач', '#4B4FA8', 'hero-fibonachko-durer.jpg', '50% 36%', 'Albrecht Dürer · Self-Portrait · 1500'],
  ['writer', 'Писател', '#8E44AD', 'hero-tvoreya-vermeer-art-of-painting.jpg', '58% 40%', 'Johannes Vermeer · The Art of Painting · c. 1668'],
  ['reader', 'Читател', '#5F8A3A', 'nw-d03-11.jpg', '50% 40%', 'Johannes Vermeer · The Geographer · 1669'],
  ['director', 'Режисьор', '#2F6DB5', 'hero-doverka-leonardo-ermine.jpg', '52% 40%', 'Leonardo da Vinci · Lady with an Ermine · c. 1490'],
];
export default {
  ui: { stage: E.stage, sets: 'Герои', heroes: 'Изберете героя', back: 'Назад', hint: '', picked: E.picked },
  sets: H.map(([id, name, accent, img, pos, credit], i) => ({ id: 'set-' + (i + 1), accent, heroes: [{ id, name, cls: E.cls, production: E.production, img, pos, credit: '' }] })),
};
