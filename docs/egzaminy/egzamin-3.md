# Egzamin 3: trzeci niezależny odbiór projektu "Student The Fighter" (wariant 3)

Data: 13.12.2026. Oceniający: niezależny egzaminator, bez wiedzy o tym, jak projekt powstawał.
Stan repozytorium: `main` na commicie `3780d82` ("Poprawki wizualne po egzaminie 2..."), tagi `v0.1-prototyp`, `v0.2-walka`, `v1.0-pogoda-api`, `v1.1-premium` (z opisem) i `v1.2-oddanie` (lekki, bez opisu, na `3780d82`).
Zasada: nie poprawiam kodu ani dokumentów. Jedyny plik dodany przeze mnie to ten raport. Skrypty pomocnicze w `/tmp/egz3`.

## 0. Jak sprawdzałem

- `npm test`: **64/64 zdane** (409 ms).
- `PW_CHROME=/usr/bin/google-chrome ZRZUTY=test-results/zrzuty npx playwright test`: **21/21 zdane** (57 s). Po przebiegu `git status` czysty.
- CI (`gh run list`): **najnowszy przebieg `49109475475` (commit `3780d82`) jest CZERWONY.** Job "Testy jednostkowe i E2E" zielony, "Wdrożenie na GitHub Pages" przerwane w kroku `actions/deploy-pages@v4` ("Fetching artifact metadata failed... No artifacts named github-pages"; artefakt `github-pages` w przebiegu istnieje, więc to przejściowy błąd GitHuba), "Test na żywej stronie" pominięty. API deploymentów: dla `3780d82` status `failure`, ostatnie udane wdrożenie to `c520677` (12:01). **Pod linkiem do gry działa więc wersja bez poprawek wizualnych N7, N8, N13**, a odznaka CI w README jest czerwona. Poprzedni przebieg `49106835944` (`c520677`) zielony, w tym smoke 3/3 na żywej stronie z prawdziwym API.
- Żywej strony i Figmy nie otworzyłem: z tego środowiska github.io, open-meteo i figma.com są zablokowane. Figmę oznaczam NDJS.
- Symulacja balansu w Node na prawdziwych modułach (`src/round.js`, `src/combat.js`, `src/ai.js`), 200 rund na poziom, 9 strategii gracza (sekcja 3).
- Własny skrypt Playwright w czasie rzeczywistym (bez `krok=manual`): poziom trudny, zablokowane żądanie do `api.open-meteo.com`, tylko klawiatura, 3 rundy pod rząd z Enter na wyniku, dwa ziarna: 6/6 rund ukończonych, komunikat "Nie udało się pobrać pogody. Gramy na arenie domyślnej.", wygląd `pogodnie`, zero błędów JS (jedyny wpis w konsoli to samo zablokowane żądanie).
- Obejrzałem zrzuty z przebiegu testów (`test-results/zrzuty/03`, `04`, `05`, `11`, `15`) i własne (start w trybie projektora z błędem pogody, kontra po bloku).
- Przejrzałem obie paczki: `/home/claude/oddanie/` i `/tmp/pk/st.zip`.

Skróty: NDJS = nie da się sprawdzić z tego środowiska.

## 1. Wymagania prowadzącego

### Cel

| # | Wymaganie | Werdykt | Dowód |
|---|---|---|---|
| 1 | Jednoosobowa bijatyka przeglądarkowa | PASS | `index.html`, `src/main.js`, `src/round.js`; E2E "typowa ścieżka" |
| 2 | Motyw studencki | PASS | Student Ninja z biretem, Kampus Ninja, Sensei Sesja ("zdaje sesję" na wyniku) |
| 3 | Przeciwnik sterowany przez komputer | PASS | `src/ai.js` (`Przeciwnik.decyduj`), 3 poziomy |
| 4 | Arena z wyglądem zależnym od pogody (jedna arena, dwa wyglądy) | PASS | `src/render/arena.js` (`tloAreny`), `src/main.js` (`wygladAreny`); E2E luminancji deszcz < 0,6 x pogodnie |

### Zadanie 1. Projekt i prototyp

| # | Wymaganie | Werdykt | Dowód |
|---|---|---|---|
| 5 | 1.1 Bohater, przeciwnik, miejsce | PASS | `docs/PROJEKT_RUNDY.md` "Postacie i miejsce" |
| 6 | 1.1 Zasady wygranej, sterowanie, przebieg | PASS | `docs/PROJEKT_RUNDY.md` sekcje "Zasady wygranej", "Sterowanie", "Przebieg" |
| 7 | 1.1 Trzy stany: start, runda, wynik | PASS | diagram w `docs/PROJEKT_RUNDY.md`, `src/state.js` (`PRZEJSCIA`), testy stanów |
| 8 | 1.2 Figma: start z przyciskiem i instrukcją | PASS pośrednio (Figma NDJS) | link w README i `docs/LINKI.md`; README uczciwie: "5 ramek 1280x720 ze zrzutów gry"; ramka = zrzut `docs/figma/1-start.png` (WALKA, ramka "Sterowanie") |
| 9 | 1.2 Figma: arena z postaciami, 2 paskami zdrowia, etykietą pogody | PASS pośrednio (Figma NDJS) | `docs/figma/2-arena-pogodnie.png`, `3-arena-deszcz.png` |
| 10 | 1.2 Figma: wynik z komunikatem i ponowną grą | PASS pośrednio (Figma NDJS) | `docs/figma/4-wynik-wygrana.png`, `5-wynik-przegrana.png` |
| 11 | 1.2 Figma: wariant pogodny i deszczowy | PASS pośrednio (Figma NDJS) | jak wyżej |
| 12 | 1.3 Prototyp w AI Studio albo Replit z promptem startowym | PASS (z zastrzeżeniem) | `docs/PROTOTYP.md` pkt 2, zrzuty `docs/zrzuty/ai-studio/1-4` (widać AI Studio Build, "Gemini 4 Hydrogen", projekt "Student The Fighter"). Kolejność odwrócona (AI Studio po zbudowaniu gry), teraz opisana uczciwie w D1 i PROTOTYP.md. |
| 13 | 1.3 Zrzut z Figmy lub opis rozmieszczenia | PASS | dosłowny tekst opisu rozmieszczenia wklejony do `docs/PROTOTYP.md` (cytat po "Tekst dopisany w AI Studio") |
| 14 | 1.3 Sprawdzenie klawiszy i granic w podglądzie | PASS | tabela w `docs/PROTOTYP.md`; odwołanie 86/100 poprawione na zrzut 4; brak ekranu wyniku w AI Studio opisany wprost. Słabe: na zrzucie 4 postać nie stoi wyraźnie przy samej krawędzi. |

### Zadanie 2.1 Walka

| # | Wymaganie | Werdykt | Dowód |
|---|---|---|---|
| 15 | Zdrowie każdej postaci | PASS | `nowyZawodnik` w `src/combat.js`, paski w `src/render/hud.js` (`_pasek`) |
| 16 | Atak trafia w określonym zasięgu | PASS | `wZasiegu` (110 px), test 110 trafia, 111 nie |
| 17 | Obrona zmniejsza obrażenia | PASS | `obliczObrazenia` (10 -> 3); mój zrzut "BLOK -3" nad głowami obu postaci |
| 18 | Krótka przerwa między atakami | PASS | `sprobujAtak` (450 ms + dodatek AI) |
| 19 | Przeciwnik zbliża się i atakuje w zasięgu | PASS | `Przeciwnik.decyduj`; E2E "przegrana: gracz stoi..." |
| 20 | Zdrowie 0: walka staje, wynik | PASS | `Runda.krok` pkt 4 i `_koniec`; test "po zdrowiu 0 walka staje" |
| 21 | Reset pozycji, zdrowia i przerw | PASS | `Runda.reset` tworzy zawodników od nowa (nowe pole `ladowanie` też się zeruje); test porównuje cały stan znak po znaku; moje 3 rundy pod rząd zaczynały się od 100/100 |

### Zadanie 2.2 Pogoda

| # | Wymaganie | Werdykt | Dowód |
|---|---|---|---|
| 22 | Jedno miasto, API bez klucza z przeglądarki | PASS | Warszawa, Open-Meteo, `adresApi` w `src/weather.js`; test "adres API bez klucza" |
| 23 | Odczyt warunku i przypisanie do 1 z 2 wyglądów | PASS | `parsujPogode`, `mapujKod`; test pętli po kodach 0-99 |
| 24 | Pokazanie miasta i warunku | PASS | etykieta "Warszawa: deszcz (kod 63)" (`test-results/zrzuty/03-arena-deszcz.png`), smoke CI na prawdziwym API (przebieg `c520677`) |
| 25 | Błąd lub nieczytelna odpowiedź: komunikat i grywalna arena domyślna | PASS | E2E: zablokowane, HTTP 500, 404, zły JSON, 6 s ciszy; mój przebieg w czasie rzeczywistym 6/6 rund z zablokowanym API |

### Zadanie 2.3 Publikacja i testy

| # | Wymaganie | Werdykt | Dowód |
|---|---|---|---|
| 26 | Wdrożenie (GitHub Pages) | PASS z zastrzeżeniem | strona żyje (wdrożenie `c520677`, smoke 3/3), ale **HEAD `3780d82` nie jest wdrożony**: przebieg `49109475475` czerwony (R1) |
| 27 | Runda samą klawiaturą i kolejna | PASS | E2E "typowa ścieżka", smoke na żywej stronie (`c520677`), mój przebieg 3 rundy pod rząd |
| 28 | Oba wyglądy na prawdziwych lub kontrolowanych odpowiedziach | PASS | `mocks/*.json` przez `parsujPogode`, E2E kod 63 i kod 1, prawdziwe API w smoke |
| 29 | Zablokowane żądanie, runda do ukończenia | PASS | E2E "zablokowane żądanie pogody...", mój przebieg z `route.abort('blockedbyclient')` |

### Do oddania i wymagania wspólne

| # | Wymaganie | Werdykt | Dowód |
|---|---|---|---|
| 30 | Link do gry | PASS z zastrzeżeniem | README, `docs/LINKI.md`; serwuje `c520677` zamiast `3780d82` (R1) |
| 31 | ZIP repozytorium | **FAIL (stan na dziś)** | brak ZIP-a z bieżącym stanem: `/home/claude/oddanie/student-the-fighter.zip` ma HEAD `702d2e3` (folder `stf`), `/tmp/pk/st.zip` ma HEAD `c520677` i tag `v1.2-oddanie` na `c520677`. Przebudowa zapowiedziana, ale do czasu jej wykonania wymaganie nie jest spełnione (R4). |
| 32 | Projekt Figmy z dostępem do podglądu | NDJS | link podany; czy działa w oknie prywatnym bez logowania, nie sprawdziłem |
| 33 | README: sterowanie | PASS | sekcja "Sterowanie", zgodna z `src/main.js` (Q, K, M, P) |
| 34 | README: źródło pogody | PASS | API, miasto, adres, pola, mapowanie, licencja, błędy, mocki |
| 35 | README: źródła grafik i dźwięków | PASS z uwagą | ludziki z listą plików, font OFL, dźwięki syntezowane; obrazki zadań nadal ogólnikowo (N15, bez zmian) |
| 36 | README: uruchomienie, źródła danych, scenariusz demonstracji | PASS | sekcje "Uruchomienie lokalne", "Źródło pogody", "Scenariusz demonstracji" |
| 37 | Typowa ścieżka i przypadek błędu | PASS | README, `docs/OBRONA.md` pkt 1, GIF-y w `docs/demo/` |
| 38 | Wyjaśnienie kluczowego fragmentu i sposobu sprawdzenia | PASS | `docs/OBRONA.md` pkt 2: `parsujPogode` w `src/weather.js:44-54` zgodne co do linii; pkt 3 z aktualnymi liczbami 64 i 21 |
| 39 | Użycie AI dozwolone, opisane | PASS | README "Użycie AI" (Claude i AI Studio), D1 |
| 40 | Brak kluczy i haseł w repo i kodzie przeglądarki | PASS | Open-Meteo bez klucza; `.git/config` w paczce bez danych logowania |

### Reguły autora

| # | Reguła | Werdykt | Dowód |
|---|---|---|---|
| 41 | Brak U+2014 i U+2013 (pliki, commity, tagi) | PASS | szukanie bajtami `\xE2\x80\x94`, `\xE2\x80\x93` w plikach tekstowych: zero; `git log --all --format=%B` i opisy tagów: zero |
| 42 | Brak podwójnego myślnika w tekście | PASS | ozdobne linie komentarzy zamienione na `/* == ... == */` w `src/main.js`, `src/render/arena.js`, `src/render/effects.js`, `przygoda/index.html` (diff przygody: wyłącznie komentarze). Pozostałe wystąpienia to operatory `i--`, `rozm--` |
| 43 | Kolory różnią się jasnością | PASS | paski HP złoty `#FFD23F` z pasami, fiolet `#8A5CC9` z kropkami, tło `#16203A`; P/F w panelu z ikoną i różną jasnością |

**Razem: 43 pozycje: 41 PASS (w tym 4 pośrednio przez zrzuty ramek Figmy i 5 z zastrzeżeniem lub uwagą), 1 NDJS (dostęp do Figmy), 1 FAIL (ZIP z bieżącym stanem jeszcze nie istnieje).**

## 2. Poprawki po egzaminie 2: weryfikacja

| Usterka | Stan | Dowód |
|---|---|---|
| N1 balans: skok + spacja | NAPRAWIONE | `sprobujAtak` odrzuca `p.y > 0` i `p.ladowanie > 0`; `ladowanieMs: 280`; kara AI za lądowanie w `src/ai.js`. Symulacja: skok + spacja 0/200 na każdym poziomie. Testy "w locie nie ma ataku..." i "balans: skakanie i klikanie spacji..." zielone. Nowe obserwacje w sekcji 3. |
| N2 opis AI Studio | NAPRAWIONE | dosłowny tekst opisu rozmieszczenia, poprawione odwołanie do zrzutu, wiersz o braku ekranu wyniku, uczciwa kolejność (D1, PROTOTYP.md) |
| N3 opis Figmy | CZĘŚCIOWO | README: "5 ramek 1280x720 ze zrzutów gry" (uczciwie). Brak decyzji w `docs/DECYZJE.md`, `docs/figma/` nadal to zrzuty gry, nie eksport z Figmy; `docs/MACIERZ_WYMAGAN.md` dalej nazywa je "Figma ramka..." |
| N4 numery linii w macierzy | NAPRAWIONE, ALE ZNÓW ROZJECHANE | po `c520677` odwołania do `round.js`, `combat.js`, `hud.js`, `config.js`, `weather.js` są poprawne (sprawdziłem 22). Commit `3780d82` dodał 9 linii na górze `src/render/screens.js` i rozjechał wszystkie 6 odwołań do tego pliku (N17) |
| N5 liczby testów w OBRONA | CZĘŚCIOWO | 64 i 21 poprawione. Pytanie 8 nadal bez AI Studio; pkt 1.2 nadal "na poziomie łatwym zwykle kilkanaście sekund" (pomiar: średnio 7-9 s); pytanie 3 nie mówi, że w locie nie ma ataku. `oddanie/OBRONA.pdf` ma stare 57 i 20. |
| N6 tag i sekcja AI | CZĘŚCIOWO | sekcja AI z AI Studio jest; tag `v1.2-oddanie` istnieje, ale jest lekki (bez opisu, inaczej niż pozostałe 4) i był już przesuwany (w `/tmp/pk/st.zip` wskazuje `c520677`). Po dodaniu tego raportu znów nie będzie na HEAD. |
| N7 tryb projektora | NAPRAWIONE | `dopasuj` w `src/render/screens.js` i kolumny liczone z `measureText`; zrzuty `15-projektor.png` i mój (z błędem pogody, poziom trudny): nic nie wychodzi poza ramki |
| N8 leżący rywal w kadrze | NAPRAWIONE | `rysujWroga`: przesunięcie przy ścianie; `04-wynik-wygrana.png`: boss leży cały w kadrze |
| N12 komentarze | NAPRAWIONE | jak w wierszu 42 |
| N13 liczby obrażeń i HUD pod wynikiem | NAPRAWIONE | liczby 110 px wyżej (`effects.js`), HUD znika po 1,1 s wyniku, pas pod tytułem przyciemniony; zrzuty 04, 05, 11 bez prześwitujących "0 HP" |
| N14 STAN | NAPRAWIONE w STAN, zostało w macierzy | `docs/STAN.md` poprawione; `docs/MACIERZ_WYMAGAN.md` nadal: "`student-the-fighter.zip` w folderze ODDANIE" |
| N9, N11, N15, N16 | BEZ ZMIAN (decyzja autora) | pas zmienia kolor między pozami (zielony, bordowy z rękawicami przy ciosie, złoty, miętowy); ostrzeżenia Node 20 w CI; źródła obrazków zadań ogólnikowe; zegar 99 s praktycznie nie występuje (żadna z 5400 rund mojej symulacji nie skończyła się czasem) |

Bilans: 7 naprawionych, 4 częściowo, 4 świadomie pozostawione, 1 regresja (N4 przez N7).

## 3. Balans: symulacja 200 rund na poziom (`/tmp/egz3/sym.mjs`)

Wygrane gracza (średni czas rundy):

| Strategia | łatwy | średni | trudny |
|---|---|---|---|
| spam spacji w każdej klatce w zasięgu | 97,0% (7,4 s) | 48,0% (8,2 s) | 10,0% (8,2 s) |
| spam spacji co 0,1 s | 96,0% | 49,0% | 6,5% |
| spam spacji co 0,25 s | 96,0% | 49,5% | 14,0% |
| skok po każdym lądowaniu + spacja co 0,25 s | **0%** | **0%** | **0%** |
| skok + spacja w każdej klatce | 0% | 0% | 0% |
| blok po zauważeniu zamachu (reakcja 0,2 s), kontra po odbiciu, poza tym spacja co 0,25 s | 97,5% | 51,0% | 14,0% |
| skok w czasie własnej przerwy, cios gdy można ("skok mądry") | 99,5% | **98,5%** | 5,5% |
| ciągły blok, kontra po odbiciu rywala (reakcja 0 s) | 100% | 100% | 97,5% |
| ciągły blok, kontra z reakcją 0,25 s (`zolw-reak.mjs`) | 100% (19,9 s) | 100% (16,6 s) | **98,5%** (19,7 s) |

Wnioski:
- README i D12 (spam 97/48/10%) oraz D16 (skok + spacja 0/200) zgadzają się z moimi pomiarami co do procenta. N1 jest zamknięty.
- D16 podaje "gra blokiem z reakcją 0,2 s wygrywa ok. 50% na średnim i trudnym". Na trudnym tego nie odtworzyłem (14%): zamach bossa trwa tam 180 ms, czyli krócej niż reakcja 0,2 s, więc blok "na reakcję" na trudnym fizycznie nie zdąży. Twierdzenie jest co najmniej nieprecyzyjne (N18).
- **Nowa dominująca strategia: trzymanie Shift i kontra, gdy boss odbije się od bloku, wygrywa 98-100% na każdym poziomie, także z reakcją 0,25 s.** Potwierdziłem to w przeglądarce w czasie rzeczywistym samą klawiaturą (`/tmp/egz3/zolw.mjs`): poziom trudny, 6/6 wygranych, zostaje 4-28 HP, rundy 18-24 s. AI nigdy nie zmienia taktyki wobec blokującego (nie czeka, nie cofa się, nie ma ciosu przebijającego blok), tylko dalej uderza w tarczę i daje się kontrować. Mieści się to w opisie "dobrze wyczuty blok z kontrą wygrywa na każdym poziomie", ale w praktyce to jedna powtarzalna sztuczka, która rozkłada poziom trudny (N19).
- "Skok mądry" (unik skokiem w czasie własnej przerwy) daje 98,5% na średnim, dwa razy więcej niż gra blokiem na reakcję. Na trudnym nie działa. Drobna asymetria, nie błąd.
- Żadna z 5400 rund (9 strategii, 3 poziomy, 200 ziaren) nie skończyła się po czasie, więc zasada 99 s jest martwa (N16).

## 4. Ryzyka przy obronie: co prowadzący może zakwestionować i jak odpowiedzieć

1. **"Odznaka CI jest czerwona, a gra pod linkiem to inna wersja niż w ZIP-ie."** Dziś to prawda (R1). Odpowiedź możliwa tylko po naprawie: ponowić przebieg i pokazać zielony komplet z testem żywej strony. Bez tego nie ma dobrej odpowiedzi.
2. **"Figma to wklejone zrzuty gotowej gry, a nie projekt ekranów przed kodem."** Odpowiedź: "Tak, ramki zbudowałem ze zrzutów, co piszę w README. Projekt rundy i układ ekranów powstał najpierw w `docs/PROJEKT_RUNDY.md`, a ramki w Figmie pokazują, że wszystkie wymagane elementy są na miejscu: przycisk, instrukcja, dwa paski, etykieta pogody, wynik z ponowną grą, dwa warianty areny." Lepiej dopisać to jako decyzję D17 przed obroną.
3. **"AI Studio użyłeś po fakcie."** Odpowiedź: "Tak, opisuję to w D1. v0.1 powstał z dosłownego promptu w asystencie AI, bo AI Studio wymagało logowania; potem ten sam prompt z opisem rozmieszczenia sprawdziłem w AI Studio, zrzuty w `docs/zrzuty/ai-studio`." Mieć pod ręką zalogowane AI Studio z projektem, żeby pokazać na żywo.
4. **"Czy to pierwotnie Twoja gra edukacyjna? Co tu jest zrobione na ten projekt?"** Odpowiedź: walka, AI, pogoda, testy, CI to nowa praca; przygoda to dodatek, nie część oceny. Pokazać tagi `v0.1` do `v1.0`.
5. **"Trzymam Shift i wygrywam z trudnym."** Prowadzący może to znaleźć w minutę. Odpowiedź: "Blok z kontrą to zamierzona umiejętność (D12, D16), ale masz rację, że AI nie zmienia taktyki wobec blokującego; to następny krok balansu." Lepiej poprawić (N19).
6. **"Po co zegar 99 s, skoro rundy trwają 10 s?"** Odpowiedź: zabezpieczenie przed patem (np. obaj się bronią) i zgodność z konwencją gatunku. Przy ciągłym bloku runda trwa 20 s, nadal daleko od 99.
7. **"Skąd obrazki zadań i czy masz do nich prawa?"** README mówi tylko "arkusze CKE i próbne arkusze wydawnictw". Bez listy źródeł odpowiedź jest słaba (N15).
8. **"Pokaż przypadek błędu."** Gotowe i pewne: F12, blokada `api.open-meteo.com`, odświeżenie, komunikat, runda do końca. Działa (moje 6/6). Zapasowo `?pogoda=blad` i GIF `docs/demo/3-blad-pogody-runda-dziala.gif`.
9. **"Wyjaśnij kluczowy fragment."** `parsujPogode` w `src/weather.js:44-54` jest w OBRONA zgodnie co do linii. Pewne.
10. **"Skąd liczby w macierzy wymagań?"** Jeśli prowadzący otworzy `src/render/screens.js:32` z macierzy, trafi w środek funkcji `przycisk`, a nie w ekran startowy (N17). Drobne, ale podważa precyzję dokumentu.
11. **"Ostrzeżenia w Actions o Node 20."** Odpowiedź: działa, GitHub wymusza Node 24; podbicie wersji akcji to kosmetyka (N11).

## 5. Usterki (od najważniejszej)

### Wysoki priorytet (blokują ocenę 5)

**R1. CI czerwone na `3780d82`, żywa strona nie ma ostatnich poprawek.** `actions/deploy-pages@v4` zgłosił przejściowy błąd metadanych artefaktu (artefakt `github-pages` istnieje). Skutki: odznaka CI w README czerwona; GitHub Pages serwuje `c520677`, czyli bez N7, N8, N13; test żywej strony dla HEAD nie przeszedł. Poprawka: `gh run rerun 49109475475 -R aoszczepalski/student-the-fighter --failed`, potem `gh run list -L 1` i sprawdzić, że wszystkie 3 joby są zielone, a smoke 3/3. Jeśli błąd się powtórzy: pusty commit albo `workflow_dispatch`. Robić po ostatnim commicie (np. po dodaniu tego raportu), żeby wdrożona wersja = wersja w ZIP.

**R4. Brak ZIP-a z bieżącym stanem i tagiem.** Obie paczki są nieaktualne (`702d2e3` i `c520677`). Przy przebudowie: (a) najpierw zatwierdzić wszystko, łącznie z tym raportem; (b) `git tag -fa v1.2-oddanie -m "Wersja oddana"` na ostatnim commicie (tag z opisem jak pozostałe); (c) `git gc` (dziś 48 MB luźnych obiektów w `.git`); (d) główny folder `student-the-fighter/`; (e) z `LINKI.txt` usunąć linię "Kopia do własnego użytku (artefakt Claude)" z prywatnym linkiem; (f) `OBRONA.pdf` wygenerować od nowa (dziś 57 i 20 testów); (g) sprawdzić rozmiar (ok. 72 MB) względem limitu platformy uczelni.

### Średni priorytet

**N19. Ciągły blok z kontrą rozkłada każdy poziom.** Zob. sekcja 3: 98,5% na trudnym przy reakcji 0,25 s, potwierdzone w przeglądarce 6/6. Poprawka w `src/ai.js`: gdy gracz blokuje dłużej niż np. 0,6 s, AI przestaje atakować i czeka albo cofa się (gracz w bloku jest 2x wolniejszy, więc musi sam podejść i odsłonić się); ewentualnie co trzeci cios w blok to "przebicie" (np. 6 zamiast 3) albo boss nie zostaje odbity po każdym bloku. Test: strategia "ciągły blok + kontra z reakcją 0,2 s" na trudnym wygrywa najwyżej 50% z 20 ziaren.

**N17. Macierz: 6 odwołań do `src/render/screens.js` rozjechanych po `3780d82`.** `:32` to wnętrze `przycisk` (ekran startowy jest w `:42`), `:14` to import (WALKA w `:23`), `:71` to pętla menu (ramka "Sterowanie" w `:81`), `:131` to obrazek w ekranie lekcji (`rysujWynik` w `:156`), `:138` to wiersz listy działów (tytuł wyniku w `:166-170`), `:163` to gradient (przycisk ZAGRAJ PONOWNIE w `:191`). Do tego "folder ODDANIE" w wierszu ZIP i "Figma ramka" przy zrzutach gry. Poprawka: zamiast numerów linii nazwy funkcji (`rysujStart`, `rysujWynik`, `przycisk(... 'ZAGRAJ PONOWNIE')`), które się nie rozjeżdżają.

**N3 (reszta). Figma.** Dopisać D17: z czego i kiedy zbudowano ramki; przed obroną otworzyć link w oknie prywatnym bez logowania.

**N15 (bez zmian). Źródła obrazków zadań.** Lista arkuszy (CKE, rok; wydawnictwo, tytuł arkusza) albo usunięcie zadań z arkuszy wydawnictw z publicznej wersji.

### Niski priorytet

**N5 (reszta). `docs/OBRONA.md`.** Pytanie 8: dopisać AI Studio (jak w README). Pkt 1.2: "zwykle kilkanaście sekund" zmienić na "zwykle 7-10 s". Pytanie 3: dodać "w powietrzu nie ma ataku, po lądowaniu 0,28 s przerwy".

**N18. D16: "blok z reakcją 0,2 s ok. 50% na średnim i trudnym".** Na trudnym zamach 180 ms jest krótszy niż 0,2 s reakcji; mój pomiar 14%. Opisać, jaką strategię symulowano, albo poprawić liczbę.

**N20. Kod: `import` po definicji funkcji w `src/render/screens.js`.** Funkcja `dopasuj` wstawiona między dwa importy (linie 4-13, import `NAZWY_SWIATOW` w 14). Działa (importy są wynoszone na górę), ale wygląda na pomyłkę przy wklejaniu. Przenieść import wyżej.

**N9, N11, N16** bez zmian, opis w egzaminie 2.

## 6. Oceny jakości 1-10

| Obszar | Ocena | Uzasadnienie |
|---|---|---|
| Grafika | **7** (bez zmian) | Arena dopracowana, dwa wyraźnie różne wyglądy, boss po KO w kadrze, liczby obrażeń nad głowami, czysty ekran wyniku. Minusy: pas i rękawice bohatera zmieniają kolor między pozami (N9, decyzja autora), wypalone cienie, różny styl gracza (płaski) i bossa (błyszczący 3D). |
| Wrażenie walki | **6** (było 5) | Dziura "skok + spacja" zamknięta (0/200), spam nie wygrywa na trudnym, skok jest prawdziwym unikiem z ryzykiem lądowania. Minusy: ciągły blok z kontrą wygrywa 98-100% na każdym poziomie (N19), AI nie zmienia taktyki, jeden rodzaj ciosu, rundy 8-20 s, zegar martwy. |
| Czytelność UI | **8** (było 7) | Tryb projektora bez przepełnień, HUD znika pod wynikiem, liczby obrażeń nie zasłaniają twarzy, etykieta błędu czytelna na arenie i na starcie. Zostaje drobiazg: przy trybie projektora ramka "Sterowanie" dotyka podpisu "Student Ninja". |
| Dźwięk | **5** (bez zmian) | Ocena z kodu, bez odsłuchu: wszystko syntezowane, czyste licencyjnie, wskaźnik wyciszenia; nadal proste dźwięki oscylatora i brak muzyki w walce. |
| Stabilność | **8** (było 9) | 64/64 i 21/21 lokalnie, zero błędów JS w 6 rundach w czasie rzeczywistym, wszystkie przypadki błędu pogody obsłużone. Minus: CI na HEAD czerwone, wdrożenie nieudane, żywa strona nieaktualna (R1); jeśli ponowienie przejdzie, wraca 9. |
| Przydatność na lekcji | **6** (bez zmian) | Zwój po 5 s, lista do omówienia przeżywa kolejne rundy, kopiowanie listy. Rundy nadal krótkie (1-3 zadania na rundę), a ciągły blok pozwala wygrać bez zadań. |
| Dokumentacja | **7** (było 6) | Uczciwy opis kolejności prototypu i Figmy, dosłowny opis rozmieszczenia, aktualne liczby testów, D16 z pomiarami zgodnymi z moimi (oprócz trudnego w "bloku na reakcję"). Minusy: regresja numerów linii w macierzy (N17), OBRONA pyt. 8 i pkt 1.2, PDF i ZIP nieaktualne, "folder ODDANIE" w macierzy. |

## 7. Werdykt

**Na dziś nie na 5, ale brakuje niewiele i są to rzeczy procesowe, nie funkcjonalne.** Wszystkie wymagania funkcjonalne wariantu 3 (walka, AI, pogoda z obsługą błędów, dwa wyglądy, runda i kolejna runda samą klawiaturą, zablokowane API) są spełnione i niezależnie sprawdzone, także w czasie rzeczywistym. Prototyp w AI Studio ma teraz dowód z opisem rozmieszczenia. Jedyny FAIL to brak paczki ZIP z bieżącym stanem, a największe ryzyko to czerwone CI i nieaktualna strona pod linkiem do gry: prowadzący zobaczy czerwoną odznakę jako pierwszą rzecz w README.

Warunki oceny 5, w tej kolejności:
1. R1: ponowić przebieg CI po ostatnim commicie, potwierdzić 3/3 zielone joby i smoke na żywej stronie.
2. R4: zbudować ZIP z bieżącego stanu (tag z opisem na ostatnim commicie, `git gc`, folder `student-the-fighter/`, `LINKI.txt` bez prywatnego linku, nowy `OBRONA.pdf`).
3. Sprawdzić link do Figmy w oknie prywatnym bez logowania.

Mocno zalecane przed obroną: N19 (ciągły blok), N17 (macierz), D17 o Figmie, N15 (źródła zadań), reszta N5. Pozostałe usterki nie wpływają na ocenę.
