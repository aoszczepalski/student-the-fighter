# Egzamin 1: odbiór projektu "Student The Fighter" (wariant 3)

Data: 13.12.2026. Oceniający: prowadzący Computer Science (ALK) i tester gier, bez wiedzy o tym, jak projekt powstawał.
Stan repozytorium w chwili oceny: `main` na commicie `af93ec2`, tagi `v0.1-prototyp`, `v0.2-walka`, `v1.0-pogoda-api`, `v1.1-premium`.
Zasada: nie poprawiam kodu, tylko oceniam i zbieram dowody. Dokumentacji nie wierzę na słowo, wszystko, co się dało, sprawdziłem sam.

## 0. Jak sprawdzałem

- `npm test`: **57/57 zdane** (node:test, 434 ms).
- `PW_CHROME=/usr/bin/google-chrome npx playwright test`: **20/20 zdane** (2,7 min).
- Własne skrypty Playwright (Chrome, serwer `node tests/serwer.mjs 8090`), poza repozytorium. Gra sterowana wyłącznie `page.keyboard` i `page.mouse`; `window.__gra` tylko do odczytu stanu. Pierwszą rundę i drugą rundę rozegrałem **w czasie rzeczywistym** (bez `?krok=manual`), resztę w trybie ręcznego kroku.
- Własna symulacja w Node na prawdziwych modułach `src/round.js`, `src/combat.js`, `src/lesson.js` (200 rund na każdy poziom i strategię), żeby ocenić balans walki i tryb lekcji liczbami, a nie wrażeniem.
- Prawdziwe API Open-Meteo jest z tego środowiska zablokowane siecią, więc pogodę sprawdzałem przez `page.route` (odpowiedzi w formacie Open-Meteo, `abort`, HTTP 500, zły JSON, HTML) i parametry `?pogoda=`. To nie jest błąd projektu.
- Zrzuty ekranu: `docs/egzaminy/zrzuty-egzamin-1/` (lista na końcu). Wszystkie obejrzałem.

## 1. Wymagania: PASS / FAIL / NIE DA SIĘ JESZCZE SPRAWDZIĆ

Skrót NDJS = NIE DA SIĘ JESZCZE SPRAWDZIĆ.

### Proces "Zanim zaczniesz" (strona 1)

| # | Wymaganie | Werdykt | Dowód |
|-|-|-|-|
| Z1 | Otwórz Google AI Studio (Build) albo Replit (Agent), wybierz jedno środowisko | **FAIL** | `docs/PROTOTYP.md` i `docs/DECYZJE.md` D1: prototyp wygenerował Claude, nie AI Studio ani Replit. Odstępstwo uczciwie opisane, ale wymaganie procesu nie jest spełnione. |
| Z2 | Wklej prompt startowy, poproś o działający podgląd | **FAIL** (to samo źródło co Z1) | Prompt użyty dosłownie, ale w innym narzędziu niż wskazane. |
| Z3 | Wykonaj test w podglądzie; przy błędzie podaj kroki, oczekiwany wynik i to, co widać; po poprawce powtórz test | PASS | `docs/PROTOTYP.md`: tabela testu i opis błędu (kroki odtworzenia, oczekiwane, faktycznie: 1 cios na 30 wciśnięć), poprawka (bufor wejścia), test powtórzony. |
| Z4 | Zachowaj działającą wersję w Git, dopiero potem integracja; po integracji powtórz test | PASS | Tagi w kolejności `v0.1-prototyp` (7a3773b) -> `v0.2-walka` -> `v1.0-pogoda-api` (f5e8411); `docs/STAN.md` wiersz 5: testy powtórzone po integracji. Uwaga: cała historia to 7 dużych commitów w ok. 35 minut, co na obronie może budzić pytania. |

### Cel

| # | Zdanie | Werdykt | Dowód |
|-|-|-|-|
| C1 | Zbuduj jednoosobową bijatykę przeglądarkową z motywem studenckim | PASS | Gra w `index.html` + `src/`. Motyw: biret na graczu (`src/render/fighters.js:44`), "Kampus Ninja", przeciwnik "Sensei Sesja", wynik "Student Ninja zdaje sesję". Zrzuty `08-runda-pogodnie.png`, `03-wynik-runda1.png`. Motyw studencki jest raczej naklejką na grę o ninja niż sednem, ale wymaganie spełnione. |
| C2 | Gracz walczy z przeciwnikiem sterowanym przez komputer na arenie, której wygląd zależy od pogody | PASS | `src/ai.js:21` (`decyduj`); mój test: gracz stoi, przeciwnik podchodzi x = 947, 867, 786, 705, 624, 603 i zadaje po 10 obrażeń. Wygląd z API: sekcja 2.2 niżej. |
| C3 | Wystarczy jedna arena z dwoma wyglądami | PASS | `src/render/arena.js:8-21` (palety `pogodnie`, `deszcz`), zrzuty `08-runda-pogodnie.png`, `09-runda-deszcz.png`. |
| C4 | Inspiracja mechaniką gry Kłeczek The Fighter | nie dotyczy | Zdanie informacyjne, nie wymaganie. |

### Zadanie 1. Projekt i grywalny prototyp

| # | Zdanie | Werdykt | Dowód |
|-|-|-|-|
| 1.1a | Zaplanuj rundę | PASS | `docs/PROJEKT_RUNDY.md` |
| 1.1b | Wymyśl fikcyjnego bohatera, przeciwnika i miejsce | PASS | `docs/PROJEKT_RUNDY.md:3-6` (Student Ninja, Sensei Sesja, dziedziniec Kampusu Ninja) |
| 1.1c | Ustal zasady wygranej, sterowanie i przebieg od startu do wyniku | PASS | `docs/PROJEKT_RUNDY.md` sekcje "Zasady wygranej", "Sterowanie", "Przebieg" |
| 1.1d | Rozpisz trzy stany gry: start, aktywna runda, wynik | PASS | Diagram `docs/PROJEKT_RUNDY.md:34-48`, tabela przejść `src/state.js` (START, RUNDA, WYNIK + PAUZA, PYTANIE) |
| 1.2a | Zaprojektuj ekrany w Figmie | **NDJS** | Projektu Figmy nie ma (`docs/STAN.md`: "brak logowania do Figmy"). Ryzyko: `docs/figma/*.png` to zrzuty gotowej gry generowane skryptem `tests/narzedzia-ekrany-figma.mjs`, a nie projekt zrobiony przed kodem. Prowadzący może to uznać za odwrócenie procesu. |
| 1.2b | Start: przycisk startu i instrukcja sterowania | Figma NDJS, gra PASS | Zrzut `01-start-blokada-pogody.png`: przycisk WALKA, ramka "Sterowanie" z 8 klawiszami (`src/render/screens.js:62-82`) |
| 1.2c | Arena: postacie, dwa wskaźniki zdrowia, etykieta pogody | Figma NDJS, gra PASS | `08-runda-pogodnie.png`, `src/render/hud.js:32-58` |
| 1.2d | Wynik: komunikat o wygranej lub przegranej i przycisk ponownej gry | Figma NDJS, gra PASS | `03-wynik-runda1.png` (Wygrana!), `20-lekcja-wynik.png` (Przegrana), przycisk "ZAGRAJ PONOWNIE (Enter)" (`screens.js:162`) |
| 1.2e | Pokaż dwa warianty areny (pogodny i deszczowy) | Figma NDJS, gra PASS | `08-runda-pogodnie.png`, `09-runda-deszcz.png` |
| 1.3a | Uruchom prototyp w JavaScripcie | PASS | `prototyp/index.html`, tag `v0.1-prototyp`, zrzut `21-prototyp-start.png` (proste figury, przełącznik "pogodnie / deszcz") |
| 1.3b | W Google AI Studio albo Replit wklej prompt | **FAIL** | Jak Z1. |
| 1.3c | Dołącz zrzut projektu z Figmy lub opisz rozmieszczenie elementów | **FAIL** | `docs/PROTOTYP.md`: prompt "użyty dosłownie", bez zrzutu z Figmy i bez opisu rozmieszczenia. |
| 1.3d | Sprawdź w podglądzie, czy klawisze działają i postać pozostaje w granicach areny | PASS | Prototyp: `docs/PROTOTYP.md`. Gra (mój test w czasie rzeczywistym): 2 s strzałki w lewo ze skokami, gracz x = 145 = `ARENA.lewa` 60 + 85 (pół hitboksu), minimum dla obu postaci 145; spychanie przeciwnika w prawo: maksimum x przeciwnika 1135 = `ARENA.prawa` 1220 - 85. Zrzut `05-granica-lewa.png`. |
| P | Prompt startowy: start, arena, dwóch zawodników z paskami zdrowia, ekran wyniku, strzałki/spacja/Shift, proste figury, ręczny przełącznik pogody | PASS | Prototyp spełnia; gra zachowuje ręczny przełącznik w menu ("Pogoda areny", `src/render/screens.js:7-11`). |

### Zadanie 2. Walka, pogoda i publikacja

| # | Zdanie | Werdykt | Dowód |
|-|-|-|-|
| 2.1a | Każda postać ma zdrowie | PASS | `src/combat.js:9` (`hp: WALKA.hp` = 100), paski w HUD |
| 2.1b | Atak trafia w określonym zasięgu | PASS | `src/combat.js:32`. Mój test w Node: odstęp 110 px trafia, 110,01 px nie. Zastrzeżenie: brak sprawdzenia wysokości, cios trafia gracza w powietrzu (y = 180), więc skok nie jest unikiem (usterka U5). |
| 2.1c | Obrona zmniejsza obrażenia | PASS | Mój test w przeglądarce (Shift trzymany klawiaturą): bez bloku 10, 10, 10; z blokiem 3, 3, 3. Zrzut `06-blok.png` (tarcza i "BLOK -3"). |
| 2.1d | Między atakami obowiązuje krótka przerwa | PASS | 120 wciśnięć spacji w 2 s gry daje 4 ciosy (teoretyczne maksimum przy 450 ms: 5). W Node: ciągły spam przez 3 s = 7 ataków. |
| 2.1e | Przeciwnik zbliża się do gracza i atakuje w zasięgu | PASS | Jak C2; AI zbliża się do `zasieg - 6` (`src/ai.js:25`) i atakuje. |
| 2.1f | Po spadku zdrowia do zera zatrzymaj walkę i pokaż wynik | PASS | Runda 1: HP przeciwnika 0, stan WYNIK, `03-wynik-runda1.png`; `src/round.js:109-110`. |
| 2.1g | Przy ponownym starcie zresetuj pozycje, zdrowie i przerwy | PASS | Po Enter na wyniku: runda nr 2, faza intro, czas 99, gracz x 330, przeciwnik x 950, HP 100/100, przerwa 0/0, rozbieg 0/0, statystyki wyzerowane. Druga runda rozegrana do końca klawiaturą (wygrana 80:0). Reset też kliknięciem myszy w przycisk. |
| 2.2a | Jedno miasto i API dostępne z przeglądarki bez prywatnego klucza | PASS (z zastrzeżeniem) | Warszawa, Open-Meteo; zaobserwowane żądanie `https://api.open-meteo.com/v1/forecast?latitude=52.23&longitude=21.01&current=weather_code,precipitation,is_day&timezone=Europe%2FWarsaw` bez klucza. Prawdziwej odpowiedzi i CORS nie dało się sprawdzić z tego środowiska (blokada sieci). |
| 2.2b | Odczytaj warunek (np. kod opadów) i przypisz do jednego z dwóch wyglądów | PASS | `page.route` z odpowiedzią w formacie Open-Meteo: kod 0 -> pogodnie; 61 -> deszcz; 3 z opadem 0,3 mm -> deszcz; 73 (śnieg) -> deszcz; 95 -> deszcz. `src/weather.js:30-41`. |
| 2.2c | Pokaż miasto i aktualny warunek | PASS | Etykiety "Warszawa: bezchmurnie (kod 0)", "Warszawa: słaby deszcz (kod 61)", "Warszawa: pochmurno, opady (kod 3)", "Warszawa: śnieg (kod 73)", "Warszawa: burza (kod 95)"; zrzut `09-runda-deszcz.png`. |
| 2.2d | Gdy żądanie się nie powiedzie lub odpowiedź będzie nieczytelna: komunikat i grywalna arena domyślna | PASS | Sprawdzone: `abort` (powód "siec"), HTTP 500 ("http"), zły JSON, HTML zamiast JSON, kod jako tekst "63", `[]`, `?pogoda=smieci`, `?pogoda=blad` (404), nieznany parametr: zawsze komunikat "Nie udało się pobrać pogody. Gramy na arenie domyślnej.", wygląd pogodnie, runda trwa. Zrzuty `02-runda-blad-pogody.png`, `10-runda-zablokowana-pogoda.png`. Limit 5 s pokrywa test E2E "brak odpowiedzi API przez 6 s". |
| 2.3a | Wdróż grę, np. na GitHub Pages | **NDJS** | Workflow gotowy (`.github/workflows/ci.yml`, wdrożenie tylko przy zielonych testach + smoke na żywej stronie), strona nieopublikowana. |
| 2.3b | Rozegraj rundę samą klawiaturą i uruchom kolejną | PASS (lokalnie), na wdrożonej stronie NDJS | Mój test w czasie rzeczywistym: menu strzałkami (poziom łatwy), Enter, walka strzałkami i spacją: wygrana w 5 s czasu gry (6,7 s zegarowych), Enter, druga runda do końca. |
| 2.3c | Pokaż oba wyglądy areny na prawdziwych lub kontrolowanych odpowiedziach API | PASS | Kontrolowane odpowiedzi (`page.route` i `mocks/*.json`), zrzuty `08-runda-pogodnie.png`, `09-runda-deszcz.png`. |
| 2.3d | Zablokuj żądanie pogodowe i sprawdź, czy nadal można ukończyć rundę | PASS | `page.route('**/api.open-meteo.com/**', r => r.abort('blockedbyclient'))`: komunikat na starcie i na arenie, runda 1 i 2 ukończone klawiaturą w czasie rzeczywistym. Zrzuty `01-start-blokada-pogody.png`, `02-runda-blad-pogody.png`, `03-wynik-runda1.png`. |

### Do oddania

| # | Zdanie | Werdykt | Dowód |
|-|-|-|-|
| D1 | Link do gry | **NDJS** | README:7 wskazuje adres GitHub Pages, strona jeszcze nie istnieje. |
| D2 | Spakowane repozytorium w ZIP | **NDJS** | Brak. Uwaga na rozmiar: `.git` 27 MB + `docs` 19 MB (same GIF-y 7,6 MB). |
| D3 | Projekt Figmy z dostępem do podglądu | **NDJS** | Brak; README:9 odsyła do `docs/LINKI.md`, którego nie ma (usterka U9). |
| D4 | README: sterowanie | PASS | README sekcja "Sterowanie", zgodna z grą (sprawdzone wszystkie klawisze). Drobna luka: brak klawisza Q (menu z pauzy, `src/main.js:199`). |
| D5 | README: źródło pogody | PASS | README sekcja "Źródło pogody": API, miasto, adres żądania, pola, mapowanie, licencja CC BY 4.0, obsługa błędów. Zgodne z `src/weather.js`. |
| D6 | README: źródła wykorzystanych grafik i dźwięków | **FAIL** (częściowo) | Dźwięki walki: syntezowane, opisane, PASS. Ale `assets/audio/*.mp3` (tryb przygody, dostępny z menu i oddawany w ZIP) mają według README "brak opisu źródła". Obrazki zadań opisane ogólnikowo: "z arkuszy egzaminu ósmoklasisty i zbiorów zadań" bez wskazania, których zbiorów. Wymaganie mówi wprost o źródłach wykorzystanych grafik i dźwięków. |

### Wspólne wymagania odbioru

| # | Zdanie | Werdykt | Dowód |
|-|-|-|-|
| W1 | Udostępnij działającą aplikację | **NDJS** | Jak D1. |
| W2 | Prześlij spakowane repozytorium w ZIP prowadzącemu | **NDJS** | Jak D2. |
| W3 | W README opisz uruchomienie, źródła danych i scenariusz demonstracji | PASS | README "Uruchomienie lokalne" (`npm start`, port 8080 zgodny z `package.json`), "Źródło pogody", "Scenariusz demonstracji (ok. 90 s)". Uwaga: po dwukliku `index.html` (file://) gra jest pustą stroną bez żadnego komunikatu (zrzut `22-otwarcie-z-dysku-file.png`); README to opisuje, gra nie. |
| W4 | Pokaż typową ścieżkę i przypadek błędu przewidziany w wariancie | PASS (przygotowanie); sam pokaz na obronie NDJS | Obie ścieżki sprawdziłem sam (sekcje 2.3b, 2.3d); scenariusz w README, zapasowe GIF-y w `docs/demo/`. |
| W5 | Wyjaśnij jeden kluczowy fragment kodu i sposób sprawdzenia jego poprawności | PASS (przygotowanie) | `docs/OBRONA.md:14`: `parsujPogode` (`src/weather.js:44-54`) i testy jednostkowe/E2E. Numery linii zgodne z kodem. |
| W6 | Możesz korzystać z AI | PASS | Użycie AI ujawnione w README "Użycie AI". |
| W7 | Prywatne klucze i hasła poza repozytorium i kodem w przeglądarce | PASS | API nie wymaga klucza; przeszukanie `*.js, *.html, *.yml, *.json` pod kątem key/secret/token/password: brak; test `tests/spec/pogoda.spec.js:89` pilnuje, że adres nie ma klucza. |

**Podsumowanie wymagań:** 33 PASS; 4 wymagania ekranowe (1.2b-1.2e) PASS w grze i NDJS w Figmie; 5 FAIL (Z1, Z2, 1.3b i 1.3c to proces prototypu, D6 to źródła dźwięków i grafik); 7 NDJS (1.2a, 2.3a, D1, D2, D3, W1, W2).

## 2. Oceny 1-10

| Obszar | Ocena | Uzasadnienie |
|-|-|-|
| Grafika | **6** | Plusy: arena porządnie narysowana kodem, dwa wyglądy różnią się jasnością, a nie tylko barwą (deszcz, kałuże z odbiciem, światła w oknach, latarnie); czytelny HUD, efekty trafień, wstrząs. Minusy, widoczne gołym okiem: bohater **zmienia tożsamość przy każdej pozie** (opaska z literą lambda w postawie, ni w bloku, gamma w biegu, kappa w skoku, theta po trafieniu, ksi przy radości, delta na pauzie; pas zielony, pomarańczowy, żółty, limonkowy, różowy); styl płaskiego rysunku gracza gryzie się z trójwymiarowym, błyszczącym złotym bossem; pod niektórymi sprite'ami jest wypalony w obrazku cień, który dubluje cień z kodu i wisi w powietrzu przy skoku (`05-granica-lewa.png`); "skok" to w rzeczywistości poza radości z palcami w V; znokautowany przeciwnik przy prawej ścianie wypada poza kadr (`03-wynik-runda1.png`). |
| Wyczucie walki | **4** | Technicznie poprawne (stały krok 1/120 s, bufor wejścia, hit-stop, odrzut, łuk zamachu), ale walka jest płytka. Pomiary (200 rund na wariant, `src/round.js` bez zmian): runda trwa średnio 5-7 s, więc zegar 99 s nic nie znaczy. Strategia "idź do przodu i wal spacją" wygrywa 200/200 na łatwym i średnim oraz 145/200 na trudnym, czyli **lepiej niż rozważna gra** (98/200 na trudnym). Ciągły blok przegrywa zawsze. AI blokuje rzadko (1,7-8,7% ciosów na łatwym i średnim), bo reaguje tylko, gdy w chwili decyzji trwa 90 ms zamach gracza. Skok nie daje uniku (brak sprawdzenia wysokości). Jeden rodzaj ciosu, zero kombinacji, zero kontry po bloku. W czasie rzeczywistym na łatwym wygrałem 100:0 w 5 s. |
| Czytelność UI | **7** | Ekran startowy z instrukcją, duży wynik ze statystykami, wyraźna etykieta pogody i komunikat błędu, przyciski działają też myszą. Minusy: w trybie projektora komunikat błędu pogody wychodzi poza ramkę, a ikona "!" zasłania słowo "Warszawa" (`14-projektor-blad-pogody.png`); opis trybu lekcji ucięty i zasłonięty obrazkiem ninja (`11-lekcja-wybor.png`); na ekranie wyniku przez półprzezroczyste tło prześwitują napisy HUD lekcji i zamrożone "SESJA WZMOCNIONA 5 s" (`20-lekcja-wynik.png`); pasek zdrowia przeciwnika (ciemny fiolet na granatowym tle) ma kontrast ok. 1,5:1 między pełną i pustą częścią (`16-hud-hp-w-trakcie.png`); brak jakiegokolwiek wskaźnika wyciszenia po M. |
| Dźwięk | **5** | Oceniam z kodu (w tym środowisku nie ma odsłuchu). Czysto licencyjnie: wszystko syntezowane Web Audio (`src/audio.js`), osobne dźwięki zamachu, trafienia, bloku, gongu, fanfary, porażki, zwoju. Ale to proste piknięcia oscylatora, brak muzyki w trybie walki, brak informacji na ekranie, czy dźwięk jest włączony, a pliki mp3 przygody nie mają źródła. |
| Stabilność | **8** | 57/57 i 20/20 testów zdanych; w moich przebiegach zero błędów JavaScript i zero ostrzeżeń (jedyne wpisy w konsoli to błędy sieci generowane przez samą przeglądarkę przy celowo zablokowanym żądaniu i przy odpowiedzi HTTP 500); wszystkie przypadki błędów pogody obsłużone; reset kompletny; granice areny trzymają. Odejmuję za: testy E2E nadpisują śledzone przez Git zrzuty w `docs/zrzuty` (każde `npx playwright test` brudzi repozytorium), pusta strona bez komunikatu przy otwarciu z dysku, wczytywanie 6 nieużywanych obrazków. |
| Przydatność na lekcji matematyki | **4** | Bank 44 zadań z kluczami z oryginału, czytelny panel, przy złej odpowiedzi poprawna jest pokazana i obwiedziona (`18-lekcja-zla-odpowiedz.png`), lista do omówienia z kopiowaniem. Ale mechanika walczy z nauką: zwój pojawia się po 15 s albo po 5 trafieniach z rzędu, a runda kończy się nokautem po ok. 6 s. Symulacja z idealnym podnoszeniem zwoju: średnio 0,82 zadania na rundę na łatwym, 0,57 na średnim, 0,01 na trudnym; 86/200 rund na średnim i 198/200 na trudnym bez ani jednego zadania. Żeby dostać zadania, trzeba się chować za blokiem (tak robi też test `tests/e2e/lekcja.spec.js:22-24`), a wtedy przegrywa się rundę (mój przebieg: 3 zadania i przegrana 0:75). Do tego "Zagraj ponownie" tworzy nową lekcję i **kasuje listę zadań do omówienia** (`src/main.js:102-104`), więc nauczyciel ma listę tylko z jednej, krótkiej rundy. |
| Dokumentacja | **6** | Obszerna: README, macierz wymagań z działającymi numerami linii, decyzje, obrona, opis mocków, scenariusz pokazu. Minusy: martwy odnośnik `docs/LINKI.md` (README:9, macierz), w README tag `v1.2-oddanie`, którego nie ma (README:146), `docs/STAN.md` nieaktualny (publikacja i dokumentacja "do zrobienia"), brak klawisza Q w tabeli sterowania, niepełne źródła grafik i dźwięków (D6), macierz opisuje "Figma ramka Start" jako dowód, choć Figmy nie ma. |

## 3. Usterki i propozycje poprawek (od najważniejszej)

1. **U1. Prototyp nie powstał w Google AI Studio ani w Replit, a prompt nie dostał zrzutu z Figmy ani opisu rozmieszczenia** (Z1, Z2, 1.3b, 1.3c). To jedyne twarde FAIL-e procesu. Propozycja: wkleić prompt startowy w AI Studio Build albo Replit (z opisem rozmieszczenia elementów lub zrzutem z Figmy), uruchomić podgląd, zrobić test z `docs/PROTOTYP.md`, zapisać link do projektu i zrzuty jako dowód. Obecny prototyp można zostawić jako porównanie.
2. **U2. Figma: brak projektu, a `docs/figma/*.png` to zrzuty gotowej gry** (1.2a-e, D3). Propozycja: zbudować w Figmie 4-5 ramek (start, arena pogodnie, arena deszcz, wygrana, przegrana) z warstw, opisać je w README i udostępnić podgląd przez link. Uczciwie napisać, które elementy powstały przed kodem, a które po.
3. **U3. Źródła dźwięków i grafik niepełne** (D6). `assets/audio/*.mp3` bez źródła, obrazki zadań "ze zbiorów zadań" bez nazw. Propozycja: ustalić źródło mp3 albo usunąć je z oddawanej wersji (lub zastąpić syntezą jak w walce); przy `assets/zadania` podać arkusze CKE z rokiem i numerem zadania oraz nazwy zbiorów.
4. **U4. Tryb lekcji praktycznie nie działa w normalnej grze**: zwój pojawia się za rzadko względem długości rundy, a lista wyników ginie po "Zagraj ponownie". `src/config.js:42-52` (`zwojCoS: 15`, `comboDoZwoju: 5`), `src/main.js:102-104` (nowa `Lekcja` w każdej rundzie). Propozycje: w trybie lekcji wydłużyć walkę (np. więcej HP albo mniejsze obrażenia) lub dawać zwój co kilka sekund; trzymać jedną `Lekcja` przez całą sesję i resetować ją dopiero z menu; dopiero wtedy lista "do omówienia" ma sens.
5. **U5. Balans walki: bezmyślny spam wygrywa, skok i blok nic nie dają.** `src/combat.js:76-90` (`rozstrzygnijCios` nie sprawdza `y`, więc skok nie unika ciosu), `src/ai.js:30` (blok AI tylko przy trwającym 90 ms zamachu gracza), `src/config.js:13-17` (10 obrażeń, 10 ciosów do nokautu). Propozycje: sprawdzać wysokość przy trafieniu (skok jako unik), dać karę za pudło lub krótkie ogłuszenie atakującego po zablokowanym ciosie (blok jako kontra), wydłużyć rundę, sprawić, by AI karało spam.
6. **U6. Bohater wygląda jak inna postać w każdej pozie** (`assets/ludziki/*.png`, wybór pozy `src/render/fighters.js:10-19`). Litera na opasce i kolor pasa zmieniają się przy biegu, bloku, ciosie, skoku i trafieniu. Propozycja: wygenerować komplet póz jednej postaci (ta sama litera, ten sam pas) albo zamaskować różnice (np. jednolity kolor pasa i opaski rysowany kodem). Przy okazji usunąć wypalone w obrazkach cienie, które dublują cień z kodu.
7. **U7. Etykieta błędu pogody w trybie projektora wychodzi poza ramkę, ikona zasłania tekst** (`src/render/hud.js:211-217`: szerokość ramki ucięta do 760 px, a tekst rośnie ze skalą 1,25). Propozycja: zmniejszać czcionkę albo łamać tekst, gdy nie mieści się w ramce; liczyć pozycję ikony i tekstu od tej samej szerokości. Zrzut `14-projektor-blad-pogody.png`.
8. **U8. Ucięty opis na ekranie wyboru działów lekcji** (`src/render/screens.js:104-105`): zdanie "Co 15 s walki pojawia się zwój z zadaniem. Dobra odpowiedź = super cios." wchodzi pod obrazek ninja. Propozycja: zawinąć tekst w dwie linie albo przesunąć obrazek. Zrzut `11-lekcja-wybor.png`.
9. **U9. README niezgodne z repozytorium**: README:9 odsyła do nieistniejącego `docs/LINKI.md`; README:146 wymienia nieistniejący tag `v1.2-oddanie`; brak klawisza Q (menu z pauzy) w tabeli sterowania; `docs/STAN.md` nieaktualny; `docs/MACIERZ_WYMAGAN.md` jako dowody podaje ramki Figmy i plik ZIP, których nie ma. Propozycja: utworzyć `docs/LINKI.md` dopiero z prawdziwymi linkami, tag dodać przy oddaniu, uzupełnić Q, zaktualizować STAN.
10. **U10. Testy E2E nadpisują śledzone zrzuty w `docs/zrzuty/`** (`tests/e2e/walka.spec.js:8,18,42,68`, `pogoda.spec.js:19,30,53`, `lekcja.spec.js:46,55,74,85`, `przygoda.spec.js:13,27`, `autotest.spec.js:13,26`). Każde uruchomienie testów zmienia pliki w repozytorium (część obrazków nie jest deterministyczna). Propozycja: zapisywać zrzuty do `test-results/` i kopiować do `docs/` osobnym, świadomym poleceniem.
11. **U11. Ekran wyniku: zamrożone napisy rundy prześwitują spod nakładki** (`src/round.js:118-124` nie zeruje `wzmocnienieWroga`, `src/render/screens.js:135` nakładka 0,82). Widać "SESJA WZMOCNIONA 5 s" i licznik zwoju pod podtytułem wyniku. Propozycja: nie rysować HUD lekcji w stanie WYNIK albo zerować wzmocnienie przy końcu rundy.
12. **U12. Kontrast paska zdrowia przeciwnika** (`src/config.js:63` `#4B2A7B` na `src/config.js:64` `#16203A`): ok. 1,5:1 między pełną a pustą częścią paska. Test `kontrast.spec.js` porównuje paski ze sobą, nie z tłem. Propozycja: jaśniejsze tło pustej części albo jasny kontur wypełnienia.
13. **U13. Brak wskaźnika wyciszenia** (`src/render/hud.js:220` zawsze "M dźwięk"). Propozycja: ikona głośnika przekreślona po M, także na ekranie startowym.
14. **U14. Enter zaraz po nokaucie pomija ekran wyniku** (`src/main.js:201` nie sprawdza `czasWyniku`, a przyciski pojawiają się dopiero po 0,7 s, `src/render/screens.js:131-133`). Sprawdzone: Enter 5 kroków po KO od razu startuje rundę 2. Propozycja: ignorować Enter przez pierwsze 0,7 s ekranu wyniku.
15. **U15. Pusta strona po otwarciu `index.html` z dysku** (zrzut `22-otwarcie-z-dysku-file.png`, w konsoli błąd CORS). Propozycja: w `index.html` krótki komunikat widoczny, dopóki moduł się nie uruchomi ("Uruchom przez serwer, np. npm start").
16. **U16. Nieużywane obrazki wczytywane przy starcie** (`src/config.js:93, 99-101, 106-107`: nunczako, student, czapka, tabliczka, wskazuje, atak_shuriken, ok. 1 MB). Napis "Super cios shurikenem!" (`src/panel.js:167`) obiecuje shuriken, którego nie widać. Propozycja: usunąć z `LUDZIKI` albo użyć (np. animacja shurikena przy super ciosie).
17. **U17. Drobiazgi językowe i logiczne**: etykieta błędu "Warszawa: Nie udało się..." z wielką literą po dwukropku (`src/weather.js:95`); pole `is_day` pobierane, ale nieużywane (`src/weather.js:59`), więc nocą arena pokazuje słońce; śnieg rysowany jako deszcz (decyzja D3, do obrony, ale tester to zauważy); podsumowanie "dobrze za pierwszym razem" przy zadaniach, które w rundzie padają tylko raz.
18. **U18. Uwagi poza oceną**: `docs/DECYZJE.md` D10 zawiera osobistą informację o autorze; repozytorium ma być publiczne, warto rozważyć ogólniejsze sformułowanie (np. dostępność dla osób z zaburzeniami widzenia barw). Darmowe API Open-Meteo jest przeznaczone do użytku niekomercyjnego, a README opisuje tryb lekcji "na korepetycje" pod marką matninja.pl; przy użyciu komercyjnym trzeba sprawdzić warunki.

### Kontrole dodatkowe

- **Konsola:** zero błędów JavaScript i ostrzeżeń w trybie walki, pogody, lekcji i przy obu rundach. Jedyne wpisy to "Failed to load resource" generowane przez przeglądarkę przy celowo zablokowanym żądaniu i przy HTTP 500 (oczekiwane).
- **Teksty po polsku:** przejrzałem wszystkie napisy z `src/` i `src/render/`, README i dokumenty. Literówek nie znalazłem; jedyne uwagi stylistyczne w U17.
- **Pauzy i podwójne myślniki:** brak pauz i półpauz w README, `docs/`, `src/`, `tests/` i plikach HTML (wyszukiwanie znaków U+2014 i U+2013). Podwójne myślniki występują tylko w składni (separatory tabel Markdown, `node --test` w `package.json`, separatory komentarzy w `src/main.js`, `i--` w pętli), nie w tekstach dla użytkownika. Test `tests/spec/styl.spec.js` to pilnuje.
- **README a gra:** sterowanie, zasady (100 HP, 10 obrażeń, 110 px, 450 ms, blok 70%, odrzut 46 px, 99 s), tryby, mapowanie kodów WMO, komunikat błędu, kontrolowane odpowiedzi, port `npm start` i liczby testów (57 i 20) zgadzają się z kodem i z moimi pomiarami. Niezgodności: U9.

### Uwaga o śladzie egzaminu w repozytorium

Uruchomienie `npx playwright test` (zgodnie z poleceniem) nadpisało 6 śledzonych zrzutów w `docs/zrzuty/` (02, 03, 04, 12, 13, 14; usterka U10). Zanim zdążyłem je przywrócić, równoległy commit `af93ec2` (GIF-y pokazu) objął te pliki, więc w historii są teraz wersje wygenerowane przez testy projektu w tym egzaminie. Pokazują te same sceny; nic poza `docs/egzaminy/` nie zmieniałem ręcznie.

## 4. Zrzuty ekranu (`docs/egzaminy/zrzuty-egzamin-1/`)

| Plik | Co pokazuje |
|-|-|
| `01-start-blokada-pogody.png` | ekran startowy, żądanie pogody zablokowane, komunikat pod tytułem |
| `02-runda-blad-pogody.png` | początek rundy z komunikatem błędu pogody na arenie domyślnej |
| `03-wynik-runda1.png` | wynik rundy 1 rozegranej klawiaturą w czasie rzeczywistym (100:0 w 5 s) |
| `04-wynik-runda2.png` | wynik rundy 2 po "Zagraj ponownie" |
| `05-granica-lewa.png` | gracz przy lewej granicy, skok (widoczny "wiszący" cień z obrazka) |
| `06-blok.png` | blok: tarcza i "BLOK -3" |
| `07-pauza.png` | pauza (czas i HP stoją) |
| `08-runda-pogodnie.png` | runda, wygląd pogodny (kod 0) |
| `09-runda-deszcz.png` | runda, wygląd deszczowy (kod 61) |
| `10-runda-zablokowana-pogoda.png` | runda po `abort` żądania pogody |
| `11-lekcja-wybor.png` | wybór działów lekcji (ucięty opis, U8) |
| `12-lekcja-zwoj.png` | zwój na arenie, podpowiedź Enter |
| `13-lekcja-panel.png` | chwila otwierania panelu (obrazek zadania jeszcze się wczytuje) |
| `14-projektor-blad-pogody.png` | tryb projektora: etykieta błędu wychodzi poza ramkę (U7) |
| `15-maly-ekran-800x450.png` | skalowanie do małego okna |
| `16-hud-hp-w-trakcie.png` | HUD w trakcie walki, kontrast paska przeciwnika (U12) |
| `18-lekcja-zla-odpowiedz.png` | panel zadania po złej odpowiedzi, poprawna obwiedziona |
| `20-lekcja-wynik.png` | wynik lekcji z listą, prześwitujące napisy HUD (U11) |
| `21-prototyp-start.png` | prototyp v0.1 |
| `22-otwarcie-z-dysku-file.png` | pusta strona po otwarciu z dysku (U15) |

## 5. Werdykt prowadzącego

Gra działa, jest stabilna i dobrze przetestowana, a wymagania techniczne Zadania 2 (walka, pogoda, błędy, reset, klawiatura) są spełnione i sprawdzone przeze mnie niezależnie. Do zaliczenia brakuje: publikacji, ZIP-a i Figmy (NDJS), a przy obecnym stanie oblewa proces prototypu w AI Studio lub Replit (U1) i niepełne źródła dźwięków i grafik (U3). Jako gra: ładna, ale płytka (spam wygrywa), a tryb lekcji w obecnym balansie nie nadaje się jeszcze na zajęcia.
