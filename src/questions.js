/* Bank zadań z oryginalnej gry (assets/questions.json). Treść i klucze bez zmian.
   Zasada z oryginału: gra nie liczy matematyki, porównuje wybór z polem `poprawna`. */

export const NAZWY_SWIATOW = {
  1: 'Dojo Potęg',
  2: 'Kosmiczna Notacja',
  3: 'Bambusowy Las Pierwiastków',
  4: 'Finał: Sensei ΑΩ'
};

/** Aktywne zadania posortowane wg świata i bramki (jak w oryginale). */
export function przygotujZadania(json) {
  const lista = (json && Array.isArray(json.zadania)) ? json.zadania : [];
  return lista
    .filter(z => z && z.aktywne && z.swiat >= 1 && z.swiat <= 4 && z.obrazek)
    .sort((a, b) => (a.swiat - b.swiat) || (a.bramka - b.bramka));
}

/** Sprawdzenie odpowiedzi: wyłącznie porównanie z kluczem (kopia logiki z oryginału). */
export function czyPoprawna(zadanie, wybor) {
  const p = zadanie.poprawna;
  if (Array.isArray(p)) {
    if (!Array.isArray(wybor) || wybor.length !== p.length) return false;
    for (let i = 0; i < p.length; i++) if (wybor[i] !== p[i]) return false;
    return true;
  }
  return wybor === p;
}

/** Zadania z wybranych światów. */
export function filtrujSwiaty(zadania, swiaty) {
  const zb = new Set(swiaty);
  return zadania.filter(z => zb.has(z.swiat));
}

/** Czytelny zapis poprawnej odpowiedzi, np. "A", "P, F", "TAK, C". */
export function tekstOdpowiedzi(zadanie) {
  const p = zadanie.poprawna;
  return Array.isArray(p) ? p.join(', ') : String(p);
}
