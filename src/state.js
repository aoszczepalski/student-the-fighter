/* Maszyna stanów gry. Wszystkie przejścia są w jednej tabeli, nic nie zmienia stanu z boku. */

export const STANY = ['START', 'RUNDA', 'PAUZA', 'PYTANIE', 'WYNIK'];

export const PRZEJSCIA = {
  START:   { start: 'RUNDA' },
  RUNDA:   { pauza: 'PAUZA', pytanie: 'PYTANIE', koniec: 'WYNIK', menu: 'START' },
  PAUZA:   { wznow: 'RUNDA', menu: 'START' },
  PYTANIE: { odpowiedz: 'RUNDA' },
  WYNIK:   { ponownie: 'RUNDA', menu: 'START' }
};

export class MaszynaStanow {
  constructor(poZmianie = () => {}) {
    this.stan = 'START';
    this.poZmianie = poZmianie;
    this.historia = ['START'];
  }

  /** Wysyła zdarzenie. Zwraca true, gdy przejście istnieje i zostało wykonane. */
  wyslij(zdarzenie) {
    const cel = (PRZEJSCIA[this.stan] || {})[zdarzenie];
    if (!cel) return false;
    const poprz = this.stan;
    this.stan = cel;
    this.historia.push(cel);
    this.poZmianie(poprz, cel, zdarzenie);
    return true;
  }
}
