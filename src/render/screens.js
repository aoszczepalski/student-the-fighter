/* Ekrany: START (menu, ustawienia, instrukcja sterowania), wybór działów lekcji, PAUZA, WYNIK.
   Każdy przycisk rejestruje prostokąt w ui.przyciski, więc działa też myszą. */
import { SZER, WYS, KOLOR, POSTACIE, AI_POZIOMY } from '../config.js';
import { rr, tekst, tekstKontur, clamp, easeOutBack, ptaszek, krzyzyk } from './util.js';
import { NAZWY_SWIATOW } from '../questions.js';

/** Największy rozmiar czcionki (nie większy niż chciany), przy którym napis mieści się w szerokości. */
function dopasuj(c, s, rozmiar, waga, maxW) {
  let r = rozmiar;
  c.font = waga + ' ' + r + 'px Nunito, sans-serif';
  const w = c.measureText(s).width;
  if (w > maxW) r = Math.floor(r * maxW / w);
  return r;
}

export const OPCJE_POGODY = [
  { id: 'api', nazwa: 'na żywo (Open-Meteo)' },
  { id: 'pogodnie', nazwa: 'pogodnie (ręcznie)' },
  { id: 'deszcz', nazwa: 'deszcz (ręcznie)' }
];
export const POZIOMY = ['pokaz', 'latwy', 'sredni', 'trudny'];
export const MENU = [
  { id: 'walka', etyk: 'WALKA' },
  { id: 'lekcja', etyk: 'TRYB LEKCJI' },
  { id: 'przygoda', etyk: 'PRZYGODA (oryginalna gra)' },
  { id: 'poziom', etyk: 'Przeciwnik' },
  { id: 'pogoda', etyk: 'Pogoda areny' }
];

function przycisk(c, ui, x, y, w, h, etyk, akcja, aktywny, opcje = {}) {
  const s = aktywny ? 1.04 : 1;
  c.save(); c.translate(x + w / 2, y + h / 2); c.scale(s, s);
  rr(c, -w / 2, -h / 2, w, h, 16);
  c.fillStyle = aktywny ? KOLOR.zloto : (opcje.tlo || 'rgba(26,34,56,0.88)'); c.fill();
  c.lineWidth = aktywny ? 5 : 3; c.strokeStyle = aktywny ? KOLOR.noc : KOLOR.pergamin; c.stroke();
  const roz = dopasuj(c, etyk, Math.round((opcje.rozmiar || 28) * ui.skala), '900', w - 28);
  tekst(c, etyk, 0, 2, roz, '900', aktywny ? KOLOR.noc : KOLOR.pergamin);
  c.restore();
  ui.przyciski.push({ x, y, w, h, akcja });
}

export function rysujStart(c, ui, obrazy, czas, etykietaPogody) {
  c.fillStyle = 'rgba(14,20,40,0.62)'; c.fillRect(0, 0, SZER, WYS);
  const g = c.createLinearGradient(0, 0, 0, 220); g.addColorStop(0, 'rgba(14,20,40,0.85)'); g.addColorStop(1, 'rgba(14,20,40,0)');
  c.fillStyle = g; c.fillRect(0, 0, SZER, 220);

  // postacie
  const bob = Math.sin(czas * 2.4) * 6;
  rysujObraz(c, obrazy.postawa, 165, 560 + bob, 330, 1);
  rysujObraz(c, obrazy.boss, 1115, 560 - bob, 340, -1);
  tekstKontur(c, POSTACIE.gracz.nazwa, 165, 600, Math.round(24 * ui.skala), '900', KOLOR.hpGracz, KOLOR.noc, 7);
  tekstKontur(c, POSTACIE.wrog.nazwa, 1115, 600, Math.round(24 * ui.skala), '900', '#D9C4FA', KOLOR.noc, 7);

  // tytuł
  const p = clamp(czas / 0.6, 0, 1);
  c.save(); c.translate(SZER / 2, 78); const s = 0.8 + 0.2 * easeOutBack(p); c.scale(s, s);
  tekstKontur(c, 'STUDENT THE FIGHTER', 0, 0, 74, '900', KOLOR.zloto, KOLOR.noc, 16);
  c.restore();
  tekstKontur(c, 'Ninja Potęg i Pierwiastków  |  matninja.pl', SZER / 2, 136, Math.round(24 * ui.skala), '800', KOLOR.pergamin, KOLOR.noc, 6);
  tekstKontur(c, etykietaPogody, SZER / 2, 170, Math.round(20 * ui.skala), '800', '#CFE0FF', KOLOR.noc, 6);

  ui.przyciski.length = 0;
  if (ui.ekran === 'lekcja') { rysujWyborLekcji(c, ui, obrazy); return; }

  // menu
  const x = SZER / 2 - 230, w = 460;
  const lista = ui.menu, glowne = lista.filter(m => m.id !== 'poziom' && m.id !== 'pogoda');
  const y0 = 200 + (3 - glowne.length) * 35;
  const poz = AI_POZIOMY[ui.poziom].nazwa;
  const pog = OPCJE_POGODY.find(o => o.id === ui.trybPogody).nazwa;
  lista.forEach((m, i) => {
    if (m.id === 'poziom') przycisk(c, ui, x, 418, w, 48, '<  Przeciwnik: ' + poz + '  >', 'menu:' + i, ui.wybor === i, { rozmiar: 22 });
    else if (m.id === 'pogoda') przycisk(c, ui, x, 474, w, 48, '<  Pogoda: ' + pog + '  >', 'menu:' + i, ui.wybor === i, { rozmiar: 22 });
    else przycisk(c, ui, x, y0 + i * 70, w, 58, m.etyk, 'menu:' + i, ui.wybor === i, { rozmiar: m.id === 'przygoda' ? 22 : 28 });
  });

  // instrukcja sterowania
  const iy = 538, iw = 744, ix = SZER / 2 - iw / 2;
  rr(c, ix, iy, iw, 128, 18); c.fillStyle = 'rgba(253,246,227,0.94)'; c.fill();
  c.lineWidth = 4; c.strokeStyle = KOLOR.granat; c.stroke();
  tekst(c, 'Sterowanie', ix + 24, iy + 24, Math.round(22 * ui.skala), '900', KOLOR.granat, 'left');
  const linie = [
    [['←', '→'], 'ruch'], [['↑'], 'skok'], [['Spacja'], 'atak'], [['Shift'], 'blok'],
    [['Esc'], 'pauza'], [['M'], 'dźwięk'], [['Enter'], 'start / zwój'], [['P'], 'projektor']
  ];
  // kolumny liczone z szerokości napisów, żeby w trybie projektora nic nie wychodziło poza ramkę
  let skK = ui.skala;
  const szerKomorki = (klaw, opis, sk) => {
    c.font = '900 ' + Math.round(16 * sk) + 'px Nunito, sans-serif';
    let w = 0; for (const k of klaw) w += Math.max(30, c.measureText(k).width + 16) + 6;
    c.font = '800 ' + Math.round(17 * sk) + 'px Nunito, sans-serif';
    return w + 2 + c.measureText(opis).width;
  };
  const kolumny = (sk) => [0, 1, 2, 3].map(k => Math.max(szerKomorki(...linie[k], sk), szerKomorki(...linie[k + 4], sk)));
  let kw = kolumny(skK);
  const miejsce = iw - 40, odstepy = 3 * 18;
  while (kw.reduce((a, b) => a + b, 0) + odstepy > miejsce && skK > 0.7) { skK -= 0.05; kw = kolumny(skK); }
  const luz = (miejsce - kw.reduce((a, b) => a + b, 0)) / 3;
  const kx0 = [0]; for (let k = 1; k < 4; k++) kx0.push(kx0[k - 1] + kw[k - 1] + luz);
  linie.forEach(([klaw, opis], i) => {
    const kol = i % 4, rz = Math.floor(i / 4);
    let kx = ix + 20 + kx0[kol], ky = iy + 62 + rz * 40;
    for (const k of klaw) kx = klawisz(c, kx, ky, k, skK) + 6;
    tekst(c, opis, kx + 2, ky, Math.round(17 * skK), '800', KOLOR.granat, 'left');
  });
  const zasady = 'Trzymaj Shift, żeby blokować. Wygrywa ten, kto pierwszy zbije zdrowie rywala do zera albo ma więcej zdrowia po 99 s.';
  tekst(c, zasady, SZER / 2, iy + 146, dopasuj(c, zasady, Math.round(17 * ui.skala), '800', SZER - 40), '800', KOLOR.pergamin);
  if (ui.projektor) tekstKontur(c, 'TRYB PROJEKTORA', SZER - 20, 24, 18, '900', KOLOR.zloto, KOLOR.noc, 5, 'right');
}

function klawisz(c, x, y, k, skala) {
  c.font = '900 ' + Math.round(16 * skala) + 'px Nunito, sans-serif';
  const w = Math.max(30, c.measureText(k).width + 16);
  rr(c, x, y - 15, w, 30, 7); c.fillStyle = KOLOR.granat; c.fill();
  tekst(c, k, x + w / 2, y + 1, Math.round(16 * skala), '900', KOLOR.pergamin);
  return x + w;
}

function rysujObraz(c, im, x, yStopy, wys, flip) {
  if (!im || !im.width) return;
  const s = wys / im.height, w = im.width * s;
  c.save(); c.translate(x, yStopy); c.scale(flip, 1); c.drawImage(im, -w / 2, -wys, w, wys); c.restore();
}

function rysujWyborLekcji(c, ui, obrazy) {
  const x = SZER / 2 - 330, y = 196, w = 660, h = 470;
  rr(c, x, y, w, h, 22); c.fillStyle = KOLOR.pergamin; c.fill(); c.lineWidth = 6; c.strokeStyle = KOLOR.granat; c.stroke();
  tekst(c, 'Tryb lekcji: wybierz działy', x + 30, y + 36, Math.round(28 * ui.skala), '900', KOLOR.granat, 'left');
  tekst(c, 'Zwój z zadaniem: po 5 s, potem co 15 s.', x + 30, y + 66, Math.round(17 * ui.skala), '700', KOLOR.granat, 'left');
  tekst(c, 'Dobra odpowiedź = super cios shurikenem.', x + 30, y + 88, Math.round(17 * ui.skala), '700', KOLOR.granat, 'left');
  rysujObraz(c, obrazy.mysli, x + w - 70, y + 150, 120, 1);
  [1, 2, 3, 4].forEach((s, i) => {
    const by = y + 106 + i * 62, wl = ui.swiaty[s];
    rr(c, x + 30, by, 500, 50, 12); c.fillStyle = wl ? KOLOR.granat : '#EFE5CC'; c.fill();
    c.lineWidth = 3; c.strokeStyle = KOLOR.granat; c.stroke();
    rr(c, x + 44, by + 11, 28, 28, 6); c.fillStyle = wl ? KOLOR.zloto : '#FFFFFF'; c.fill(); c.strokeStyle = KOLOR.noc; c.lineWidth = 2; c.stroke();
    if (wl) ptaszek(c, x + 58, by + 25, 9, KOLOR.noc, 4);
    tekst(c, (i + 1) + '.  ' + NAZWY_SWIATOW[s] + '  (' + (ui.liczbaZadan[s] || 0) + ' zad.)', x + 88, by + 26, Math.round(20 * ui.skala), '800', wl ? KOLOR.pergamin : KOLOR.granat, 'left');
    ui.przyciski.push({ x: x + 30, y: by, w: 500, h: 50, akcja: 'swiat:' + s });
  });
  const ile = [1, 2, 3, 4].filter(s => ui.swiaty[s]).reduce((a, s) => a + (ui.liczbaZadan[s] || 0), 0);
  tekst(c, 'Klawisze 1-4 zaznaczają działy. Wybrane zadania: ' + ile, x + 30, y + 368, Math.round(17 * ui.skala), '800', KOLOR.granat, 'left');
  przycisk(c, ui, x + 30, y + 394, 300, 56, ile ? 'START (Enter)' : 'Wybierz dział', 'lekcja:start', ile > 0, { rozmiar: 24 });
  przycisk(c, ui, x + 350, y + 394, 280, 56, 'Wróć (Esc)', 'lekcja:wroc', false, { rozmiar: 24, tlo: KOLOR.granat });
}

export function rysujPauze(c, ui, obrazy) {
  c.fillStyle = 'rgba(10,14,30,0.6)'; c.fillRect(0, 0, SZER, WYS);
  ui.przyciski.length = 0;
  rysujObraz(c, obrazy.medytacja, SZER / 2, 330, 190, 1);
  tekstKontur(c, 'PAUZA', SZER / 2, 380, 72, '900', KOLOR.zloto, KOLOR.noc, 14);
  przycisk(c, ui, SZER / 2 - 200, 430, 400, 60, 'WZNÓW (Esc)', 'pauza:wznow', true);
  przycisk(c, ui, SZER / 2 - 200, 504, 400, 56, 'MENU (Q)', 'pauza:menu', false, { rozmiar: 24 });
}

export function rysujWynik(c, ui, obrazy, runda, czasWyniku, lekcja) {
  const a = clamp((czasWyniku - 0.7) / 0.4, 0, 1);
  ui.przyciski.length = 0;
  if (a <= 0) return;
  c.globalAlpha = a;
  c.fillStyle = 'rgba(10,14,30,0.82)'; c.fillRect(0, 0, SZER, WYS);
  // pas pod tytułem mocniej przyciemniony, żeby zamrożone paski i etykiety HP nie prześwitywały
  const pas = c.createLinearGradient(0, 0, 0, 150); pas.addColorStop(0, 'rgba(10,14,30,0.9)'); pas.addColorStop(1, 'rgba(10,14,30,0)');
  c.fillStyle = pas; c.fillRect(0, 0, SZER, 150);
  const wyg = runda.wynik === 'wygrana', rem = runda.wynik === 'remis';
  const tytul = wyg ? 'Wygrana!' : (rem ? 'Remis' : 'Przegrana');
  const powod = runda.powod === 'czas' ? 'koniec czasu' : 'nokaut';
  rysujObraz(c, wyg ? obrazy.radosc : obrazy.au, 200, 610, 300, 1);
  c.save(); c.translate(SZER / 2, 120); const s = easeOutBack(clamp((czasWyniku - 0.7) / 0.5, 0, 1)); c.scale(s, s);
  tekstKontur(c, tytul, 0, 0, 96, '900', wyg ? KOLOR.zloto : KOLOR.pergamin, KOLOR.noc, 16);
  c.restore();
  tekstKontur(c, (wyg ? POSTACIE.gracz.nazwa + ' zdaje sesję' : (rem ? 'Nikt nie zdał' : POSTACIE.wrog.nazwa + ' górą')) + ' (' + powod + ')', SZER / 2, 188, Math.round(26 * ui.skala), '800', KOLOR.pergamin, KOLOR.noc, 6);

  const st = runda.statystyki();
  const bx = SZER / 2 - 250, by = 222, bw = lekcja ? 500 : 500, bh = lekcja ? 300 : 210;
  rr(c, bx, by, bw, bh, 18); c.fillStyle = KOLOR.pergamin; c.fill(); c.lineWidth = 5; c.strokeStyle = KOLOR.granat; c.stroke();
  const wiersze = [['Trafienia', st.trafienia + ' / ' + st.ciosy], ['Celność', st.celnosc + '%'], ['Zablokowane ciosy rywala', String(st.zablokowane)], ['Czas walki', st.czas + ' s'], ['Zdrowie na koniec', st.hpGracz + ' : ' + st.hpWrog]];
  wiersze.forEach(([k, v], i) => {
    tekst(c, k, bx + 28, by + 34 + i * 36, Math.round(20 * ui.skala), '800', KOLOR.granat, 'left');
    tekst(c, v, bx + bw - 28, by + 34 + i * 36, Math.round(20 * ui.skala), '900', KOLOR.granat, 'right');
  });
  if (lekcja) {
    const p = lekcja.podsumowanie();
    const y = by + 34 + 5 * 36;
    ptaszek(c, bx + 38, y, 9, KOLOR.dobrze, 4);
    tekst(c, 'Dobrze: ' + (p.dobrze.length ? p.dobrze.join(', ') : 'brak'), bx + 58, y, Math.round(19 * ui.skala), '800', KOLOR.granat, 'left');
    krzyzyk(c, bx + 38, y + 36, 8, KOLOR.granat, 4);
    tekst(c, 'Do omówienia: ' + (p.zle.length ? p.zle.join(', ') : 'brak'), bx + 58, y + 36, Math.round(19 * ui.skala), '800', KOLOR.granat, 'left');
  }
  const py = by + bh + 22;
  przycisk(c, ui, SZER / 2 - 250, py, 500, 60, 'ZAGRAJ PONOWNIE (Enter)', 'wynik:ponownie', true);
  przycisk(c, ui, SZER / 2 - 250, py + 72, lekcja ? 240 : 500, 52, 'MENU (Esc)', 'wynik:menu', false, { rozmiar: 22 });
  if (lekcja) przycisk(c, ui, SZER / 2 + 10, py + 72, 240, 52, ui.skopiowano ? 'Skopiowano' : 'Kopiuj listę (K)', 'wynik:kopiuj', false, { rozmiar: 20 });
  c.globalAlpha = 1;
}
