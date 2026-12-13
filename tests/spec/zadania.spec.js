/* Bank zadań: 44 aktywne zadania, każdy obrazek istnieje, klucze identyczne z oryginałem. */
import { assert } from './assert.js';
import { przygotujZadania, czyPoprawna, filtrujSwiaty, tekstOdpowiedzi } from '../../src/questions.js';

export default function (t, zasoby) {
  t('zadania: 44 aktywne zadania, zadanie 41 wyłączone', async () => {
    const json = await zasoby.wczytajJSON('assets/questions.json');
    const z = przygotujZadania(json);
    assert.rowne(z.length, 44);
    assert.ok(!z.some(x => x.id === '41'));
    assert.rowne(json.zadania.find(x => x.id === '41').aktywne, false);
  });

  t('zadania: każdy obrazek zadania istnieje', async () => {
    const z = przygotujZadania(await zasoby.wczytajJSON('assets/questions.json'));
    for (const x of z) assert.ok(await zasoby.istnieje(x.obrazek), 'brak ' + x.obrazek);
  });

  t('zadania: treść pliku identyczna z oryginałem gry (klucze, typy, obrazki)', async () => {
    const teraz = await zasoby.wczytajJSON('assets/questions.json');
    const oryg = await zasoby.wczytajJSON('tests/fixtures/questions-oryginal.json');
    assert.rowne(JSON.stringify(teraz), JSON.stringify(oryg));
  });

  t('zadania: sprawdzanie odpowiedzi wyłącznie kluczem dla wszystkich typów', async () => {
    const z = przygotujZadania(await zasoby.wczytajJSON('assets/questions.json'));
    const typy = new Set();
    for (const x of z) {
      typy.add(x.typ);
      assert.ok(czyPoprawna(x, Array.isArray(x.poprawna) ? [...x.poprawna] : x.poprawna), 'klucz zadania ' + x.id);
      const zla = Array.isArray(x.poprawna) ? [x.poprawna[0], x.poprawna[1] === 'C' ? 'D' : (x.poprawna[1] === 'P' ? 'F' : (x.poprawna[1] === 'F' ? 'P' : 'C'))] : (x.poprawna === 'A' ? 'B' : 'A');
      assert.ok(!czyPoprawna(x, zla), 'zła odpowiedź zadania ' + x.id);
      assert.ok(!czyPoprawna(x, null));
    }
    assert.gleboko([...typy].sort(), ['ABCD', 'ABCDE', 'LUKI2', 'PF2', 'TN_ABC']);
  });

  t('zadania: filtr działów i czytelny zapis odpowiedzi', async () => {
    const z = przygotujZadania(await zasoby.wczytajJSON('assets/questions.json'));
    const s14 = filtrujSwiaty(z, [1, 4]);
    assert.ok(s14.length > 0 && s14.every(x => x.swiat === 1 || x.swiat === 4));
    assert.rowne(filtrujSwiaty(z, [1, 2, 3, 4]).length, 44);
    assert.rowne(tekstOdpowiedzi({ poprawna: ['TAK', 'C'] }), 'TAK, C');
  });
}
