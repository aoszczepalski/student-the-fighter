/* Kolory: elementy, które trzeba odróżnić, różnią się jasnością (nie tylko odcieniem), teksty spełniają WCAG AA. */
import { assert } from './assert.js';
import { KOLOR } from '../../src/config.js';
import { kontrast, luminancja } from '../../src/render/util.js';

export default function (t) {
  t('kontrast: paski zdrowia gracza i przeciwnika różnią się jasnością co najmniej 3:1', () => {
    assert.ok(kontrast(KOLOR.hpGracz, KOLOR.hpWrog) >= 3, 'jest ' + kontrast(KOLOR.hpGracz, KOLOR.hpWrog).toFixed(2));
  });

  t('kontrast: oba paski odcinają się od tła paska', () => {
    assert.ok(kontrast(KOLOR.hpGracz, KOLOR.hpTlo) >= 3);
    assert.ok(kontrast(KOLOR.hpUbytek, KOLOR.hpWrog) >= 3, 'ubytek widoczny na pasku przeciwnika');
    assert.ok(luminancja(KOLOR.hpWrog) > luminancja(KOLOR.hpTlo), 'fiolet jaśniejszy od tła');
  });

  t('kontrast: przyciski "dobrze" i "źle" (P/F, TAK/NIE) różnią się jasnością co najmniej 3:1', () => {
    assert.ok(kontrast(KOLOR.dobrze, KOLOR.zle) >= 3);
  });

  t('kontrast: teksty interfejsu spełniają WCAG AA (4,5:1)', () => {
    const pary = [[KOLOR.pergamin, KOLOR.noc], [KOLOR.granat, KOLOR.pergamin], ['#FFFFFF', KOLOR.dobrze], [KOLOR.noc, KOLOR.zloto], [KOLOR.pergamin, KOLOR.granat], [KOLOR.hpGracz, KOLOR.noc]];
    for (const [a, b] of pary) assert.ok(kontrast(a, b) >= 4.5, a + ' na ' + b + ': ' + kontrast(a, b).toFixed(2));
  });
}
