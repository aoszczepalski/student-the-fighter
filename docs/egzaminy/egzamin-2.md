# Egzamin 2: ponowny odbiór projektu "Student The Fighter" (wariant 3)

Data: 13.12.2026. Oceniający: niezależny egzaminator, bez wiedzy o tym, jak projekt powstawał.
Stan repozytorium: `main` na commicie `702d2e3` ("Prototyp w Google AI Studio, stan prac"), tagi `v0.1-prototyp`, `v0.2-walka`, `v1.0-pogoda-api`, `v1.1-premium`.
Zasada: nie poprawiam kodu ani dokumentów, oceniam i zbieram dowody. Jedyny plik dodany przeze mnie to ten raport.

## 0. Jak sprawdzałem

- `npm test`: **62/62 zdane** (node:test, 352 ms).
- `PW_CHROME=/usr/bin/google-chrome ZRZUTY=test-results/zrzuty npx playwright test`: **21/21 zdane** (58 s). Po przebiegu `git status` czysty: testy nie ruszają już śledzonych zrzutów w `docs/`.
- CI: `gh run list` pokazuje 2 przebiegi, oba `success`. Najnowszy `49104648210` (commit `702d2e3`): job "Testy jednostkowe i E2E" zielony, "Wdrożenie na GitHub Pages" zielone, "Test na żywej stronie (prawdziwe API)" zielony: 3/3 testy na `https://aoszczepalski.github.io/student-the-fighter/`, w tym "prawdziwa pogoda Warszawy, wygląd areny zgodny z kodem WMO" (asercja `zrodlo` zawiera `api.open-meteo.com`, etykieta `Warszawa: ... (kod N)`).
- Żywej strony i Figmy nie otworzyłem sam: z tego środowiska github.io, open-meteo i figma.com są zablokowane, a narzędzie WebFetch wymagało zgody, której nikt nie udzielił. Publikację oceniam na podstawie logów CI, Figmę oznaczam NDJS.
- Własne skrypty Playwright i symulacje w Node poza repozytorium (`/tmp/egz2`), na prawdziwych modułach `src/round.js`, `src/combat.js`, `src/ai.js`. Jedna runda rozegrana w czasie rzeczywistym samą klawiaturą (poziom średni, deszcz z kontrolowanej odpowiedzi): wygrana 58:0 w 12,6 s, Enter, runda 2 z HP 100/100, zero błędów w konsoli.
- Przejrzałem ZIP do oddania `/home/claude/oddanie/student-the-fighter.zip` (rozpakowany do `/tmp`).

Skróty: NDJS = nie da się sprawdzić z tego środowiska; CZĘŚCIOWO = spełnione, ale dowód niepełny.

## 1. Wymagania

### Zadanie 1. Projekt i prototyp

| # | Wymaganie | Werdykt | Dowód |
|-|-|-|-|
| 1 | Plan rundy: fikcyjny bohater, przeciwnik, miejsce | PASS | `docs/PROJEKT_RUNDY.md:3-6` (Student Ninja, Sensei Sesja, Kampus Ninja) |
| 2 | Zasady wygranej, sterowanie, przebieg | PASS | `docs/PROJEKT_RUNDY.md` sekcje "Zasady wygranej", "Sterowanie" (z Q), "Przebieg" |
| 3 | Trzy stany: start, runda, wynik | PASS | diagram `docs/PROJEKT_RUNDY.md:37-48`, `src/state.js:5` |
| 4 | Figma: start z przyciskiem i instrukcją | NDJS (gra PASS) | Link w README:9 i `docs/LINKI.md`; treści pliku nie widziałem. W grze: WALKA i ramka "Sterowanie" (`test-results/zrzuty/01-start.png`). |
| 5 | Figma: arena z postaciami, 2 paskami zdrowia, etykietą pogody | NDJS (gra PASS) | jak wyżej; gra: `src/render/hud.js:34-35`, etykieta pod zegarem |
| 6 | Figma: wynik z komunikatem i przyciskiem ponownej gry | NDJS (gra PASS) | gra: `src/render/screens.js:138`, `:163` |
| 7 | Figma: dwa warianty areny | NDJS (gra PASS) | `docs/figma/2-arena-pogodnie.png`, `3-arena-deszcz.png`, ale to zrzuty gry z `tests/narzedzia-ekrany-figma.mjs`, nie eksport z Figmy |
| 8 | Prototyp w JS w Google AI Studio albo Replit z promptem startowym | PASS (z zastrzeżeniem) | `docs/PROTOTYP.md` "Gdzie powstał" pkt 2, zrzuty `docs/zrzuty/ai-studio/1-4`: widać AI Studio Build, Gemini, podgląd z ekranem startowym, areną, paskami, przełącznikiem. Zastrzeżenie: powtórka zrobiona po zbudowaniu całej gry (commit 12:35, gra gotowa 11:35), aplikacja prywatna, kod nie trafił do repo. |
| 9 | Dołączony zrzut z Figmy lub opis rozmieszczenia | CZĘŚCIOWO | `docs/PROTOTYP.md` twierdzi, że dopisano opis rozmieszczenia, ale samego tekstu opisu nie ma w repo, a ze zrzutu AI Studio nie da się go odczytać. Brak dowodu. |
| 10 | Sprawdzenie klawiszy i granic areny w podglądzie | PASS | tabela w `docs/PROTOTYP.md` (AI Studio i v0.1), błąd z krokami i poprawką. Uwaga: wiersz "Spacja w zasięgu, HP 86/100" wskazuje `3-arena-deszcz.jpg`, a tam jest 100/100 (86/100 widać dopiero w `4-lewa-krawedz-walka.jpg`); brak zrzutu ekranu wyniku z AI Studio. |

### Zadanie 2. Walka

| # | Wymaganie | Werdykt | Dowód |
|-|-|-|-|
| 11 | Zdrowie każdej postaci | PASS | `src/combat.js` `nowyZawodnik`, HUD `src/render/hud.js:34-35` |
| 12 | Atak trafia w określonym zasięgu | PASS | `src/combat.js:34-37` (`wZasiegu`, 110 px), test co do piksela |
| 13 | Blok zmniejsza obrażenia | PASS | `src/combat.js` `obliczObrazenia`; mój przebieg w czasie rzeczywistym: "BLOK -3" (zrzut własny), 14 zablokowanych ciosów w rundzie |
| 14 | Przerwa między atakami | PASS | `src/combat.js:79-80` (450 ms + dodatek AI) |
| 15 | AI podchodzi i atakuje w zasięgu | PASS | `src/ai.js:38-49`; E2E "przegrana: gracz stoi, przeciwnik podchodzi i wygrywa" |
| 16 | Koniec przy 0 HP i wynik | PASS | `src/round.js:112-113`; mój przebieg: KO, stan WYNIK |
| 17 | Reset pozycji, HP i przerw przy ponownym starcie | PASS | `src/round.js:17-40`; E2E porównuje x, HP, przerwy, zegar; mój przebieg: runda 2 z 100/100. Enter w pierwszych 0,9 s wyniku jest ignorowany (sprawdzone: po 5 krokach stan WYNIK, po 125 krokach runda 2). |

### Zadanie 2. Pogoda

| # | Wymaganie | Werdykt | Dowód |
|-|-|-|-|
| 18 | Jedno miasto, API bez klucza z przeglądarki | PASS | `src/weather.js:56-59` (Warszawa, Open-Meteo, `current=weather_code,precipitation`), test "adres API bez klucza" |
| 19 | Kod opadów przypisany do jednego z 2 wyglądów | PASS | `src/weather.js:30` `mapujKod`, test pętli 0-99 |
| 20 | Pokazane miasto i warunek | PASS | etykieta "Warszawa: deszcz (kod 63)" na arenie (mój zrzut), smoke CI na prawdziwym API sprawdza wzorzec `Warszawa: .+ (kod N)` |
| 21 | Błąd albo nieczytelna odpowiedź: komunikat i grywalna arena domyślna | PASS | `src/weather.js:69-91`; mój test: `abort('blockedbyclient')` daje "Nie udało się pobrać pogody. Gramy na arenie domyślnej.", wygląd pogodnie, runda grywalna; E2E: HTTP 500, zły JSON, 6 s ciszy, 404, śmieci |

### Zadanie 2. Publikacja i sprawdzenie

| # | Wymaganie | Werdykt | Dowód |
|-|-|-|-|
| 22 | Wdrożenie (GitHub Pages) | PASS | CI `49104648210`, job wdrożenia zielony, smoke na żywym adresie 3/3 |
| 23 | Runda samą klawiaturą i kolejna | PASS | lokalnie w czasie rzeczywistym (wyżej), na żywej stronie test smoke "runda samą klawiaturą do końca i druga runda" |
| 24 | Oba wyglądy na prawdziwych lub kontrolowanych odpowiedziach | PASS | `mocks/*.json` przez ten sam parser, E2E kod 63 i kod 1, test luminancji; prawdziwe API w smoke CI |
| 25 | Zablokowane żądanie, runda do ukończenia | PASS | E2E "zablokowane żądanie pogody...", mój test z `abort` |

### Do oddania i wymagania wspólne

| # | Wymaganie | Werdykt | Dowód |
|-|-|-|-|
| 26 | Link do gry | PASS | README:7, `docs/LINKI.md`; strona żyje według CI |
| 27 | ZIP repozytorium | PASS (z uwagami) | `/home/claude/oddanie/student-the-fighter.zip`: HEAD `702d2e3`, 4 tagi, `.git` bez danych logowania. Uwagi w N10. |
| 28 | Figma z dostępem do podglądu | NDJS | link podany, dostępu nie sprawdziłem |
| 29 | README: sterowanie | PASS | README "Sterowanie", zgodne z `src/input.js` i `src/main.js` (Q, K, M, P dopisane) |
| 30 | README: źródło pogody | PASS | README "Źródło pogody": API, miasto, adres, pola, mapowanie, licencja, błędy, mocki |
| 31 | README: źródła grafik i dźwięków | PASS (z uwagą) | ludziki z listą plików źródłowych, font OFL, dźwięki syntezowane, mp3 przygody z `tests/narzedzia-dzwieki.py`. Słabo: obrazki zadań "arkusze CKE i próbne arkusze wydawnictw" bez nazw wydawnictw i lat (N15). |
| 32 | README: uruchomienie, źródła danych, scenariusz demonstracji | PASS | sekcje "Uruchomienie lokalne", "Źródło pogody", "Scenariusz demonstracji" |
| 33 | Typowa ścieżka i przypadek błędu | PASS | README i `docs/OBRONA.md` pkt 1, GIF-y `docs/demo/` |
| 34 | Wyjaśnienie kluczowego fragmentu i sposobu sprawdzenia | PASS | `docs/OBRONA.md` pkt 2: `parsujPogode`, `src/weather.js:44-54` zgodne co do linii; pkt 3 ma nieaktualne liczby testów (N5) |
| 35 | Brak kluczy i haseł w repo i kodzie przeglądarki | PASS | `git grep` (sekcja 3), historia, `.git/config` w ZIP czysty |

### Reguły autora

| # | Reguła | Werdykt | Dowód |
|-|-|-|-|
| 36 | Brak U+2014 i U+2013 (pliki i commity) | PASS | `git grep` znaków UTF-8 pauzy i półpauzy: trafienia tylko w plikach binarnych (PNG, GIF: przypadkowe bajty); `git log --format=%B`: zero; opisy tagów: zero |
| 37 | Brak "--" w tekście | PASS (nit) | " -- " w .md/.html/.js/.json/.yml/.py: zero. Pozostałe "--" to składnia (`--with-deps`, mermaid `-->`, URL Figmy `---ekrany`, `<!-- -->`, `i--`, separatory tabel). Na granicy: ozdobne linie komentarzy `/* ---------- */` w `src/main.js` (10 razy) i `przygoda/index.html` (N12). |
| 38 | Kolory różnią się jasnością | PASS | paski HP: złoty `#FFD23F` (L 0,68) z ukośnymi pasami, fiolet `#8A5CC9` (L 0,17) z kropkami, tło `#16203A` (L 0,015): kontrast fiolet/tło 3,4:1, złoty/fiolet 3,3:1; panel zadań: P/F z ikoną i różną jasnością |

**Razem: 38 pozycji: 32 PASS (w tym 5 z uwagą), 1 CZĘŚCIOWO, 5 NDJS, 0 FAIL.**

## 2. Usterki z egzaminu 1: stan

| Usterka | Stan | Dowód |
|-|-|-|
| U1 prototyp poza AI Studio/Replit, bez opisu rozmieszczenia | CZĘŚCIOWO | jest powtórka w AI Studio ze zrzutami; brak tekstu opisu rozmieszczenia, brak linku, brak zrzutu wyniku, kolejność odwrócona (N2) |
| U2 brak Figmy | CZĘŚCIOWO (NDJS) | link jest; `docs/figma/*.png` nadal to zrzuty gry; nigdzie nie napisano uczciwie, że ramki zrobiono z gotowej gry (N3) |
| U3 źródła dźwięków i grafik | CZĘŚCIOWO | dźwięki naprawione (własna synteza, skrypt w repo); obrazki zadań dalej ogólnikowo (N15) |
| U4 tryb lekcji: za mało zadań, lista ginie | NAPRAWIONE | `src/config.js:53-56` (pierwszy zwój 5 s, combo 3), `src/main.js:104` (`nowaRunda` zachowuje wyniki), `src/lesson.js:25-30` |
| U5 balans: spam wygrywa | CZĘŚCIOWO | spam: moja symulacja 200 rund: 97% łatwy, 43,5% średni, 5,5% trudny (README podaje 97/40/2, zgodnie co do rzędu). Ale pojawiła się nowa dominująca strategia: skok + spacja (N1). |
| U6 bohater zmienia tożsamość | CZĘŚCIOWO | litera λ na wszystkich pozach; pas dalej zmienia kolor (zielony, pomarańczowy, bordowy, limonkowy, morski, złoty, czerwony, żółty), bordowe rękawice w `cios`, wypalone cienie pod `blok`, `cios`, `skok` zostały (N9) |
| U7 projektor: etykieta błędu poza ramką | NAPRAWIONE | mój zrzut w trybie P z zablokowaną pogodą: tekst mieści się w ramce, ikona nie zasłania. Nowy problem na ekranie startowym (N7). |
| U8 ucięty opis lekcji | NAPRAWIONE | `test-results/zrzuty/08-lekcja-wybor.png`: dwie linie, obrazek nie zasłania |
| U9 README niezgodne z repo | CZĘŚCIOWO | `docs/LINKI.md` jest, Q dopisane, STAN zaktualizowany; tag `v1.2-oddanie` dalej w README:146, a nie istnieje; macierz ma nieaktualne numery linii (N4) |
| U10 testy brudzą `docs/zrzuty` | NAPRAWIONE | zmienna `ZRZUTY`, domyślnie `test-results/zrzuty`; `git status` czysty po 21 testach |
| U11 HUD lekcji prześwituje na wyniku | NAPRAWIONE | `src/main.js:305` nie przekazuje `infoLekcji` w stanie WYNIK. Pod nakładką nadal widać zamrożone "0 HP" obok tytułu (nit, N13). |
| U12 kontrast paska przeciwnika | NAPRAWIONE | 3,4:1 do tła (wcześniej ok. 1,5:1) |
| U13 brak wskaźnika wyciszenia | NAPRAWIONE | po M: przekreślony głośnik i "M dźwięk: wył." (mój zrzut) |
| U14 Enter pomija wynik | NAPRAWIONE | `src/main.js:206` (`czasWyniku > 0.9`), sprawdzone krokami |
| U15 pusta strona z dysku | NAPRAWIONE | E2E "otwarcie z dysku (file://) pokazuje instrukcję" zielony |
| U16 nieużywane obrazki, brak shurikena | NAPRAWIONE | `LUDZIKI` bez zbędnych plików, `efekty.shuriken` w `src/main.js:179` |
| U17 drobiazgi | NAPRAWIONE | etykieta błędu bez "Warszawa:", `is_day` usunięte (D15), śnieg jako płatki |
| U18 dane osobowe, licencja Open-Meteo | NAPRAWIONE | D10 neutralne, README wspomina o użyciu niekomercyjnym |

Bilans: 11 naprawionych, 7 częściowo, 0 bez zmian.

## 3. Skany

- Pauzy i półpauzy: `git grep -nP "\x{2014}|\x{2013}"` w tej wersji Gita zwraca błąd ("code point too large", brak trybu UTF-8 w PCRE), więc szukałem bajtami (`\xE2\x80\x94|\xE2\x80\x93`) i znakami wprost. Trafienia tylko w 4 plikach binarnych. W komunikatach commitów i opisach tagów: zero.
- Podwójny myślnik otoczony spacjami w plikach tekstowych: zero.
- Sekrety: `git grep -nIiE "github_pat_|ghp_|api[_-]?key|token"`: 3 trafienia, wszystkie niegroźne: `.github/workflows/ci.yml:13` `id-token: write` (uprawnienie OIDC dla Pages), `tests/spec/pogoda.spec.js:89` (test, że adres nie ma klucza), `docs/egzaminy/egzamin-1.md:98` (opis). Historia (`git log -p --all`) bez tokenów. `.git/config` w ZIP bez danych logowania (jest tylko imię i e-mail autora commitów, co jest normalne).

## 4. Usterki (od najważniejszej)

### Wysoki priorytet

**N1. Nowa dominująca strategia: skok + spacja wygrywa na każdym poziomie.** `src/combat.js:39-42` `unikSkokiem` chroni tylko obrońcę w powietrzu przed ciosem z ziemi, ale cios zadany z powietrza trafia rywala na ziemi bez ograniczeń, a `sprobujAtak` (`:78`) pozwala atakować w locie. AI nie ma żadnej odpowiedzi na skoki (`src/ai.js` nie patrzy na `gracz.y`).
Pomiary (200 rund, prawdziwe moduły): wciskanie strzałki w górę po każdym lądowaniu i spacji w zasięgu co 0,25 s (tempo zwykłego człowieka) daje **200/200 wygranych na średnim i 200/200 na trudnym**, średnio 11-12 s na rundę. Potwierdzone w przeglądarce samą klawiaturą na poziomie trudnym: 5/5 wygranych, zostaje 40-90 HP. Dla porównania gra "blok na widoczny zamach" z reakcją 0,2 s wygrywa 81/200 na średnim i 85/200 na trudnym, czyli rozważna gra jest wyraźnie gorsza od skakania. Twierdzenie z README i D12, że balans jest naprawiony, jest nieprawdziwe.
Poprawka: (a) cios z powietrza nie trafia rywala na ziemi, gdy atakujący jest wyżej niż `unikWysokosc` (symetrycznie do `unikSkokiem`) albo zakaz ataku w locie (`if (p.y > 0) return false` w `sprobujAtak`); (b) krótka bezbronność po lądowaniu (np. 0,15 s); (c) AI: gdy gracz jest w powietrzu i opada w zasięgu, zamach tak, by trafić w chwili lądowania; (d) test w `tests/spec/runda.spec.js`: strategia "skok + spam" na trudnym wygrywa najwyżej 10% rund.

### Średni priorytet

**N2. Dowód prototypu w AI Studio niepełny.** `docs/PROTOTYP.md`: brak tekstu dopisanego opisu rozmieszczenia (to on ma spełnić wymaganie 9), brak linku do aplikacji (jest prywatna), brak zrzutu ekranu wyniku z "Zagraj ponownie", kod nie jest w repo, wiersz tabeli wskazuje zły zrzut (86/100 jest w 4, nie w 3), zrzut "lewa krawędź" nie pokazuje postaci przy krawędzi w sposób oczywisty. Do tego z historii widać, że AI Studio użyto po zbudowaniu gry.
Poprawka: wkleić do `docs/PROTOTYP.md` dokładny prompt z opisem rozmieszczenia; dodać zrzut ekranu wyniku i zrzut postaci przy samej krawędzi; udostępnić aplikację linkiem (Share) albo pobrać kod (Download) do `prototyp/ai-studio/`; poprawić odwołanie w tabeli; jednym zdaniem w D1 uczciwie napisać, że powtórka w AI Studio powstała na końcu, jako uzupełnienie procesu.

**N3. Figma: brak dowodu, że ekrany zaprojektowano, a nie wklejono zrzuty gry.** `docs/figma/*.png` generuje `tests/narzedzia-ekrany-figma.mjs` z gotowej gry, a w README, STAN i macierzy nazywane są "Figma". Pliku w Figmie nie mogłem otworzyć.
Poprawka: sprawdzić w oknie prywatnym, że link działa bez logowania ("Anyone with the link can view"); wyeksportować ramki z samej Figmy (Export PNG) do `docs/figma/` w miejsce zrzutów gry albo zmienić nazwę folderu na `docs/ekrany-gry/`; w `docs/DECYZJE.md` dopisać decyzję, z czego zbudowano ramki i kiedy.

**N4. `docs/MACIERZ_WYMAGAN.md`: nieaktualne odwołania do linii i wiersz prototypu.** Sprawdziłem wszystkie 28 odwołań; błędne:
- `src/round.js:109` to pusta klamra, koniec rundy jest w `:112-113`;
- `src/render/screens.js:130` pusta linia, `:162` to `const py`; tytuł wyniku jest w `:138`, przycisk w `:163`;
- `src/render/hud.js:57` to ikona wyciszenia, paski zdrowia są w `:34-35` i `:60`;
- `src/combat.js:32` pusta linia, zasięg jest w `:34-37`;
- `src/combat.js:71` to rozpychanie postaci, przerwa jest w `:79-80`;
- `src/config.js:47` to długość geograficzna, komunikat błędu jest w `:49`;
- wiersz "Prototyp JS z promptu startowego (AI Studio albo Replit)" wskazuje tylko v0.1 i `docs/zrzuty/proces`, bez `docs/zrzuty/ai-studio/`.
Poprawka: poprawić numery i wiersz prototypu; najlepiej zamiast numerów linii podawać nazwy funkcji (`wZasiegu`, `sprobujAtak`, `_koniec`), które nie rozjeżdżają się po edycji.

**N15. Źródła obrazków zadań i prawa do nich.** README: "arkusze CKE i próbne arkusze wydawnictw" bez nazw wydawnictw i lat. Obrazki są publicznie na GitHub Pages i w publicznym repo. Arkusze CKE wolno wykorzystywać, próbne arkusze wydawnictw zwykle mają zastrzeżone prawa.
Poprawka: dopisać listę źródeł (np. "CKE, egzamin ósmoklasisty 2019-2024, zadania zamknięte; wydawnictwo X, próbny arkusz Y"), a zadania z arkuszy wydawnictw bez zgody usunąć z publicznej wersji albo zastąpić zadaniami CKE.

### Niski priorytet

**N5. `docs/OBRONA.md` nieaktualna.** Linia 44: "57 testów" (jest 62), linia 49: "20 testów" (jest 21); pytanie 8 nie wspomina o AI Studio; pkt 1.2 "na poziomie łatwym zwykle kilkanaście sekund" (pomiar: średnio 8 s). `OBRONA.pdf` w `oddanie/` ma te same stare liczby. Poprawka: zaktualizować liczby i pytanie 8, wygenerować PDF od nowa.

**N6. README.** Linia 146: tag `v1.2-oddanie`, którego nie ma (`git tag`); sekcja "Użycie AI" mówi tylko o v0.1, bez AI Studio. Poprawka: utworzyć tag przy oddaniu (`git tag -a v1.2-oddanie`) albo usunąć wiersz do tego czasu; dopisać zdanie o AI Studio.

**N7. Tryb projektora, ekran startowy: napisy wychodzą poza miejsce.** W ramce "Sterowanie" plakietka P zasłania koniec "start / zwój" ("start / zwó"), a strzałki "<" i ">" przycisku "Pogoda: na żywo (Open-Meteo)" wychodzą poza jego krawędź (mój zrzut, też `test-results/zrzuty/15-projektor.png`). Poprawka w `src/render/screens.js` (siatka instrukcji, ok. `:71-82`, i przyciski menu): szerokość kolumn i przycisków liczyć z `measureText` po skalowaniu albo nie powiększać tych elementów w trybie P.

**N8. Znokautowany przeciwnik wypada poza kadr.** Na ekranie wyniku po KO przy prawej części areny boss leży ucięty w prawym dolnym rogu (mój zrzut z rundy w czasie rzeczywistym). Usterka z egzaminu 1 (opis grafiki) nadal jest. Poprawka: ograniczać x animacji nokautu do `ARENA.prawa - szerokość/2` albo przesuwać leżącego w stronę środka.

**N9. Reszta U6.** Różne kolory pasa i dodatków w każdej pozie, wypalone cienie w `blok.png`, `cios.png`, `skok.png` (przy skoku cień wisi w powietrzu). Poprawka: przemalować pas na jeden kolor (np. zielony z `postawa.png`) tak jak przy literze λ i usunąć szare elipsy z tych trzech plików.

**N10. ZIP do oddania.** 72 MB (`.git` 47 MB w luźnych obiektach, `docs` 21 MB), główny folder nazywa się `stf`, a nie `student-the-fighter`. Plik `oddanie/LINKI.txt` zawiera link do prywatnego artefaktu ("Kopia do własnego użytku"), który nie powinien trafić do prowadzącego. Paczka zawiera stan sprzed poprawek, więc po każdej poprawce trzeba ją zbudować od nowa. Poprawka: `git gc` przed pakowaniem, folder `student-the-fighter/`, usunąć linię z artefaktem z `LINKI.txt`, sprawdzić limit rozmiaru pliku na platformie uczelni.

**N11. CI: ostrzeżenia o Node.js 20 w akcjach** (`actions/checkout@v4`, `setup-node@v4`, `upload-artifact@v4`, `configure-pages@v5`, `deploy-pages@v4`). Dziś działa, ale warto podbić wersje akcji. Przy okazji: `upload-pages-artifact` z `path: .` publikuje też `docs/egzaminy`, `tests` i `mocks` (nieszkodliwe, ale niepotrzebne).

**N12. Ozdobne linie z łączników w komentarzach.** `src/main.js:25, 43, 69, 91, 114, 157, 192, 277, 327, 339` (komentarz blokowy obramowany dziesięcioma łącznikami z każdej strony) i `przygoda/index.html` (m.in. `:434, 488, 542, 587`). To nie myślnik w zdaniu, ale reguła autora obejmuje komentarze, a każda taka linia zawiera podwójny myślnik. Test `tests/spec/styl.spec.js` sprawdza tylko pliki .md i .html, więc pliki .js nie są pilnowane. Decyzja autora: zostawić jako "składnię" albo zamienić na `/* == płótno == */`.

**N13. Drobne nakładanie się tekstów.** Liczby obrażeń ("BLOK -3", "-10") zasłaniają twarze postaci; pod półprzezroczystą nakładką wyniku widać zamrożone "0 HP" i "75 HP" obok tytułu (`test-results/zrzuty/11-lekcja-wynik.png`). Poprawka: liczby obrażeń 40-60 px nad głową; w stanie WYNIK nie rysować etykiet HP pod tytułem albo przyciemnić nakładkę mocniej w tym pasie.

**N14. `docs/STAN.md:11`** "folder ODDANIE z ZIP": folder nie jest częścią repo, czytelnik ZIP-a go nie znajdzie. Poprawka: napisać "ZIP oddany osobno, poza repozytorium".

**N16. Zegar 99 s bez znaczenia.** Rundy trwają 8-17 s (symulacja i mój przebieg), więc zasada "po 99 s wygrywa ten, kto ma więcej zdrowia" praktycznie nie występuje. Do obrony wystarczy jedno zdanie; ewentualnie skrócić zegar do 60 s.

## 5. Oceny 1-10

| Obszar | Ocena | Uzasadnienie |
|-|-|-|
| Grafika | **7** (było 6) | Arena dopracowana, dwa wyglądy różnią się jasnością (deszcz, kałuże, latarnie, zapalone okna), λ na każdej pozie, shuriken przy super ciosie, czytelne ikony. Minusy: pas i rękawice zmieniają kolor w każdej pozie, wypalone cienie, boss po KO poza kadrem, liczby obrażeń na twarzach, różny styl gracza (płaski) i bossa (błyszczący 3D). |
| Wrażenie walki | **5** (było 4) | Doszły widoczny zamach przeciwnika, odbicie po bloku z kontrą, unik skokiem i karanie chybionych ciosów; samo wciskanie spacji już nie wygrywa na średnim i trudnym. Ale skok + spacja wygrywa 100% na każdym poziomie (N1), więc najprostsza nowa sztuczka znów zabija głębię. Rundy 8-17 s, jeden rodzaj ciosu, AI nie reaguje na skoki. |
| Czytelność UI | **7** (bez zmian) | Naprawione: etykieta błędu w projektorze, opis lekcji, wskaźnik wyciszenia, kontrast pasków, HUD lekcji na wyniku. Nowe: przepełnienie napisów na starcie w trybie projektora (N7), drobne nakładanie się tekstów (N13). |
| Dźwięk | **5** (bez zmian) | Oceniam z kodu (bez odsłuchu). Wszystko syntezowane, źródło czyste licencyjnie, mp3 przygody wygenerowane własnym skryptem, jest wskaźnik wyciszenia. Nadal proste dźwięki oscylatora i brak muzyki w trybie walki. |
| Stabilność | **9** (było 8) | 62/62 i 21/21, CI zielone z testem żywej strony na prawdziwym API, zero błędów JS w moich przebiegach, wszystkie przypadki błędu pogody obsłużone, testy nie brudzą repo, Enter na wyniku zabezpieczony, instrukcja przy otwarciu z dysku. Minus: ostrzeżenia o przestarzałych akcjach w CI. |
| Przydatność na lekcji | **6** (było 4) | Pierwszy zwój po 5 s, kolejne po 3 trafieniach z rzędu, lista do omówienia przeżywa "Zagraj ponownie", zadania się nie powtarzają, kopiowanie listy. Minusy: runda nadal trwa ok. 10 s, a super cios (25) ją skraca, więc na rundę wypadają 1-3 zadania; nauczyciel musi wiele razy wciskać Enter; skok + spam pozwala wygrać bez dotykania zadań. Tej części nie mierzyłem symulacją, ocena z logiki kodu i testu E2E. |
| Dokumentacja | **6** (bez zmian) | Obszerna i w większości prawdziwa: README, LINKI, STAN, DECYZJE z uzasadnieniami, OBRONA z poprawnymi liniami `parsujPogode`, scenariusz, GIF-y. Minusy: macierz z 7 błędnymi odwołaniami i nieaktualnym wierszem prototypu, OBRONA i PDF ze starymi liczbami testów, nieistniejący tag w README, niepełny dowód prototypu AI Studio, "Figma" nazwana tak dla zrzutów gry, nieprawdziwe twierdzenie o naprawionym balansie. |

## 6. Werdykt

Wymagania techniczne wariantu 3 są spełnione i niezależnie sprawdzone: walka, pogoda z obsługą błędów, publikacja z testem na prawdziwym API, runda i kolejna runda samą klawiaturą. Nie ma żadnego FAIL. Do zaliczenia bez pytań brakuje dowodów procesu: tekstu opisu rozmieszczenia w prototypie AI Studio (N2) i potwierdzenia, że Figma jest prawdziwym projektem z dostępem przez link (N3). Jako gra: wyraźny postęp względem egzaminu 1, ale poprawka balansu otworzyła nową dziurę (N1), którą prowadzący albo tester znajdzie w minutę.

Kolejność poprawek: N1, N2, N3, N4, N15, potem N5-N14 i N16, na końcu nowy ZIP (N10).
