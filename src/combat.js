/* Czysta logika walki: bez rysowania i bez przeglądarki, dzięki temu testowalna w Node.
   Pozycja x to środek postaci, y to wysokość nad ziemią (0 = stoi). Czas w sekundach. */
import { WALKA, ARENA } from './config.js';

const POL = WALKA.szerokosc / 2;

export function nowyZawodnik(x, nazwa) {
  return {
    nazwa,
    x, y: 0, vy: 0,
    hp: WALKA.hp,
    patrzy: 1,            // 1 = w prawo, -1 = w lewo
    przerwa: 0,           // s do kolejnego możliwego ataku
    rozbieg: 0,           // s do momentu trafienia bieżącego zamachu (0 = brak zamachu)
    poCiosie: 0,          // s animacji po zamachu (tylko wygląd)
    blok: false,
    ogluszenie: 0,
    ladowanie: 0,         // s po wylądowaniu, w których nie ma ataku ani skoku
    odbicie: 0,           // s bezbronności po trafieniu w blok rywala
    ruch: 0,              // -1, 0, 1 (do animacji)
    mnoznikObrazen: 1,
    mnoznikPredkosci: 1,
    dodatkowaPrzerwa: 0,  // s, przeciwnik może mieć dłuższy cooldown
    czasZamachu: WALKA.rozbiegMs / 1000, // s od wciśnięcia do trafienia (przeciwnik ma dłuższy, widoczny zamach)
    stat: { ciosy: 0, trafienia: 0, zablokowane: 0, otrzymane: 0, zablokowaneOtrzymane: 0 }
  };
}

/** Odstęp między krawędziami hitboksów (może być ujemny, gdy się nakładają). */
export function odstep(a, b) {
  return Math.abs(a.x - b.x) - WALKA.szerokosc;
}

/** Czy b jest w zasięgu ciosu a: odległość krawędzi <= zasięg i a patrzy w stronę b. */
export function wZasiegu(a, b) {
  const kierunek = Math.sign(b.x - a.x) || a.patrzy;
  return odstep(a, b) <= WALKA.zasieg && kierunek === a.patrzy;
}

/** Unik skokiem: cios z ziemi nie sięga rywala wysoko w powietrzu. */
export function unikSkokiem(a, b) {
  return b.y > WALKA.unikWysokosc && a.y <= WALKA.unikWysokosc / 2;
}

/** Obrażenia po bloku: redukcja w procentach, liczona na liczbach całkowitych, zaokrąglenie w górę. */
export function obliczObrazenia(baza, blokuje) {
  const b = Math.round(baza);
  if (!blokuje) return b;
  return Math.ceil(b * (100 - WALKA.blokRedukcjaProc) / 100);
}

/** Ustawia postać w granicach areny. */
export function ograniczDoAreny(p) {
  const min = ARENA.lewa + POL, max = ARENA.prawa - POL;
  if (p.x < min) p.x = min;
  if (p.x > max) p.x = max;
}

/** Rozsuwa postacie, żeby się nie przenikały, i trzyma obie w granicach areny. */
export function rozdziel(a, b) {
  const minDyst = WALKA.szerokosc;
  const d = b.x - a.x;
  if (Math.abs(d) < minDyst) {
    const kier = Math.sign(d) || (a.x <= (ARENA.lewa + ARENA.prawa) / 2 ? 1 : -1);
    const brak = minDyst - Math.abs(d);
    a.x -= kier * brak / 2;
    b.x += kier * brak / 2;
    ograniczDoAreny(a); ograniczDoAreny(b);
    // gdy jedna postać stoi przy ścianie, druga musi ustąpić w całości
    if (Math.abs(b.x - a.x) < minDyst) {
      const zSciany = (p) => p.x <= ARENA.lewa + POL + 0.001 || p.x >= ARENA.prawa - POL - 0.001;
      if (zSciany(a)) b.x = a.x + kier * minDyst; else a.x = b.x - kier * minDyst;
      ograniczDoAreny(a); ograniczDoAreny(b);
    }
  }
}

/** Próba rozpoczęcia ataku. Zwraca true, gdy zamach ruszył. Cios tylko z ziemi (w locie nie ma ataku). */
export function sprobujAtak(p) {
  if (p.y > 0 || p.ladowanie > 0 || p.przerwa > 0 || p.rozbieg > 0 || p.ogluszenie > 0 || p.odbicie > 0 || p.blok || p.hp <= 0) return false;
  p.przerwa = WALKA.przerwaMs / 1000 + p.dodatkowaPrzerwa;
  p.rozbieg = p.czasZamachu;
  p.stat.ciosy++;
  return true;
}

/** Rozstrzyga cios a w b (wywoływane, gdy kończy się rozbieg). Zwraca opis zdarzenia. */
export function rozstrzygnijCios(a, b, baza = WALKA.obrazenia) {
  if (a.hp <= 0 || b.hp <= 0) return { trafiony: false };
  if (!wZasiegu(a, b)) return { trafiony: false, pudlo: true };
  if (unikSkokiem(a, b)) return { trafiony: false, unik: true };
  const blokuje = b.blok && Math.sign(a.x - b.x) === b.patrzy;
  const dmg = obliczObrazenia(baza * a.mnoznikObrazen, blokuje);
  b.hp = Math.max(0, b.hp - dmg);
  a.stat.trafienia++;
  b.stat.otrzymane += dmg;
  if (blokuje) { b.stat.zablokowaneOtrzymane++; a.stat.zablokowane++; }
  const kier = Math.sign(b.x - a.x) || a.patrzy;
  b.x += kier * (blokuje ? WALKA.odrzut / 3 : WALKA.odrzut);
  ograniczDoAreny(b);
  if (!blokuje) { b.ogluszenie = WALKA.ogluszenieMs / 1000; b.rozbieg = 0; }
  else { a.odbicie = WALKA.odbicieMs / 1000; b.przerwa = 0; }   // blok odbija atakującego, blokujący może od razu kontrować
  return { trafiony: true, zablokowany: blokuje, dmg, x: b.x, y: b.y, ko: b.hp <= 0 };
}

/** Jeden krok ruchu: sterowanie {lewo, prawo, skok, blok}. */
export function krokRuchu(p, ster, dt) {
  if (p.hp <= 0) { p.blok = false; p.ruch = 0; grawitacja(p, dt); return; }
  p.przerwa = Math.max(0, p.przerwa - dt);
  p.ogluszenie = Math.max(0, p.ogluszenie - dt);
  p.odbicie = Math.max(0, p.odbicie - dt);
  p.ladowanie = Math.max(0, p.ladowanie - dt);
  p.poCiosie = Math.max(0, p.poCiosie - dt);
  p.blok = !!ster.blok && p.ogluszenie <= 0 && p.rozbieg <= 0;
  let kier = 0;
  if (p.ogluszenie <= 0 && p.odbicie <= 0) kier = (ster.prawo ? 1 : 0) - (ster.lewo ? 1 : 0);
  p.ruch = kier;
  const v = WALKA.predkosc * p.mnoznikPredkosci * (p.blok ? WALKA.blokSpowolnienie : 1);
  p.x += kier * v * dt;
  if (ster.skok && p.y <= 0 && p.ladowanie <= 0 && p.ogluszenie <= 0 && !p.blok) p.vy = WALKA.skok;
  grawitacja(p, dt);
  ograniczDoAreny(p);
}

function grawitacja(p, dt) {
  if (p.y > 0 || p.vy > 0) {
    p.vy -= WALKA.grawitacja * dt;
    p.y += p.vy * dt;
    if (p.y <= 0) { p.y = 0; p.vy = 0; p.ladowanie = WALKA.ladowanieMs / 1000; }
  }
}

/** Postacie zawsze patrzą na siebie (jak w klasycznych bijatykach). */
export function ustawPatrzenie(a, b) {
  if (Math.abs(b.x - a.x) > 1) {
    a.patrzy = Math.sign(b.x - a.x);
    b.patrzy = -a.patrzy;
  }
}
