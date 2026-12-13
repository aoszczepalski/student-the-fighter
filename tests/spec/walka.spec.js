/* Logika walki: zasięg, blok, przerwa między atakami, granice areny, koniec walki. */
import { assert } from './assert.js';
import { WALKA, ARENA } from '../../src/config.js';
import { unikSkokiem, nowyZawodnik, wZasiegu, obliczObrazenia, sprobujAtak, rozstrzygnijCios, krokRuchu, rozdziel, ustawPatrzenie, ograniczDoAreny, odstep } from '../../src/combat.js';
import { utworzRng } from '../../src/rng.js';

const para = (dx) => {
  const a = nowyZawodnik(400, 'gracz'), b = nowyZawodnik(400 + dx, 'wrog');
  ustawPatrzenie(a, b);
  return [a, b];
};
const DOKLADNIE = WALKA.szerokosc + WALKA.zasieg; // odległość środków przy krawędziach dokładnie w zasięgu

export default function (t) {
  t('trafienie w zasięgu: odstęp krawędzi równy zasięgowi trafia', () => {
    const [a, b] = para(DOKLADNIE);
    assert.rowne(odstep(a, b), WALKA.zasieg);
    assert.ok(wZasiegu(a, b), 'na granicy zasięgu cios powinien trafiać');
    const r = rozstrzygnijCios(a, b);
    assert.ok(r.trafiony); assert.rowne(b.hp, WALKA.hp - WALKA.obrazenia);
  });

  t('brak trafienia poza zasięgiem (o 1 piksel za daleko)', () => {
    const [a, b] = para(DOKLADNIE + 1);
    assert.ok(!wZasiegu(a, b));
    const r = rozstrzygnijCios(a, b);
    assert.ok(!r.trafiony); assert.rowne(b.hp, WALKA.hp);
  });

  t('cios nie trafia za plecami atakującego', () => {
    const [a, b] = para(150);
    a.patrzy = -1;
    assert.ok(!wZasiegu(a, b));
  });

  t('blok zmniejsza obrażenia o 70% z zaokrągleniem w górę', () => {
    assert.rowne(obliczObrazenia(10, true), 3);
    assert.rowne(obliczObrazenia(10, false), 10);
    assert.rowne(obliczObrazenia(15, true), 5, '15 x 0,3 = 4,5 -> 5');
    assert.rowne(obliczObrazenia(25, true), 8, '25 x 0,3 = 7,5 -> 8');
    const [a, b] = para(200);
    b.blok = true;
    const r = rozstrzygnijCios(a, b);
    assert.ok(r.zablokowany); assert.rowne(b.hp, WALKA.hp - 3);
  });

  t('przerwa: drugi atak przed 450 ms nie startuje, po 450 ms startuje', () => {
    const [a] = para(200);
    assert.ok(sprobujAtak(a), 'pierwszy atak');
    const ster = {};
    let czas = 0;
    const dt = 1 / 120;
    while (czas < 0.44) { krokRuchu(a, ster, dt); a.rozbieg = 0; czas += dt; }
    assert.ok(!sprobujAtak(a), 'po ' + Math.round(czas * 1000) + ' ms jeszcze za wcześnie');
    while (czas < 0.452) { krokRuchu(a, ster, dt); czas += dt; }
    assert.ok(sprobujAtak(a), 'po ' + Math.round(czas * 1000) + ' ms atak dozwolony');
  });

  t('granice areny: 10 000 losowych sekwencji wejścia, postacie zawsze w granicach i bez przenikania', () => {
    const rng = utworzRng(2026);
    const min = ARENA.lewa + WALKA.szerokosc / 2, max = ARENA.prawa - WALKA.szerokosc / 2;
    for (let s = 0; s < 10000; s++) {
      const a = nowyZawodnik(min + rng() * (max - min), 'gracz'), b = nowyZawodnik(min + rng() * (max - min), 'wrog');
      rozdziel(a, b);
      for (let k = 0; k < 12; k++) {
        const los = () => ({ lewo: rng() < 0.5, prawo: rng() < 0.5, skok: rng() < 0.1, blok: rng() < 0.2 });
        krokRuchu(a, los(), 0.05); krokRuchu(b, los(), 0.05);
        rozdziel(a, b); ustawPatrzenie(a, b);
        if (rng() < 0.3 && sprobujAtak(a)) { a.rozbieg = 0; rozstrzygnijCios(a, b); }
        for (const p of [a, b]) assert.wZakresie(p.x, min - 1e-9, max + 1e-9, 'sekwencja ' + s);
        assert.ok(Math.abs(a.x - b.x) >= WALKA.szerokosc - 1e-6, 'przenikanie w sekwencji ' + s);
      }
    }
  });

  t('ściana: postać dociśnięta do krawędzi nie wychodzi poza arenę', () => {
    const a = nowyZawodnik(ARENA.lewa - 500, 'gracz');
    ograniczDoAreny(a);
    assert.rowne(a.x, ARENA.lewa + WALKA.szerokosc / 2);
    for (let i = 0; i < 200; i++) krokRuchu(a, { prawo: true }, 0.05);
    assert.rowne(a.x, ARENA.prawa - WALKA.szerokosc / 2);
  });

  t('HP nie spada poniżej 0 i po nokaucie nie ma kolejnych trafień', () => {
    const [a, b] = para(200);
    b.hp = 4;
    rozstrzygnijCios(a, b);
    assert.rowne(b.hp, 0);
    const r = rozstrzygnijCios(a, b);
    assert.ok(!r.trafiony); assert.rowne(b.hp, 0);
    assert.ok(!sprobujAtak(b), 'pokonany nie atakuje');
  });

  t('blok spowalnia ruch o połowę', () => {
    const a = nowyZawodnik(600, 'gracz'), b = nowyZawodnik(600, 'gracz');
    krokRuchu(a, { prawo: true }, 0.1);
    krokRuchu(b, { prawo: true, blok: true }, 0.1);
    assert.okolo(b.x - 600, (a.x - 600) * WALKA.blokSpowolnienie, 1e-9);
  });

  t('skok: postać wraca na ziemię', () => {
    const a = nowyZawodnik(600, 'gracz');
    krokRuchu(a, { skok: true }, 1 / 120);
    assert.ok(a.y > 0);
    for (let i = 0; i < 240; i++) krokRuchu(a, {}, 1 / 120);
    assert.rowne(a.y, 0);
  });

  t('skok jest unikiem: cios z ziemi nie trafia rywala wysoko w powietrzu', () => {
    const [a, b] = para(200);
    b.y = WALKA.unikWysokosc + 1;
    assert.ok(unikSkokiem(a, b));
    const r = rozstrzygnijCios(a, b);
    assert.ok(!r.trafiony && r.unik); assert.rowne(b.hp, WALKA.hp);
    b.y = WALKA.unikWysokosc - 1;
    assert.ok(rozstrzygnijCios(a, b).trafiony, 'niski skok nie chroni');
  });

  t('blok odbija atakującego (chwila bezbronności), a blokujący może od razu kontrować', () => {
    const [a, b] = para(200);
    b.blok = true; b.przerwa = 0.3;
    rozstrzygnijCios(a, b);
    assert.okolo(a.odbicie, WALKA.odbicieMs / 1000, 1e-9);
    assert.rowne(b.przerwa, 0);
    assert.ok(!sprobujAtak(a), 'odbity nie atakuje');
    const x0 = a.x; krokRuchu(a, { prawo: true }, 0.1); assert.rowne(a.x, x0, 'odbity nie chodzi');
  });

  t('w locie nie ma ataku, a po wylądowaniu chwila bez ataku i bez skoku', () => {
    const a = nowyZawodnik(400, 'gracz');
    krokRuchu(a, { skok: true }, 1 / 120);
    assert.ok(a.y > 0, 'postać powinna być w powietrzu');
    assert.ok(!sprobujAtak(a), 'atak w powietrzu nie może ruszyć');
    let k = 0;
    while (a.y > 0 && k++ < 1000) krokRuchu(a, {}, 1 / 120);
    assert.ok(a.ladowanie > 0, 'po wylądowaniu jest czas lądowania');
    assert.ok(!sprobujAtak(a), 'zaraz po wylądowaniu nie ma ataku');
    krokRuchu(a, { skok: true }, 1 / 120);
    assert.rowne(a.y, 0, 'zaraz po wylądowaniu nie ma kolejnego skoku');
    for (let i = 0; i < 60; i++) krokRuchu(a, {}, 1 / 120);
    assert.ok(sprobujAtak(a), 'po czasie lądowania atak znowu działa');
  });
}
