/* Tryb lekcji: co 15 s walki (albo po serii trafień) na arenie pojawia się Zwój z zadaniem.
   Każde zadanie pada w rundzie najwyżej raz, kolejność losowa (z ziarnem). Bez rysowania. */
import { LEKCJA, ARENA, WALKA } from './config.js';
import { utworzRng } from './rng.js';
import { tekstOdpowiedzi } from './questions.js';

export class Lekcja {
  constructor({ zadania = [], seed = 7 } = {}) {
    this.wszystkie = zadania.slice();
    this.seed = seed;
    this.reset();
  }

  reset() {
    this.rng = utworzRng(this.seed);
    this.kolejka = this.wszystkie.slice();
    for (let i = this.kolejka.length - 1; i > 0; i--) {     // tasowanie Fishera-Yatesa
      const j = Math.floor(this.rng() * (i + 1));
      [this.kolejka[i], this.kolejka[j]] = [this.kolejka[j], this.kolejka[i]];
    }
    this.doZwoju = LEKCJA.zwojCoS;
    this.zwoj = null;            // {x} gdy leży na arenie
    this.wyniki = [];            // [{id, poprawna, odpowiedz, klucz}]
    this.biezace = null;
  }

  /** Krok czasu walki. combo = liczba trafień z rzędu gracza. Zwraca 'zwoj', gdy właśnie się pojawił. */
  krok(dt, combo, xGracza) {
    if (this.zwoj || !this.kolejka.length) return null;
    this.doZwoju -= dt;
    if (this.doZwoju <= 0 || combo >= LEKCJA.comboDoZwoju) {
      const min = ARENA.lewa + 80, max = ARENA.prawa - 80;
      let x = min + this.rng() * (max - min);
      if (Math.abs(x - xGracza) < 160) x = xGracza < (min + max) / 2 ? Math.min(max, xGracza + 260) : Math.max(min, xGracza - 260);
      this.zwoj = { x, czas: 0 };
      return 'zwoj';
    }
    return null;
  }

  /** Czy gracz stoi przy zwoju (może wcisnąć Enter). */
  moznaPodniesc(gracz) {
    return !!this.zwoj && gracz.y <= 1 && Math.abs(gracz.x - this.zwoj.x) <= LEKCJA.zasiegPodniesienia + WALKA.szerokosc / 2;
  }

  /** Podniesienie zwoju: zwraca zadanie do rozwiązania. */
  podnies() {
    if (!this.zwoj || !this.kolejka.length) return null;
    this.zwoj = null;
    this.biezace = this.kolejka.shift();
    return this.biezace;
  }

  /** Zapis odpowiedzi na bieżące zadanie, restart licznika zwoju. */
  zapisz(poprawna, odpowiedz) {
    if (!this.biezace) return;
    const z = this.biezace;
    this.wyniki.push({ id: z.id, poprawna, odpowiedz, klucz: tekstOdpowiedzi(z) });
    this.biezace = null;
    this.doZwoju = LEKCJA.zwojCoS;
  }

  podsumowanie() {
    const dobrze = this.wyniki.filter(w => w.poprawna).map(w => w.id);
    const zle = this.wyniki.filter(w => !w.poprawna).map(w => w.id);
    return { dobrze, zle, razem: this.wyniki.length };
  }

  /** Tekst do schowka na omówienie po lekcji. */
  tekstDoSchowka() {
    const p = this.podsumowanie();
    const linie = ['Student The Fighter - tryb lekcji', 'Zadania dobrze za pierwszym razem: ' + (p.dobrze.length ? p.dobrze.join(', ') : 'brak')];
    linie.push('Zadania do omówienia (źle): ' + (p.zle.length ? p.zle.join(', ') : 'brak'));
    for (const w of this.wyniki.filter(x => !x.poprawna)) linie.push('  zadanie ' + w.id + ': poprawna odpowiedź ' + w.klucz);
    return linie.join('\n');
  }
}
