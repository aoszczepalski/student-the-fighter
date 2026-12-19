/* Tryb lekcji: zwój co 15 s albo po serii trafień, każde zadanie raz, lista do omówienia. */
import { assert } from './assert.js';
import { LEKCJA, WALKA } from '../../src/config.js';
import { Lekcja } from '../../src/lesson.js';
import { Runda } from '../../src/round.js';
import { przygotujZadania, czyPoprawna } from '../../src/questions.js';

export default function (t, zasoby) {
  const wczytaj = async () => przygotujZadania(await zasoby.wczytajJSON('assets/questions.json'));

  t('lekcja: pierwszy zwój po 5 s, kolejny 15 s po odpowiedzi', async () => {
    const l = new Lekcja({ zadania: await wczytaj(), seed: 1 });
    const czekaj = () => { let t = 0; while (t < 30) { if (l.krok(0.05, 0, 300) === 'zwoj') return t; t += 0.05; } return null; };
    assert.wZakresie(czekaj(), LEKCJA.pierwszyZwojS - 0.1, LEKCJA.pierwszyZwojS + 0.01);
    assert.ok(Math.abs(l.zwoj.x - 300) >= 150, 'zwój nie pojawia się pod nogami gracza');
    const z = l.podnies(); l.zapisz(true, z.poprawna);
    assert.wZakresie(czekaj(), LEKCJA.zwojCoS - 0.1, LEKCJA.zwojCoS + 0.01);
  });

  t('lekcja: kolejna runda tej samej lekcji zachowuje listę i nie powtarza zadań', async () => {
    const l = new Lekcja({ zadania: await wczytaj(), seed: 3 });
    l.zwoj = { x: 1 }; const a = l.podnies(); l.zapisz(false, 'X');
    l.nowaRunda();
    assert.rowne(l.wyniki.length, 1); assert.rowne(l.rundy, 2); assert.rowne(l.zwoj, null);
    l.zwoj = { x: 1 }; const b = l.podnies();
    assert.ok(a.id !== b.id);
  });

  t('lekcja: seria 3 trafień przywołuje zwój od razu', async () => {
    const l = new Lekcja({ zadania: await wczytaj(), seed: 1 });
    assert.rowne(l.krok(0.1, LEKCJA.comboDoZwoju, 300), 'zwoj');
  });

  t('lekcja: każde zadanie pada najwyżej raz, a kolejność zależy od ziarna', async () => {
    const z = await wczytaj();
    const l = new Lekcja({ zadania: z, seed: 4 });
    const ids = [];
    for (let i = 0; i < z.length; i++) { l.zwoj = { x: 500 }; const x = l.podnies(); ids.push(x.id); l.zapisz(true, x.poprawna); }
    assert.rowne(new Set(ids).size, 44);
    l.zwoj = null; assert.rowne(l.krok(100, 99, 0), null, 'po wyczerpaniu zadań zwój już się nie pojawia');
    const kolejnosc = (seed) => { const x = new Lekcja({ zadania: z, seed }); return x.kolejka.map(q => q.id).join(','); };
    assert.rowne(kolejnosc(4), kolejnosc(4), 'to samo ziarno, ta sama kolejność');
    assert.ok(kolejnosc(4) !== kolejnosc(5), 'inne ziarno, inna kolejność');
  });

  t('lekcja: podsumowanie i lista do schowka zgadzają się z odpowiedziami', async () => {
    const z = await wczytaj();
    const l = new Lekcja({ zadania: z, seed: 2 });
    const odp = [];
    for (let i = 0; i < 4; i++) {
      l.zwoj = { x: 500 };
      const x = l.podnies();
      const dobrze = i % 2 === 0;
      const wybor = dobrze ? x.poprawna : (Array.isArray(x.poprawna) ? ['?', '?'] : '?');
      l.zapisz(czyPoprawna(x, wybor), wybor);
      odp.push([x.id, dobrze]);
    }
    const p = l.podsumowanie();
    assert.gleboko(p.dobrze, odp.filter(o => o[1]).map(o => o[0]));
    assert.gleboko(p.zle, odp.filter(o => !o[1]).map(o => o[0]));
    const tekst = l.tekstDoSchowka();
    for (const [id, ok] of odp) if (!ok) assert.ok(tekst.includes('zadanie ' + id + ': poprawna odpowiedź'), tekst);
  });

  t('lekcja: można podnieść zwój tylko stojąc przy nim', async () => {
    const l = new Lekcja({ zadania: await wczytaj(), seed: 1 });
    l.zwoj = { x: 600 };
    assert.ok(l.moznaPodniesc({ x: 600 + LEKCJA.zasiegPodniesienia, y: 0 }));
    assert.ok(!l.moznaPodniesc({ x: 600 + LEKCJA.zasiegPodniesienia + WALKA.szerokosc, y: 0 }));
    assert.ok(!l.moznaPodniesc({ x: 600, y: 50 }), 'nie w powietrzu');
  });

  t('lekcja: super cios zadaje 25 obrażeń i leczy 10 HP, wzmocnienie trwa 5 s', () => {
    const r = new Runda({ poziom: 'latwy', seed: 1 });
    r.krok(WALKA.introS + 0.01, {});
    r.gracz.hp = 50;
    r.superCios();
    assert.rowne(r.wrog.hp, WALKA.hp - LEKCJA.superCios); assert.rowne(r.gracz.hp, 60);
    r.wzmocnijWroga();
    assert.rowne(r.wzmocnienieWroga, LEKCJA.wzmocnienieS);
    r.krok(0.5, {});
    assert.okolo(r.wrog.mnoznikObrazen, LEKCJA.wzmocnienieMnoznik, 1e-9);
    for (let i = 0; i < 60; i++) r.krok(0.1, {});
    assert.rowne(r.wzmocnienieWroga, 0);
  });

  t('lekcja: ?kolejnosc=po-kolei daje stałą kolejność działów i bramek (zgodną z kluczem odpowiedzi)', async () => {
    const zad = await wczytaj();
    const l = new Lekcja({ zadania: zad, seed: 123, poKolei: true });
    assert.gleboko(l.kolejka.map(z => z.id), zad.map(z => z.id));
    const l2 = new Lekcja({ zadania: zad, seed: 999, poKolei: true });
    assert.gleboko(l2.kolejka.map(z => z.id), zad.map(z => z.id));
  });
}
