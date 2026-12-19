/* Runda: pełna symulacja walki, koniec czasu, reset bez przecieków między rundami. */
import { assert } from './assert.js';
import { WALKA, KROK_S } from '../../src/config.js';
import { Runda } from '../../src/round.js';

/** Gracz-bot: idzie do rywala i atakuje, gdy jest w zasięgu. */
function graj(runda, maxS = 120, strategia = 'atak') {
  let t = 0;
  while (runda.faza !== 'koniec' && t < maxS) {
    const g = runda.gracz, w = runda.wrog;
    const blisko = Math.abs(w.x - g.x) - WALKA.szerokosc <= WALKA.zasieg - 10;
    const wej = strategia === 'stoj' ? {} : { prawo: !blisko && w.x > g.x, lewo: !blisko && w.x < g.x, atak: blisko };
    runda.krok(KROK_S, wej);
    t += KROK_S;
  }
  return t;
}

export default function (t) {
  t('runda: aktywny gracz wygrywa z łatwym przeciwnikiem przez nokaut', () => {
    const r = new Runda({ poziom: 'latwy', seed: 1 });
    graj(r);
    assert.rowne(r.faza, 'koniec'); assert.rowne(r.wynik, 'wygrana'); assert.rowne(r.powod, 'ko');
    assert.rowne(r.wrog.hp, 0);
  });

  t('runda: bierny gracz przegrywa (przeciwnik podchodzi i atakuje)', () => {
    const r = new Runda({ poziom: 'sredni', seed: 3 });
    graj(r, 120, 'stoj');
    assert.rowne(r.wynik, 'przegrana'); assert.rowne(r.gracz.hp, 0);
  });

  t('runda: po zdrowiu 0 walka staje i nic się już nie zmienia', () => {
    const r = new Runda({ poziom: 'latwy', seed: 1 });
    graj(r);
    const migawka = JSON.stringify([r.gracz.hp, r.wrog.hp, r.gracz.x, r.wrog.x]);
    for (let i = 0; i < 240; i++) r.krok(KROK_S, { atak: true, prawo: true });
    assert.rowne(JSON.stringify([r.gracz.hp, r.wrog.hp, r.gracz.x, r.wrog.x]), migawka);
  });

  t('runda: koniec czasu, wygrywa ten z większym zdrowiem', () => {
    const r = new Runda({ poziom: 'latwy', seed: 1 });
    r.krok(WALKA.introS + KROK_S, {});
    r.wrog.hp = 40; r.gracz.hp = 70;
    r.czas = 0.005;
    r.krok(KROK_S, {});
    assert.rowne(r.faza, 'koniec'); assert.rowne(r.powod, 'czas'); assert.rowne(r.wynik, 'wygrana');
  });

  t('runda: remis przy równym zdrowiu po czasie', () => {
    const r = new Runda({ poziom: 'latwy', seed: 1 });
    r.krok(WALKA.introS + KROK_S, {});
    r.czas = 0.001;
    r.krok(KROK_S, {});
    assert.rowne(r.wynik, 'remis');
  });

  t('reset po "Zagraj ponownie": pozycje, zdrowie, przerwy, czas i bufory jak na starcie', () => {
    const r = new Runda({ poziom: 'trudny', seed: 9 });
    const start = JSON.stringify({ g: r.gracz, w: r.wrog, czas: r.czas, faza: r.faza, bufor: r.buforAtaku, wzm: r.wzmocnienieWroga });
    graj(r, 30);
    r.buforAtaku = 0.1; r.wzmocnienieWroga = 3; r.gracz.przerwa = 0.3; r.wrog.ogluszenie = 0.1;
    r.reset();
    const poResecie = JSON.stringify({ g: r.gracz, w: r.wrog, czas: r.czas, faza: r.faza, bufor: r.buforAtaku, wzm: r.wzmocnienieWroga });
    assert.rowne(poResecie, start, 'stan po resecie musi być identyczny ze startowym');
    assert.rowne(r.gracz.hp, WALKA.hp); assert.rowne(r.wrog.hp, WALKA.hp);
    assert.rowne(r.gracz.x, WALKA.startGracz); assert.rowne(r.wrog.x, WALKA.startWrog);
    assert.rowne(r.czas, WALKA.czasRundyS);
  });

  t('bufor wejścia: spacja wciśnięta tuż przed końcem przerwy wykonuje cios', () => {
    const r = new Runda({ poziom: 'latwy', seed: 1 });
    r.krok(WALKA.introS + KROK_S, {});
    r.krok(KROK_S, { atak: true });
    assert.rowne(r.gracz.stat.ciosy, 1);
    let t = 0;
    while (r.gracz.przerwa > 0.1) { r.krok(KROK_S, {}); t += KROK_S; }
    r.krok(KROK_S, { atak: true });
    while (r.gracz.przerwa > 0 && r.gracz.stat.ciosy === 1) r.krok(KROK_S, {});
    for (let i = 0; i < 3; i++) r.krok(KROK_S, {});
    assert.rowne(r.gracz.stat.ciosy, 2, 'zbuforowany cios powinien się wykonać');
  });

  t('intro: przed napisem WALKA! wejście jest ignorowane', () => {
    const r = new Runda({ poziom: 'latwy', seed: 1 });
    r.krok(KROK_S, { atak: true, prawo: true });
    assert.rowne(r.gracz.stat.ciosy, 0);
    assert.rowne(r.gracz.x, WALKA.startGracz);
  });

  t('balans: bezmyślne wciskanie spacji wygrywa z łatwym, ale przegrywa z trudnym', () => {
    const wygrane = (poziom) => { let n = 0; for (let s = 1; s <= 40; s++) { const r = new Runda({ poziom, seed: s }); graj(r); if (r.wynik === 'wygrana') n++; } return n; };
    assert.ok(wygrane('latwy') >= 32, 'łatwy powinien dać się pokonać prostą grą');
    assert.ok(wygrane('trudny') <= 8, 'trudnego nie da się pokonać samym spamem');
  });

  t('balans: zamach przeciwnika jest dłuższy niż gracza (czas na blok albo skok)', () => {
    for (const poziom of ['latwy', 'sredni', 'trudny']) {
      const r = new Runda({ poziom, seed: 1 });
      assert.ok(r.wrog.czasZamachu > r.gracz.czasZamachu, poziom);
      assert.ok(r.wrog.czasZamachu >= 0.15, poziom + ': zamach musi być widoczny');
    }
  });

  t('balans: skakanie i klikanie spacji nie wygrywa z rywalem średnim i trudnym', () => {
    for (const poziom of ['sredni', 'trudny']) {
      let wygrane = 0;
      for (let seed = 1; seed <= 20; seed++) {
        const r = new Runda({ poziom, seed });
        let t = 0, nast = 0;
        while (r.faza !== 'koniec' && t < 120) {
          const g = r.gracz, w = r.wrog;
          const blisko = Math.abs(w.x - g.x) - WALKA.szerokosc <= WALKA.zasieg - 10;
          const wej = { prawo: !blisko && w.x > g.x, lewo: !blisko && w.x < g.x };
          if (t >= nast) { nast = t + 0.25; if (blisko) wej.atak = true; if (g.y <= 0) wej.skok = true; }
          r.krok(KROK_S, wej); t += KROK_S;
        }
        if (r.wynik === 'wygrana') wygrane++;
      }
      assert.ok(wygrane <= 6, poziom + ': skakanie z klikaniem wygrało ' + wygrane + '/20');
    }
  });

  t('balans: ciągły blok z kontrą nie wygrywa (przeciwnik nie bije w mur bloku)', () => {
    for (const poziom of ['sredni', 'trudny']) {
      let wygrane = 0;
      for (let seed = 1; seed <= 10; seed++) {
        const r = new Runda({ poziom, seed });
        let t = 0;
        while (r.faza !== 'koniec' && t < 120) {
          const g = r.gracz, w = r.wrog;
          const blisko = Math.abs(w.x - g.x) - WALKA.szerokosc <= WALKA.zasieg - 10;
          const wej = { prawo: !blisko && w.x > g.x, lewo: !blisko && w.x < g.x };
          if (blisko && w.odbicie > 0) wej.atak = true; else wej.blok = true;
          r.krok(KROK_S, wej); t += KROK_S;
        }
        if (r.wynik === 'wygrana') wygrane++;
      }
      assert.ok(wygrane <= 2, poziom + ': ciągły blok wygrał ' + wygrane + '/10');
    }
  });

  t('poziom pokazowy: samo podchodzenie i spacja wygrywa pewnie (do prezentacji)', () => {
    let wygrane = 0, minHp = 100;
    for (let seed = 1; seed <= 20; seed++) {
      const r = new Runda({ poziom: 'pokaz', seed });
      let t = 0, nast = 0;
      while (r.faza !== 'koniec' && t < 120) {
        const g = r.gracz, w = r.wrog;
        const blisko = Math.abs(w.x - g.x) - WALKA.szerokosc <= WALKA.zasieg - 10;
        const wej = { prawo: !blisko && w.x > g.x, lewo: !blisko && w.x < g.x };
        if (t >= nast) { nast = t + 0.25; if (blisko) wej.atak = true; }
        r.krok(KROK_S, wej); t += KROK_S;
      }
      if (r.wynik === 'wygrana') { wygrane++; minHp = Math.min(minHp, r.gracz.hp); }
    }
    assert.ok(wygrane === 20, 'pokaz: wygrane ' + wygrane + '/20');
    assert.ok(minHp >= 50, 'pokaz: najniższe zdrowie gracza po wygranej ' + minHp);
  });
}
