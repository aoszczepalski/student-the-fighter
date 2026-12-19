# Ściąga na obronę projektu: Student The Fighter

Jedna strona. Przeczytaj przed zajęciami, na pokazie trzymaj otwartą.

## 1. Pokaz w 90 sekund

1. **Start (10 s).** Otwórz link do gry. Powiedz: "Bijatyka w przeglądarce, Student Ninja kontra Sensei Sesja. Pod tytułem widać pogodę w Warszawie z API Open-Meteo."
2. **Typowa ścieżka (35 s).** Enter. Strzałkami podejdź, spacja to cios, Shift to blok. Pokaż paski zdrowia i etykietę pogody nad areną, np. "Warszawa: pochmurno (kod 3)". Doprowadź do końca rundy (na poziomie bardzo łatwym, adres z `?poziom=pokaz`, zwykle ok. 6 s).
3. **Wynik i druga runda (10 s).** Ekran wyniku ze statystykami, Enter: druga runda od zera (pełne zdrowie, pozycje startowe, zegar 99).
4. **Dwa wyglądy areny (10 s).** Dopisz do adresu `?pogoda=deszcz` (deszcz, kałuże, zapalone okna), potem `?pogoda=pogodnie`.
5. **Przypadek błędu (20 s).** F12, zakładka Network, odśwież, prawy klik na żądaniu `api.open-meteo.com`, "Block request URL", odśwież stronę. Na ekranie: "Nie udało się pobrać pogody. Gramy na arenie domyślnej." Enter i zagraj: runda działa normalnie.
6. **Sprawdzenie (5 s).** Link "Autotest gry" pod grą: wszystkie testy zdane.

## 2. Kluczowy fragment kodu: `src/weather.js`, funkcja `parsujPogode` (linie 44-54)

```js
export function parsujPogode(dane) {
  if (dane === null || typeof dane !== 'object' || Array.isArray(dane)) return { ok: false, powod: 'nieczytelna' };
  const c = dane.current;
  if (c === null || typeof c !== 'object') return { ok: false, powod: 'nieczytelna' };
  const kod = c.weather_code;
  const opad = c.precipitation;
  if (!znanyKod(kod)) return { ok: false, powod: 'nieczytelna' };
  if (typeof opad !== 'number' || !Number.isFinite(opad) || opad < 0) return { ok: false, powod: 'nieczytelna' };
  const m = mapujKod(kod, opad);
  return { ok: true, kod, opad, czas: typeof c.time === 'string' ? c.time : null, ...m };
}
```

Co robi, zdanie po zdaniu:
- Funkcja dostaje odpowiedź z API już zamienioną z tekstu na obiekt.
- Pierwszy warunek odrzuca wszystko, co nie jest obiektem (np. `null`, tekst, tablicę).
- Potem bierze część `current`, czyli bieżącą pogodę. Jeśli jej nie ma, odpowiedź jest nieczytelna.
- Wyciąga dwa pola: `weather_code` (kod pogody WMO, np. 61 to słaby deszcz) i `precipitation` (opad w mm).
- Kod musi być liczbą całkowitą z tabeli WMO, którą obsługuje Open-Meteo. Kod spoza tabeli albo tekst zamiast liczby to odpowiedź nieczytelna.
- Opad musi być liczbą nieujemną.
- Dopiero gdy wszystko się zgadza, `mapujKod` zamienia kod na wygląd areny: kody deszczu, burzy i śniegu (oraz każdy opad większy od zera) to "deszcz", reszta to "pogodnie".
- Funkcja nigdy nie rzuca wyjątku. Zwraca `ok: false`, a gra wtedy pokazuje komunikat i arenę domyślną.

Warstwa nad nią, `pobierzPogode` (ten sam plik), łapie błędy sieci, kody HTTP inne niż 2xx, brak odpowiedzi przez 5 s (AbortController) i tekst, który nie jest JSON-em. Dzięki temu pogoda nigdy nie zatrzymuje gry.

## 3. Jak sprawdziłem, że to działa

- **Testy jednostkowe** (`npm test`, 67 testów, plik `tests/spec/pogoda.spec.js`):
  - "pogoda: każdy kod WMO 0-99 mapuje się poprawnie albo jest odrzucany" (pętla po 100 kodach),
  - "pogoda: prawdziwa zapisana odpowiedź Open-Meteo parsuje się" (prawdziwa odpowiedź z 13.12.2026 w `tests/fixtures`),
  - "pogoda: nieczytelne odpowiedzi (brak pola, null, string, pusty obiekt, tablica) są odrzucane" (14 złych przypadków),
  - "pobieranie: błąd sieci", "HTTP 500", "HTML zamiast JSON", "brak odpowiedzi kończy się po limicie czasu".
- **Testy w przeglądarce** (`npx playwright test`, 21 testów): oba wyglądy areny na kontrolowanych odpowiedziach, zablokowane żądanie i ukończenie rundy samą klawiaturą, odpowiedź nieczytelna, brak odpowiedzi przez 6 s.
- **Na żywo:** strona `testy.html` uruchamia te same testy w przeglądarce. Po każdej zmianie GitHub Actions puszcza wszystkie testy, publikuje stronę tylko przy zielonych testach i sprawdza żywą stronę z prawdziwym API.

## 4. Pytania, które mogą paść

1. **Dlaczego Open-Meteo?** Nie wymaga klucza, pozwala na zapytania z przeglądarki (CORS) i ma darmową licencję CC BY 4.0. Projekt zabrania prywatnych kluczy w kodzie strony, więc API z kluczem odpada.
2. **Co się dzieje, gdy API nie odpowiada?** Po 5 s `AbortController` przerywa żądanie, gra pokazuje komunikat i gra dalej na arenie pogodnej. Gra nie czeka na pogodę: od pierwszej sekundy można grać.
3. **Jak działa blok?** Przytrzymany Shift. Obrażenia spadają o 70% i są zaokrąglane w górę: zamiast 10 jest 3. Ruch w bloku jest dwa razy wolniejszy. Kto trafi w blok, jest odbity i przez 0,38 s bezbronny, więc blokujący może od razu oddać. Skok działa jak unik, ale w powietrzu nie ma ciosu, a po wylądowaniu przez 0,28 s nie można uderzyć. Kto stoi w bloku bez przerwy, nie wygra: przeciwnik czeka na otwarcie, a po 99 s jest remis.
4. **Jak resetuje się runda?** "Zagraj ponownie" tworzy rundę od nowa: pozycje startowe, 100 HP, przerwy między atakami na zero, zegar 99 s, puste bufory klawiatury i efekty. Test porównuje stan po resecie ze stanem startowym znak po znaku.
5. **Jak działa przeciwnik?** Co ok. 0,2-0,5 s (zależnie od poziomu) podejmuje decyzję: poza zasięgiem podchodzi, w zasięgu atakuje, po swoim ciosie odskakuje. Każdy zamach gracza ocenia osobno i z określoną szansą blokuje, a chybiony albo odbity cios gracza karze szybką kontrą. Jego zwykły cios ma widoczny zamach, na który można zareagować. Losowość ma ziarno, więc test może powtórzyć dokładnie tę samą walkę. Balans sprawdziłem symulacją 200 rund na poziom.
6. **Jak sprawdzasz, że postać nie wychodzi poza arenę?** Test puszcza 10 000 losowych sekwencji klawiszy i po każdym kroku sprawdza pozycję. Do tego test w przeglądarce trzyma strzałkę 5 s w każdą stronę.
7. **Skąd zasięg ciosu?** Odstęp między krawędziami postaci musi być nie większy niż 110 px i atakujący musi patrzeć na rywala. Test sprawdza granicę co do piksela: 110 trafia, 111 nie.
8. **Gdzie użyłeś AI?** Regulamin na to pozwala. Prototyp powstał z promptu startowego (v0.1 z asystentem AI, potem ten sam prompt sprawdzony w Google AI Studio), a kod, testy i dokumentację przygotowałem z asystentem AI. Grafiki to moje postacie matninja, a zadania pochodzą z mojej gry edukacyjnej.
