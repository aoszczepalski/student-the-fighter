/* Wczytywanie obrazów (ludziki, obrazki zadań) i fontów. Brak pliku nie zatrzymuje gry. */
import { LUDZIKI } from './config.js';

export function wczytajObraz(src) {
  return new Promise(res => {
    const im = new Image();
    im.onload = () => res(im);
    im.onerror = () => res(null);
    im.src = src;
  });
}

export async function wczytajLudziki(postep = () => {}) {
  const nazwy = Object.keys(LUDZIKI);
  const wynik = {};
  let zrobione = 0;
  await Promise.all(nazwy.map(n => wczytajObraz(LUDZIKI[n].plik).then(im => { wynik[n] = im; postep(++zrobione / nazwy.length); })));
  try {
    if (document.fonts && document.fonts.load) {
      await Promise.race([Promise.all([document.fonts.load('700 32px Nunito'), document.fonts.load('900 64px Nunito'), document.fonts.load('800 20px Nunito')]), new Promise(r => setTimeout(r, 2500))]);
    }
  } catch (e) { /* font zapasowy */ }
  return wynik;
}

const _zadania = {};
export function obrazZadania(z) {
  if (!_zadania[z.id]) _zadania[z.id] = wczytajObraz(z.obrazek);
  return _zadania[z.id];
}
