/* Przeciwnik: zbliża się poza zasięgiem, atakuje w zasięgu, działa powtarzalnie z ziarnem. */
import { assert } from './assert.js';
import { WALKA } from '../../src/config.js';
import { Przeciwnik } from '../../src/ai.js';
import { nowyZawodnik, ustawPatrzenie } from '../../src/combat.js';
import { utworzRng } from '../../src/rng.js';

export default function (t) {
  t('AI: poza zasięgiem zbliża się do gracza', () => {
    const ai = new Przeciwnik('sredni', utworzRng(1));
    const g = nowyZawodnik(300, 'gracz'), w = nowyZawodnik(1000, 'wrog');
    ustawPatrzenie(g, w);
    const s = ai.decyduj(1 / 120, w, g);
    assert.ok(s.lewo && !s.prawo, 'przeciwnik po prawej idzie w lewo');
    assert.ok(!s.atak, 'nie atakuje z daleka');
  });

  t('AI: w zasięgu atakuje (w ciągu 3 s na każdym poziomie)', () => {
    for (const poziom of ['latwy', 'sredni', 'trudny']) {
      const ai = new Przeciwnik(poziom, utworzRng(5));
      const g = nowyZawodnik(500, 'gracz'), w = nowyZawodnik(500 + WALKA.szerokosc + 60, 'wrog');
      ustawPatrzenie(g, w);
      let ataki = 0;
      for (let i = 0; i < 360; i++) if (ai.decyduj(1 / 120, w, g).atak) ataki++;
      assert.ok(ataki > 0, 'poziom ' + poziom + ' nie zaatakował');
    }
  });

  t('AI: ten sam seed daje te same decyzje', () => {
    const przebieg = () => {
      const ai = new Przeciwnik('trudny', utworzRng(77));
      const g = nowyZawodnik(500, 'gracz'), w = nowyZawodnik(720, 'wrog');
      ustawPatrzenie(g, w);
      const slad = [];
      for (let i = 0; i < 600; i++) { const s = ai.decyduj(1 / 120, w, g); slad.push(+s.lewo + 2 * s.prawo + 4 * s.atak + 8 * s.blok); }
      return slad.join('');
    };
    assert.rowne(przebieg(), przebieg());
  });

  t('AI: trudny poziom blokuje częściej niż łatwy', () => {
    const blokiNa = (poziom) => {
      const ai = new Przeciwnik(poziom, utworzRng(11));
      const g = nowyZawodnik(500, 'gracz'), w = nowyZawodnik(500 + WALKA.szerokosc + 40, 'wrog');
      ustawPatrzenie(g, w);
      g.rozbieg = 0.09;
      let n = 0;
      for (let i = 0; i < 6000; i++) if (ai.decyduj(1 / 120, w, g).blok) n++;
      return n;
    };
    assert.ok(blokiNa('trudny') > blokiNa('latwy'));
  });
}
