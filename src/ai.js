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
    this.chceSkok = false;
    this.kontra = false;
    this.poprzZamach = false;
    this.poprzLadowanie = false;
    this.blokGracza = 0;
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
    // jak długo gracz trzyma blok bez przerwy: przeciwnik nie wali w ścianę bloku, tylko czeka na otwarcie
    this.blokGracza = gracz.blok ? this.blokGracza + dt : 0;
    const murBloku = this.blokGracza > 0.6;

    // każdy nowy zamach gracza w pobliżu jest osobno oceniany: blok albo (rzadziej) unik skokiem
    const zamach = gracz.rozbieg > 0;
    if (zamach && !this.poprzZamach && d <= WALKA.zasieg + 30 && ja.ogluszenie <= 0 && ja.rozbieg <= 0) {
      const los = this.rng();
      if (los < this.cfg.blokSzansa) { this.zamiar = 'blok'; this.blokDo = 0.3; this.doDecyzji = 0.3; }
      else if (los < this.cfg.blokSzansa + this.cfg.skokSzansa && ja.y <= 0) { this.chceSkok = true; }
    }
    this.poprzZamach = zamach;

    if (this.doDecyzji <= 0) {
      this.doDecyzji = this.cfg.reakcjaMs / 1000 * (0.75 + this.rng() * 0.5);
      this.chceAtak = false;
      if (wZasiegu && ja.przerwa <= 0 && (gracz.odbicie > 0 || gracz.przerwa > 0.15) && this.rng() < this.cfg.karanie) {
        this.zamiar = 'stoj';           // gracz po chybionym albo odbitym ciosie: kara
        this.chceAtak = true;
        this.kontra = true;
      } else if (!wZasiegu) {
        this.zamiar = 'zblizaj';
      } else if (murBloku && wZasiegu) {
        this.zamiar = this.rng() < 0.5 ? 'cofaj' : 'stoj';   // gracz stoi w bloku: odejście albo czekanie na otwarcie
      } else if (ja.przerwa <= 0 && this.rng() < this.cfg.atakSzansa) {
        this.zamiar = 'stoj';
        this.chceAtak = true;
      } else if ((ja.poCiosie > 0 || ja.przerwa > 0.2) && this.rng() < this.cfg.cofanieSzansa * 3) {
        this.zamiar = 'cofaj';          // po własnym ciosie odskok, żeby nie oberwać w czasie przerwy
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
    if (murBloku && !this.kontra) this.chceAtak = false;
    if (this.chceAtak && wZasiegu && ja.przerwa <= 0) { ster.atak = true; ster.kontra = this.kontra; this.chceAtak = false; this.kontra = false; }
    if (this.chceSkok) { ster.skok = true; this.chceSkok = false; }
    // kontra: zaraz po udanym bloku (rywal odbity) przeciwnik od razu decyduje ponownie
    if (gracz.odbicie > 0 && this.zamiar === 'blok') { this.doDecyzji = Math.min(this.doDecyzji, 0.05); this.blokDo = 0; }
    if (gracz.odbicie > 0 && wZasiegu && ja.przerwa <= 0 && !ster.atak && this.rng() < this.cfg.karanie * 0.2) { ster.atak = true; ster.kontra = true; }
    // kara za lądowanie: gracz spada blisko ziemi albo właśnie wylądował, więc nie zdąży ani skoczyć, ani uderzyć
    const laduje = (gracz.vy < 0 && gracz.y < 90) || gracz.ladowanie > 0.08;
    if (laduje && !this.poprzLadowanie && wZasiegu && ja.przerwa <= 0 && ja.y <= 0 && !ster.atak && this.rng() < this.cfg.karanie) { ster.atak = true; ster.kontra = true; this.zamiar = 'stoj'; }
    this.poprzLadowanie = laduje;
    return ster;
  }
}
