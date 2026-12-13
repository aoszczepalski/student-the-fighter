/* Runda walki: gracz, przeciwnik, zegar i zasady wygranej. Bez rysowania.
   krok(dt, wejscie) przesuwa świat o dt sekund i zwraca listę zdarzeń dla efektów i dźwięków. */
import { WALKA, LEKCJA } from './config.js';
import { nowyZawodnik, krokRuchu, sprobujAtak, rozstrzygnijCios, rozdziel, ustawPatrzenie, wZasiegu } from './combat.js';
import { Przeciwnik } from './ai.js';
import { utworzRng } from './rng.js';
import { AI_POZIOMY } from './config.js';

export class Runda {
  constructor({ poziom = 'sredni', seed = 1 } = {}) {
    this.poziom = AI_POZIOMY[poziom] ? poziom : 'sredni';
    this.seed = seed;
    this.reset();
  }

  /** Pełny reset: pozycje, zdrowie, przerwy, zegar, bufory. Nic nie przechodzi z poprzedniej rundy. */
  reset() {
    this.rng = utworzRng(this.seed);
    this.gracz = nowyZawodnik(WALKA.startGracz, 'gracz');
    this.wrog = nowyZawodnik(WALKA.startWrog, 'wrog');
    this.wrog.dodatkowaPrzerwa = (AI_POZIOMY[this.poziom].przerwaDodMs) / 1000;
    this.wrog.mnoznikPredkosci = AI_POZIOMY[this.poziom].predkosc;
    this.wrog.czasZamachu = AI_POZIOMY[this.poziom].zamachMs / 1000;
    ustawPatrzenie(this.gracz, this.wrog);
    this.ai = new Przeciwnik(this.poziom, this.rng);
    this.czas = WALKA.czasRundyS;
    this.intro = WALKA.introS;
    this.faza = 'intro';            // 'intro' | 'walka' | 'koniec'
    this.wynik = null;              // 'wygrana' | 'przegrana' | 'remis'
    this.powod = null;              // 'ko' | 'czas'
    this.buforAtaku = 0;
    this.wzmocnienieWroga = 0;
    this.czasWalki = 0;
    this.combo = 0;
    this.licznikRund = (this.licznikRund || 0) + 1;
  }

  /** Lekcja: super cios po dobrej odpowiedzi (omija blok i zasięg, to pocisk). */
  superCios() {
    if (this.faza !== 'walka') return null;
    const dmg = LEKCJA.superCios;
    this.wrog.hp = Math.max(0, this.wrog.hp - dmg);
    this.gracz.hp = Math.min(WALKA.hp, this.gracz.hp + LEKCJA.leczenie);
    this.gracz.stat.ciosy++;
    this.gracz.stat.trafienia++;
    this.wrog.stat.otrzymane += dmg;
    const z = { typ: 'super', dmg, x: this.wrog.x, y: this.wrog.y, leczenie: LEKCJA.leczenie };
    if (this.wrog.hp <= 0) this._koniec('wygrana', 'ko');
    return z;
  }

  /** Lekcja: przeciwnik wzmocniony po złej odpowiedzi. */
  wzmocnijWroga(s = LEKCJA.wzmocnienieS) {
    this.wzmocnienieWroga = s;
  }

  krok(dt, wej = {}) {
    const zdarzenia = [];
    if (this.faza === 'koniec') return zdarzenia;
    if (wej.atak) this.buforAtaku = WALKA.buforAtakuS;

    if (this.faza === 'intro') {
      this.intro -= dt;
      if (this.intro <= 0) { this.faza = 'walka'; zdarzenia.push({ typ: 'start' }); }
      this.buforAtaku = 0;
      return zdarzenia;
    }

    this.czasWalki += dt;
    this.czas = Math.max(0, this.czas - dt);
    this.wzmocnienieWroga = Math.max(0, this.wzmocnienieWroga - dt);
    const cfg = AI_POZIOMY[this.poziom];
    this.wrog.mnoznikObrazen = this.wzmocnienieWroga > 0 ? LEKCJA.wzmocnienieMnoznik : 1;
    this.wrog.mnoznikPredkosci = cfg.predkosc * (this.wzmocnienieWroga > 0 ? 1.3 : 1);

    const g = this.gracz, w = this.wrog;

    // 1. ruch
    krokRuchu(g, { lewo: wej.lewo, prawo: wej.prawo, skok: wej.skok, blok: wej.blok }, dt);
    const sterAI = this.ai.decyduj(dt, w, g);
    krokRuchu(w, sterAI, dt);
    rozdziel(g, w);
    ustawPatrzenie(g, w);

    // 2. ataki (z buforem wejścia gracza)
    if (this.buforAtaku > 0 && sprobujAtak(g)) { this.buforAtaku = 0; zdarzenia.push({ typ: 'zamach', kto: 'gracz' }); }
    this.buforAtaku = Math.max(0, this.buforAtaku - dt);
    // kontra po odbitym ciosie gracza jest szybka, zwykły atak przeciwnika ma długi, widoczny zamach
    w.czasZamachu = sterAI.kontra ? WALKA.rozbiegMs / 1000 : cfg.zamachMs / 1000;
    if (sterAI.atak && sprobujAtak(w)) zdarzenia.push({ typ: 'zamach', kto: 'wrog', kontra: !!sterAI.kontra });

    // 3. rozstrzygnięcie zamachów, które właśnie się skończyły
    for (const [a, b, kto] of [[g, w, 'gracz'], [w, g, 'wrog']]) {
      if (a.rozbieg > 0) {
        a.rozbieg -= dt;
        if (a.rozbieg <= 0) {
          a.rozbieg = 0;
          a.poCiosie = 0.16;
          const r = rozstrzygnijCios(a, b);
          if (r.trafiony) {
            zdarzenia.push({ typ: 'trafienie', kto, dmg: r.dmg, zablokowany: r.zablokowany, x: r.x, y: r.y });
            if (kto === 'gracz') this.combo = r.zablokowany ? this.combo : this.combo + 1;
            else this.combo = 0;
          } else {
            zdarzenia.push({ typ: 'pudlo', kto });
          }
        }
      }
    }

    // 4. koniec rundy
    if (g.hp <= 0 || w.hp <= 0) {
      this._koniec(g.hp > 0 ? 'wygrana' : (w.hp > 0 ? 'przegrana' : 'remis'), 'ko');
    } else if (this.czas <= 0) {
      this._koniec(g.hp > w.hp ? 'wygrana' : (g.hp < w.hp ? 'przegrana' : 'remis'), 'czas');
    }
    if (this.faza === 'koniec') zdarzenia.push({ typ: 'koniec', wynik: this.wynik, powod: this.powod });
    return zdarzenia;
  }

  _koniec(wynik, powod) {
    this.faza = 'koniec';
    this.wynik = wynik;
    this.powod = powod;
    this.gracz.rozbieg = 0; this.wrog.rozbieg = 0;
    this.gracz.blok = false; this.wrog.blok = false;
  }

  /** Statystyki na ekran wyniku. */
  statystyki() {
    const s = this.gracz.stat;
    return {
      trafienia: s.trafienia,
      ciosy: s.ciosy,
      celnosc: s.ciosy ? Math.round(100 * s.trafienia / s.ciosy) : 0,
      zablokowane: this.gracz.stat.zablokowaneOtrzymane,
      czas: Math.round(this.czasWalki),
      hpGracz: this.gracz.hp,
      hpWrog: this.wrog.hp
    };
  }

  czyWZasiegu() { return wZasiegu(this.gracz, this.wrog); }
}
