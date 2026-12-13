# Macierz wymagań (wariant 3: Student The Fighter)

Każde wymaganie z karty projektu: gdzie jest spełnione, jakim testem sprawdzone i jakim zrzutem pokazane. Testy jednostkowe: `tests/spec/*.spec.js` (uruchamiane `npm test` i na stronie `testy.html`). Testy E2E: `tests/e2e/*.spec.js` (`npx playwright test`). Test na żywej stronie: `tests/smoke/zywa.spec.js`.

## Cel

| Wymaganie | Gdzie | Test | Dowód |
|---|---|---|---|
| Jednoosobowa bijatyka przeglądarkowa | `src/main.js`, `src/round.js` | E2E "typowa ścieżka..." | `docs/zrzuty/02-arena-pogodnie.png` |
| Motyw studencki | biret na głowie gracza `src/render/fighters.js:44`, Kampus Ninja `src/render/arena.js:82`, Sensei Sesja | przegląd wizualny | `docs/figma/2-arena-pogodnie.png` |
| Przeciwnik sterowany przez komputer | `src/ai.js:6` | "AI: poza zasięgiem zbliża się", "AI: w zasięgu atakuje" | `docs/zrzuty/05-wynik-przegrana.png` |
| Wygląd areny zależy od pogody, jedna arena z dwoma wyglądami | `src/render/arena.js:26`, `src/main.js:78` | E2E "odpowiedź API z deszczem...", "...z pogodą..." | `docs/zrzuty/02-arena-pogodnie.png`, `docs/zrzuty/03-arena-deszcz.png` |

## Zadanie 1. Projekt i grywalny prototyp

| Wymaganie | Gdzie | Test | Dowód |
|---|---|---|---|
| Fikcyjny bohater, przeciwnik, miejsce | `docs/PROJEKT_RUNDY.md` | nie dotyczy | `docs/PROJEKT_RUNDY.md` |
| Zasady wygranej, sterowanie, przebieg od startu do wyniku | `docs/PROJEKT_RUNDY.md`, `src/round.js:112` | "runda: aktywny gracz wygrywa...", "runda: koniec czasu...", "runda: remis..." | `docs/PROJEKT_RUNDY.md` |
| Trzy stany gry: start, runda, wynik | `src/state.js:5` | "stany: start -> runda -> wynik -> runda" i 3 kolejne testy stanów | diagram w `docs/PROJEKT_RUNDY.md` |
| Figma: ekran startowy z przyciskiem i instrukcją | `src/render/screens.js`: `rysujStart` (przycisk `WALKA` z tablicy `MENU`, ramka "Sterowanie") | E2E "typowa ścieżka" (Enter na ekranie startowym) | ramka Figmy "1 Ekran startowy" (zrzut gry), `docs/figma/1-start.png` |
| Figma: arena z postaciami, dwoma wskaźnikami zdrowia, etykietą pogody | `src/render/hud.js:32`, `hud.js:60` | "kontrast: paski zdrowia..." | ramki Figmy "2 Arena - pogodnie", "3 Arena - deszcz" (zrzuty gry) |
| Figma: wynik z komunikatem i przyciskiem ponownej gry | `src/render/screens.js`: `rysujWynik` (tytuł Wygrana/Przegrana, przycisk "ZAGRAJ PONOWNIE (Enter)") | E2E "typowa ścieżka" (Enter na wyniku) | ramki Figmy "4 Wynik - wygrana", "5 Wynik - przegrana" (zrzuty gry) |
| Figma: dwa warianty areny | `src/render/arena.js` (palety `pogodnie`, `deszcz`) | E2E "arena deszczowa jest wyraźnie ciemniejsza" | `docs/figma/2-arena-pogodnie.png`, `docs/figma/3-arena-deszcz.png` |
| Prototyp JS z promptu startowego (AI Studio albo Replit) | `prototyp/index.html`, tag `v0.1-prototyp`; powtórka w Google AI Studio Build | test w podglądzie opisany w `docs/PROTOTYP.md` (oba prototypy) | `docs/zrzuty/proces/*.png`, `docs/zrzuty/ai-studio/*.jpg`, decyzja D1 w `docs/DECYZJE.md` |
| Klawisze działają, postać w granicach areny | `src/input.js:28`, `src/combat.js:53` (`ograniczDoAreny`), `combat.js:60` (`rozdziel`) | "granice areny: 10 000 losowych sekwencji...", E2E "granice areny..." | `docs/PROTOTYP.md` |

## Zadanie 2. Walka, pogoda i publikacja

| Wymaganie | Gdzie | Test | Dowód |
|---|---|---|---|
| Każda postać ma zdrowie | `src/combat.js` (`nowyZawodnik`), HUD `src/render/hud.js:60` | "konfiguracja: walka zgodna ze specyfikacją" | `docs/zrzuty/02-arena-pogodnie.png` |
| Atak trafia w określonym zasięgu | `src/combat.js:35` | "trafienie w zasięgu...", "brak trafienia poza zasięgiem (o 1 piksel...)" | test co do piksela |
| Obrona zmniejsza obrażenia | `src/combat.js` (`obliczObrazenia`, odbicie w `rozstrzygnijCios`) | "blok zmniejsza obrażenia o 70%...", "blok odbija atakującego...", E2E "blok Shift..." | `docs/figma/3-arena-deszcz.png` (tarcza bloku) |
| Krótka przerwa między atakami | `src/combat.js:79` | "przerwa: drugi atak przed 450 ms nie startuje..." | |
| Przeciwnik zbliża się i atakuje w zasięgu | `src/ai.js:6` | "AI: poza zasięgiem...", "AI: w zasięgu atakuje...", E2E "przegrana..." | `docs/zrzuty/05-wynik-przegrana.png` |
| Zdrowie 0: walka staje, wynik | `src/round.js:112` | "HP nie spada poniżej 0...", "runda: po zdrowiu 0 walka staje..." | `docs/zrzuty/04-wynik-wygrana.png` |
| Ponowny start resetuje pozycje, zdrowie, przerwy | `src/round.js:17` | "reset po Zagraj ponownie..." (porównanie całego stanu), E2E "typowa ścieżka" (druga runda) | |
| Jedno miasto, API bez prywatnego klucza | `src/weather.js` (`adresApi`), `src/config.js` (`POGODA`) | "pobieranie: adres API bez klucza..." | etykieta "Warszawa: ..." |
| Odczyt warunku (kod opadów) i przypisanie do wyglądu | `src/weather.js:44`, `weather.js:30` | "pogoda: każdy kod WMO 0-99...", "prawdziwa zapisana odpowiedź..." | |
| Pokazanie miasta i warunku | `src/weather.js:93`, `src/render/hud.js:32` | E2E "odpowiedź API z deszczem (kod 63)..." | `docs/zrzuty/03-arena-deszcz.png` |
| Błąd żądania: komunikat i grywalna arena domyślna | `src/weather.js:69`, `src/config.js:50` | "pobieranie: błąd sieci...", "HTTP 500", "brak odpowiedzi...", E2E "zablokowane żądanie pogody..." | `docs/zrzuty/07-blad-pogody.png` |
| Nieczytelna odpowiedź: komunikat i arena domyślna | `src/weather.js:44` | "nieczytelne odpowiedzi...", "HTML zamiast JSON", E2E "nieczytelna odpowiedź API..." | |
| Wdrożenie (GitHub Pages) | `.github/workflows/ci.yml` (job `wdrozenie`) | test na żywej stronie `tests/smoke/zywa.spec.js` | link w README |
| Runda samą klawiaturą i kolejna runda | `src/input.js`, `src/main.js` | E2E "typowa ścieżka...", smoke "runda samą klawiaturą do końca i druga runda" | |
| Oba wyglądy areny na prawdziwych lub kontrolowanych odpowiedziach | `mocks/*.json`, `src/weather.js:64` | E2E "odpowiedź API z deszczem", "...z pogodą", "parametr ?pogoda=deszcz..." | `docs/zrzuty/02-arena-pogodnie.png`, `docs/zrzuty/03-arena-deszcz.png` |
| Zablokowane żądanie: runda nadal do ukończenia | `src/main.js:71` (pogoda w tle) | E2E "zablokowane żądanie pogody: komunikat, arena domyślna, rundę da się ukończyć klawiaturą" | `docs/zrzuty/07-blad-pogody.png` |

## Do oddania i wspólne wymagania odbioru

| Wymaganie | Gdzie | Dowód |
|---|---|---|
| Link do gry | README, `docs/LINKI.md` | GitHub Pages |
| Spakowane repozytorium ZIP | `student-the-fighter.zip` (paczka do oddania, poza repozytorium) | z katalogiem `.git` (historia i tagi) |
| Projekt Figmy z dostępem do podglądu | `docs/LINKI.md` | link "każdy z linkiem może wyświetlać" |
| README: sterowanie | README, sekcja "Sterowanie" | |
| README: źródło pogody | README, sekcja "Źródło pogody" | |
| README: źródła grafik i dźwięków | README, sekcja "Źródła grafik i dźwięków" | |
| README: uruchomienie, źródła danych, scenariusz demonstracji | README, sekcje "Uruchomienie lokalne", "Źródło pogody", "Scenariusz demonstracji" | |
| Pokazanie typowej ścieżki i przypadku błędu | `docs/OBRONA.md` punkt 1 | GIF-y w `docs/demo` |
| Wyjaśnienie kluczowego fragmentu kodu i sposobu sprawdzenia | `docs/OBRONA.md` punkty 2 i 3 | `testy.html` |
| Prywatne klucze poza repozytorium i kodem strony | brak kluczy w repo | test "pobieranie: adres API bez klucza...", API Open-Meteo nie wymaga klucza |
