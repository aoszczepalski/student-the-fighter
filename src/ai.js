/* Przeciwnik sterowany przez komputer. Podejmuje decyzję co reakcjaMs:
   zbliża się, atakuje w zasięgu, czasem blokuje cios gracza albo robi krok w tył. */
import { AI_POZIOMY, WALKA } from './config.js';
import { odstep } from './combat.js';

export class Przeciwnik {
  constructor(poziom, rng) {
    this.cfg = AI_POZIOMY[poziom] || AI_POZIOMY.sredni;
    this.rng = rng;
    this.reset();
  }

  reset() {
    this.doDecyzji = 0;
    this.zamiar = 'zblizaj';   // 'zblizaj' | 'stoj' | 'cofaj' | 'blok'
    this.blokDo = 0;
    this.chceAtak = false;
  }

  /** Zwraca sterowanie {lewo, prawo, skok, blok, atak} na ten krok. */
  decyduj(dt, ja, gracz) {
    this.doDecyzji -= dt;
    this.blokDo = Math.max(0, this.blokDo - dt);
    const d = odstep(ja, gracz);
    const wZasiegu = d <= WALKA.zasieg - 6;

    if (this.doDecyzji <= 0) {
      this.doDecyzji = this.cfg.reakcjaMs / 1000 * (0.75 + this.rng() * 0.5);
      this.chceAtak = false;
      if (gracz.rozbieg > 0 && d <= WALKA.zasieg + 20 && this.rng() < this.cfg.blokSzansa) {
        this.zamiar = 'blok';
        this.blokDo = 0.32;
      } else if (!wZasiegu) {
        this.zamiar = 'zblizaj';
      } else if (ja.przerwa <= 0 && this.rng() < this.cfg.atakSzansa) {
        this.zamiar = 'stoj';
        this.chceAtak = true;
      } else if (this.rng() < this.cfg.cofanieSzansa) {
        this.zamiar = 'cofaj';
      } else {
        this.zamiar = 'stoj';
      }
    }

    const kierDoGracza = Math.sign(gracz.x - ja.x) || ja.patrzy;
    const ster = { lewo: false, prawo: false, skok: false, blok: false, atak: false };
    if (this.zamiar === 'blok' && this.blokDo > 0) ster.blok = true;
    else if (this.zamiar === 'zblizaj' && !wZasiegu) {
      if (kierDoGracza > 0) ster.prawo = true; else ster.lewo = true;
    } else if (this.zamiar === 'cofaj') {
      if (kierDoGracza > 0) ster.lewo = true; else ster.prawo = true;
    }
    if (this.chceAtak && wZasiegu && ja.przerwa <= 0) { ster.atak = true; this.chceAtak = false; }
    return ster;
  }
}
