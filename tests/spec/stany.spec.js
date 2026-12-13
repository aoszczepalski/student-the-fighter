/* Maszyna stanów: każde dozwolone przejście działa, niedozwolone są odrzucane. */
import { assert } from './assert.js';
import { MaszynaStanow, PRZEJSCIA, STANY } from '../../src/state.js';

export default function (t) {
  t('stany: start -> runda -> wynik -> runda (zagraj ponownie)', () => {
    const m = new MaszynaStanow();
    assert.rowne(m.stan, 'START');
    assert.ok(m.wyslij('start')); assert.rowne(m.stan, 'RUNDA');
    assert.ok(m.wyslij('koniec')); assert.rowne(m.stan, 'WYNIK');
    assert.ok(m.wyslij('ponownie')); assert.rowne(m.stan, 'RUNDA');
  });

  t('stany: każde przejście z tabeli prowadzi do istniejącego stanu', () => {
    for (const [z, mapa] of Object.entries(PRZEJSCIA)) {
      assert.ok(STANY.includes(z), z);
      for (const [zd, cel] of Object.entries(mapa)) {
        assert.ok(STANY.includes(cel), z + ' / ' + zd);
        const m = new MaszynaStanow(); m.stan = z;
        assert.ok(m.wyslij(zd)); assert.rowne(m.stan, cel);
      }
    }
  });

  t('stany: niedozwolone przejścia są odrzucane', () => {
    const m = new MaszynaStanow();
    assert.ok(!m.wyslij('koniec'), 'z ekranu startowego nie ma wyniku');
    assert.ok(!m.wyslij('ponownie'));
    m.wyslij('start');
    assert.ok(!m.wyslij('start'), 'runda nie startuje dwa razy');
    m.wyslij('pytanie');
    assert.ok(!m.wyslij('pauza'), 'w trakcie pytania nie ma pauzy');
    assert.rowne(m.stan, 'PYTANIE');
  });

  t('stany: pauza i wznowienie, wyjście do menu', () => {
    const m = new MaszynaStanow();
    m.wyslij('start'); m.wyslij('pauza');
    assert.rowne(m.stan, 'PAUZA');
    m.wyslij('wznow'); assert.rowne(m.stan, 'RUNDA');
    m.wyslij('pauza'); m.wyslij('menu'); assert.rowne(m.stan, 'START');
  });
}
