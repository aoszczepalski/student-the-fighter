# Student The Fighter: Ninja Potęg i Pierwiastków

[![CI](https://github.com/aoszczepalski/student-the-fighter/actions/workflows/ci.yml/badge.svg)](https://github.com/aoszczepalski/student-the-fighter/actions/workflows/ci.yml)

Jednoosobowa bijatyka przeglądarkowa z motywem studenckim (projekt zaliczeniowy z Computer Science, ALK, wariant 3). Student Ninja walczy z Sensei Sesją na dziedzińcu Kampusu Ninja. Wygląd areny zależy od aktualnej pogody w Warszawie (Open-Meteo). Gra powstała przez przebudowę mojej gry edukacyjnej "Ninja Potęg i Pierwiastków" (matninja.pl) i ma tryb lekcji z zadaniami z egzaminu ósmoklasisty.

**Gra:** https://aoszczepalski.github.io/student-the-fighter/
**Autotest w przeglądarce:** https://aoszczepalski.github.io/student-the-fighter/testy.html
**Ekrany w Figmie (podgląd, 5 ramek 1280x720 ze zrzutów gry):** https://www.figma.com/design/cKxbZakia82HpblmSYBLT0/Student-The-Fighter---ekrany
**Repozytorium:** https://github.com/aoszczepalski/student-the-fighter

![Arena w deszczu](docs/zrzuty/03-arena-deszcz.png)

## Sterowanie

| Klawisz | Działanie |
|---|---|
| Strzałka w lewo / w prawo | ruch |
| Strzałka w górę | skok |
| Spacja | atak |
| Shift (trzymany) | blok |
| Enter | start, zagraj ponownie, w trybie lekcji otwarcie zwoju |
| Esc | pauza i wznowienie, z ekranu wyniku powrót do menu |
| Q (pauza) | wyjście do menu |
| K (wynik w trybie lekcji) | kopiowanie listy zadań do schowka |
| M | dźwięk wł./wył. |
| P (ekran startowy) | tryb projektora (większe napisy) |
| Strzałki w menu | wybór pozycji, zmiana poziomu przeciwnika i trybu pogody |

Całą rundę i kolejną rundę da się rozegrać samą klawiaturą. Mysz działa w menu i w panelu zadań.

## Zasady rundy

- Każdy zawodnik ma 100 HP. Cios zadaje 10 obrażeń i trafia, gdy odstęp między postaciami (od krawędzi do krawędzi) jest nie większy niż 110 px, a atakujący patrzy na rywala.
- Między ciosami jest przerwa 450 ms. Spacja wciśnięta tuż przed końcem przerwy jest zapamiętana przez 150 ms (bufor wejścia).
- Blok (Shift) zmniejsza obrażenia o 70% (zaokrąglenie w górę: 10 -> 3) i spowalnia ruch o połowę. Kto trafi w blok, jest odbity i przez 0,38 s bezbronny, a blokujący może od razu kontrować.
- Skok (strzałka w górę) jest unikiem: cios z ziemi nie sięga rywala w powietrzu. W powietrzu nie ma ataku, a po wylądowaniu przez 0,28 s nie można uderzyć ani znowu skoczyć; przeciwnik umie to wykorzystać.
- Trafiony zawodnik jest odpychany o 46 px, więc trzeba znowu podejść.
- Przeciwnik sam się zbliża, atakuje w zasięgu, blokuje, odskakuje i karze chybione ciosy. Jego zwykły cios ma widoczny zamach (odchylenie do tyłu), na który można zareagować blokiem albo skokiem; po odbitym ciosie gracza kontruje szybko. Cztery poziomy: bardzo łatwy do pokazu na zajęciach (zamach 420 ms, rzadko blokuje), łatwy (300 ms), średni (240 ms), trudny (180 ms). Adres `?poziom=pokaz` otwiera grę od razu na poziomie bardzo łatwym.
- Balans sprawdzony symulacją 200 rund na poziom: samo wciskanie spacji wygrywa ok. 97% rund na łatwym, 48% na średnim i 10% na trudnym; skakanie z klikaniem spacji nie wygrywa żadnej rundy; ciągły blok kończy się remisem po 99 s, bo przeciwnik nie bije w mur bloku; dobrze wyczuty blok z kontrą wygrywa na każdym poziomie (decyzje D12, D16 i D18).
- Zdrowie 0 kończy walkę od razu (nokaut). Po 99 s wygrywa ten, kto ma więcej zdrowia, przy równym jest remis.
- "Zagraj ponownie" resetuje pozycje, zdrowie, przerwy, zegar, bufory wejścia i efekty.

## Tryby

1. **WALKA**: tryb zaliczeniowy.
2. **TRYB LEKCJI** (na korepetycje): nauczyciel wybiera działy (Dojo Potęg, Kosmiczna Notacja, Bambusowy Las Pierwiastków, Finał). Pierwszy zwój pojawia się po 5 s walki, kolejne co 15 s albo po 3 trafieniach z rzędu. Gracz podchodzi i wciska Enter: walka staje, otwiera się zadanie. Dobra odpowiedź to super cios (25 obrażeń) i +10 HP. Zła odpowiedź pokazuje poprawną przez 3 s, a przeciwnik jest wzmocniony przez 5 s. Na ekranie wyniku jest lista zadań dobrze i źle, przycisk K kopiuje ją do schowka. "Zagraj ponownie" kontynuuje tę samą lekcję: lista rośnie, a zadania się nie powtarzają. Domyślnie kolejność zadań jest losowa; adres z `?kolejnosc=po-kolei` daje stałą kolejność działów i bramek, zgodną z wydrukowanym kluczem odpowiedzi.
3. **PRZYGODA**: oryginalna gra "Ninja Potęg i Pierwiastków" bez zmian w zachowaniu (`przygoda/index.html`).

## Źródło pogody

- **API:** [Open-Meteo](https://open-meteo.com/), bez klucza, zapytanie z przeglądarki (CORS).
- **Miasto:** Warszawa (52.23, 21.01).
- **Żądanie:** `https://api.open-meteo.com/v1/forecast?latitude=52.23&longitude=21.01&current=weather_code,precipitation&timezone=Europe%2FWarsaw`
- **Pola:** `current.weather_code` (kod WMO), `current.precipitation` (opad w mm w ostatniej godzinie), `current.time`.
- **Mapowanie na wygląd areny** (`src/weather.js`):
  - deszcz: kody 51-67 (mżawka, deszcz, marznący deszcz), 80-82 (przelotny deszcz), 95-99 (burza, z błyskawicami); śnieg 71-77 i 85-86 też daje arenę deszczową z etykietą "śnieg" i padającymi płatkami zamiast kropli; każdy kod z opadem większym od zera to też deszcz;
  - pogodnie: kody 0-3 (bezchmurnie do pochmurno) i 45, 48 (mgła).
- **Etykieta na arenie:** miasto i aktualny warunek, np. `Warszawa: deszcz (kod 63)`.
- **Licencja danych:** CC BY 4.0, "Weather data by Open-Meteo.com" (link pod grą). Darmowe API Open-Meteo jest przeznaczone do użytku niekomercyjnego; projekt jest edukacyjny.

### Obsługa błędów

Gra nie czeka na pogodę: żądanie idzie w tle, a do czasu odpowiedzi arena jest pogodna. Przy błędzie sieci, zablokowanym żądaniu, kodzie HTTP innym niż 2xx, braku odpowiedzi przez 5 s (AbortController) albo nieczytelnej odpowiedzi (zły JSON, brak pola, zły typ, kod spoza tabeli WMO) gra pokazuje komunikat **"Nie udało się pobrać pogody. Gramy na arenie domyślnej."** i działa dalej na arenie pogodnej.

### Kontrolowane odpowiedzi (do demonstracji)

| Adres | Co pokazuje |
|---|---|
| `?pogoda=deszcz` | kod 63, arena deszczowa |
| `?pogoda=pogodnie` | kod 1, arena pogodna |
| `?pogoda=burza` | kod 95, deszcz z błyskawicami |
| `?pogoda=smieci` | nieczytelna odpowiedź: komunikat, arena domyślna |
| `?pogoda=blad` | błąd HTTP 404: komunikat, arena domyślna |

Pliki leżą w `mocks/` i przechodzą przez tę samą funkcję `parsujPogode` co prawdziwa odpowiedź. W menu jest też ręczny przełącznik "pogodnie / deszcz" z prototypu (nadpisuje API).

## Uruchomienie lokalne

Wymagany Node.js 20 albo nowszy (bez instalowania zależności do samej gry).

```
git clone https://github.com/aoszczepalski/student-the-fighter.git
cd student-the-fighter
npm start
```

Potem otwórz http://localhost:8080. Gra korzysta z modułów ES, więc nie zadziała po otwarciu pliku `index.html` z dysku (dwuklik); potrzebny jest serwer, np. `npm start`.

## Testy

```
npm install            # tylko Playwright do testów E2E
npm test               # testy jednostkowe (node:test)
npx playwright install chromium
npx playwright test    # testy E2E w prawdziwej przeglądarce
```

- **Jednostkowe** (`tests/spec`, uruchamiane przez `tests/unit/wszystkie.test.js`): zasięg co do piksela, blok i zaokrąglenie, przerwa 450 ms, 10 000 losowych sekwencji wejścia bez wyjścia poza arenę, nokaut, reset rundy, AI, maszyna stanów, każdy kod WMO 0-99, prawdziwa odpowiedź Open-Meteo, odpowiedzi nieczytelne, błąd sieci, HTTP 500, limit czasu, 44 zadania i ich klucze zgodne z oryginałem, tryb lekcji, kontrast kolorów, brak pauz w tekstach.
- **E2E** (`tests/e2e`, Playwright): runda samą klawiaturą do wygranej i druga runda z pełnym resetem, przegrana, granice areny, pauza, blok, oba wyglądy areny na kontrolowanych odpowiedziach API, zablokowane żądanie z ukończeniem rundy, odpowiedź nieczytelna, HTTP 500, brak odpowiedzi przez 6 s, tryb lekcji, panel dla wszystkich 44 zadań, przygoda, strona autotestu.
- **Na żywej stronie** (`tests/smoke`, po każdym wdrożeniu): prawdziwa pogoda Warszawy z API, runda klawiaturą, autotest, przygoda.
- **W przeglądarce:** strona `testy.html` uruchamia te same testy jednostkowe i pokazuje wynik.

Testy E2E korzystają z trybu `?krok=manual&seed=1`: logika gry stoi, a test przesuwa ją o stałe kroki (`__gra.krok(n)`), więc wynik nie zależy od szybkości komputera. Obiekt `window.__gra` służy tylko do odczytu stanu.

CI (`.github/workflows/ci.yml`): testy jednostkowe, testy E2E, wdrożenie na GitHub Pages tylko przy zielonych testach, potem test na żywej stronie z prawdziwym API.

## Scenariusz demonstracji (ok. 90 s)

1. Otwórz grę. Pokaż etykietę pogody pod tytułem: miasto i aktualny warunek z API.
2. Enter: runda. Strzałkami podejdź, spacją atakuj, Shift blokuj. Pokaż paski zdrowia i etykietę pogody nad areną.
3. Wygraj albo przegraj rundę. Pokaż ekran wyniku i Enter: druga runda od zera.
4. Pokaż oba wyglądy areny: `?pogoda=deszcz` i `?pogoda=pogodnie`.
5. Przypadek błędu: F12, zakładka Network, prawy klik na żądaniu `api.open-meteo.com`, "Block request URL", odśwież. Komunikat "Nie udało się pobrać pogody. Gramy na arenie domyślnej." i runda nadal do ukończenia.
6. Pokaż `testy.html`: wszystkie testy zdane.

Szczegóły i odpowiedzi na pytania: `docs/OBRONA.md`.

## Struktura

```
index.html            gra (płótno 1280x720)
testy.html            autotest w przeglądarce
przygoda/index.html   oryginalna gra "Ninja Potęg i Pierwiastków"
prototyp/index.html   prototyp v0.1 z promptu startowego
src/config.js         wszystkie liczby walki, AI, pogody, lekcji, kolory
src/combat.js         logika walki (zasięg, blok, przerwa, granice)
src/round.js          runda: zegar, zasady wygranej, reset
src/ai.js             przeciwnik
src/state.js          maszyna stanów START, RUNDA, PAUZA, PYTANIE, WYNIK
src/weather.js        Open-Meteo: pobieranie, walidacja, mapowanie
src/lesson.js         tryb lekcji
src/panel.js          panel zadania (z oryginalnej gry)
src/questions.js      bank zadań i sprawdzanie kluczem
src/render/           arena, postacie, HUD, ekrany, efekty
src/main.js           pętla gry, wejście, rysowanie, hak testowy
assets/               zadania, sprite'y, ludziki, fonty, dźwięki przygody
mocks/                kontrolowane odpowiedzi API
tests/                testy jednostkowe, E2E, smoke, dane testowe, serwer
docs/                 analiza, projekt rundy, decyzje, macierz wymagań, obrona, zrzuty, Figma
```

## Historia wersji

| Tag | Zawartość |
|---|---|
| `v0.1-prototyp` | prototyp z promptu startowego: proste figury, ręczny przełącznik pogody |
| `v0.2-walka` | pełna walka na ludzikach matninja, bez API |
| `v1.0-pogoda-api` | integracja Open-Meteo, testy po integracji powtórzone |
| `v1.1-premium` | tryb lekcji, przygoda, autotest |
| `v1.2-oddanie` | wersja oddana |

Tagi są w historii Git w spakowanym repozytorium (ZIP z katalogiem `.git`). Na GitHub trafiła gałąź `main`.

## Źródła grafik i dźwięków

**Grafiki**
- Ludziki ninja (`assets/ludziki/*.png`): moje postacie marki matninja.pl, wygenerowane przeze mnie w Google Gemini, z folderu "matninja/1MATNINJA/grafika" na moim Dysku Google. Do gry wycięte z tła. Pliki źródłowe:

| Plik w grze | Plik źródłowy |
|---|---|
| `postawa.png` | `Gemini_Generated_Image_3uy61t3uy61t3uy6.png` |
| `blok.png` | `Gemini_Generated_Image_hbvx7xhbvx7xhbvx.png` |
| `cios.png` | `Gemini_Generated_Image_x979flx979flx979.png` |
| `skok.png` | `Gemini_Generated_Image_k8ezwqk8ezwqk8ez.png` |
| `radosc.png` | `Gemini_Generated_Image_7zggdo7zggdo7zgg.png` |
| `au.png` | `Gemini_Generated_Image_u6k0w0u6k0w0u6k0.png` |
| `fikolek.png` | `fikołek.png` |
| `bieg.png` | `Gemini_Generated_Image_pfappdpfappdpfap.png` |
| `student.png` (strona autotestu) | `Gemini_Generated_Image_tke7zbtke7zbtke7.png` |

  Żeby bohater był jedną postacią, na opaskach póz `blok`, `cios`, `skok`, `radosc`, `au` i `bieg` litera grecka została zamieniona na λ z pozy `postawa` (jak w `fikolek.png`).

- Sprite'y oryginalnej gry (`assets/sprites/*.png`, m.in. złoty boss "Sensei Sesja", zwój, myślący i medytujący ninja): z mojej gry "Ninja Potęg i Pierwiastków", te same postacie matninja.
- Obrazki zadań (`assets/zadania/*.png`): zrzuty zadań zamkniętych w formacie egzaminu ósmoklasisty (arkusze CKE i próbne arkusze wydawnictw) z banku zadań matninja.pl, użyte w celach edukacyjnych bez zmian. Plik `questions.json` z oryginalnej gry nie zapisuje źródła pojedynczego zadania, więc nie podaję go przy każdym zadaniu.
- Arena (budynek kampusu, miasto, drzewa, deszcz, błyskawice), HUD, biret studencki, tarcza bloku, efekty: rysowane kodem na płótnie (`src/render`).
- Font: Nunito (SIL Open Font License 1.1), pliki lokalne w `assets/fonts`.

**Dźwięki**
- Walka i tryb lekcji: wszystkie dźwięki są syntezowane w przeglądarce przez Web Audio API (`src/audio.js`): zamach, trafienie, blok, gong, fanfara, porażka, dobrze, źle, zwój. Nie ma żadnych plików audio z zewnątrz.
- Przygoda: pliki `assets/audio/*.mp3` (ding, buzz, whoosh, hit, puf, telegraf, gong, fanfara, muzyka_tla) wygenerowane syntezą przez skrypt `tests/narzedzia-dzwieki.py` (numpy + ffmpeg). Zastąpiły pliki z pierwszej wersji gry, których źródła nie dało się ustalić.

## Użycie AI

Regulamin projektu pozwala korzystać z AI przy projektowaniu i kodowaniu. Kod, testy i dokumentację przygotowałem z pomocą asystenta AI (Claude). Prototyp v0.1 powstał z promptu startowego prowadzącego; ten sam prompt z opisem rozmieszczenia ekranów sprawdziłem też w Google AI Studio Build (Gemini), szczegóły w `docs/PROTOTYP.md`. Żadnych kluczy API ani haseł nie ma w repozytorium ani w kodzie strony.
