/* Liczby ze specyfikacji projektu pilnowane testem, żeby nikt ich po cichu nie zmienił. */
import { assert } from './assert.js';
import { WALKA, POGODA, LEKCJA, AI_POZIOMY, ARENA, SZER } from '../../src/config.js';

export default function (t) {
  t('konfiguracja: walka zgodna ze specyfikacją', () => {
    assert.rowne(WALKA.hp, 100); assert.rowne(WALKA.obrazenia, 10); assert.rowne(WALKA.zasieg, 110);
    assert.rowne(WALKA.przerwaMs, 450); assert.rowne(WALKA.blokRedukcjaProc, 70); assert.rowne(WALKA.blokSpowolnienie, 0.5);
    assert.rowne(WALKA.czasRundyS, 99);
    assert.ok(ARENA.lewa >= 0 && ARENA.prawa <= SZER && ARENA.lewa < ARENA.prawa);
  });

  t('konfiguracja: pogoda (jedno miasto, limit 5 s), lekcja (15 s, 25 obrażeń, +10 HP, 5 s, 3 s)', () => {
    assert.rowne(POGODA.miasto, 'Warszawa'); assert.rowne(POGODA.timeoutMs, 5000);
    assert.rowne(POGODA.komunikatBledu, 'Nie udało się pobrać pogody. Gramy na arenie domyślnej.');
    assert.rowne(LEKCJA.zwojCoS, 15); assert.rowne(LEKCJA.superCios, 25); assert.rowne(LEKCJA.leczenie, 10);
    assert.rowne(LEKCJA.wzmocnienieS, 5); assert.rowne(LEKCJA.pokazOdpowiedziS, 3);
  });

  t('konfiguracja: trzy poziomy przeciwnika, trudniejszy reaguje szybciej', () => {
    assert.gleboko(Object.keys(AI_POZIOMY), ['pokaz', 'latwy', 'sredni', 'trudny']);
    assert.ok(AI_POZIOMY.pokaz.reakcjaMs > AI_POZIOMY.latwy.reakcjaMs && AI_POZIOMY.latwy.reakcjaMs > AI_POZIOMY.sredni.reakcjaMs && AI_POZIOMY.sredni.reakcjaMs > AI_POZIOMY.trudny.reakcjaMs);
  });
}
