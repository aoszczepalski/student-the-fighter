/* Klawiatura: klawisze trzymane (ruch, blok) i jednorazowe wciśnięcia (atak, skok),
   które czekają w buforze do najbliższego kroku logiki, więc szybkie stuknięcie nie ginie. */

const BLOKUJ_PRZEWIJANIE = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' ', 'Spacebar']);

export class Wejscie {
  constructor(cel = window) {
    this.trzymane = new Set();
    this.wcisniete = [];
    this.sluchacze = [];
    cel.addEventListener('keydown', e => {
      if (BLOKUJ_PRZEWIJANIE.has(e.key)) e.preventDefault();
      if (!e.repeat) this.wcisniete.push(e.key);
      this.trzymane.add(e.key);
      for (const f of this.sluchacze) f(e);
    });
    cel.addEventListener('keyup', e => { this.trzymane.delete(e.key); });
    cel.addEventListener('blur', () => this.trzymane.clear());
  }

  /** Rejestruje obsługę klawisza dla menu i paneli (wywoływana od razu). */
  naKlawisz(f) { this.sluchacze.push(f); }

  /** Stan sterowania dla rundy; zużywa bufor jednorazowych wciśnięć. */
  pobierz() {
    const t = this.trzymane;
    const w = {
      lewo: t.has('ArrowLeft'),
      prawo: t.has('ArrowRight'),
      blok: t.has('Shift'),
      atak: this.wcisniete.includes(' ') || this.wcisniete.includes('Spacebar'),
      skok: this.wcisniete.includes('ArrowUp')
    };
    this.wcisniete.length = 0;
    return w;
  }

  /** Czyści wszystko (nowa runda: nic nie przechodzi z poprzedniej). */
  wyczysc() { this.wcisniete.length = 0; }
}
