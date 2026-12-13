# Projekt rundy

## Postacie i miejsce (fikcyjne)
- **Bohater: Student Ninja.** Ludzik matninja w biretce studenckiej. Pozy z grafik autora: postawa, bieg, cios, blok, skok, "au" po trafieniu, fikołek przy porażce, radość przy wygranej.
- **Przeciwnik: Sensei Sesja.** Złoty ninja z linijką-mieczem (boss z oryginalnej gry). Uosabia sesję egzaminacyjną.
- **Miejsce: dziedziniec Kampusu Ninja.** Jedna arena, dwa wyglądy: pogodnie i deszcz. Wygląd wybiera pogoda w Warszawie (Open-Meteo), awaryjnie arena pogodna.

## Zasady wygranej
- Każdy zawodnik ma 100 HP.
- Cios zadaje 10 obrażeń, trafia, gdy odległość krawędzi postaci jest nie większa niż 110 px i atakujący patrzy na rywala.
- Między ciosami obowiązuje przerwa 450 ms. Blok (Shift) zmniejsza obrażenia o 70% i spowalnia ruch o połowę, a atakujący, który trafi w blok, jest na chwilę odbity (szansa na kontrę). Skok jest unikiem ciosu z ziemi.
- Wygrywa ten, kto pierwszy zbije zdrowie rywala do zera (nokaut). Po 99 s wygrywa ten, kto ma więcej zdrowia, przy równym jest remis.

## Sterowanie
| Klawisz | Działanie |
|---|---|
| Strzałka w lewo / w prawo | ruch |
| Strzałka w górę | skok |
| Spacja | atak |
| Shift (trzymany) | blok |
| Enter | start, zagraj ponownie, otwarcie zwoju w trybie lekcji |
| Esc | pauza / wznowienie, z wyniku do menu |
| Q (w pauzie) | wyjście do menu |
| M | dźwięk wł./wył. |
| P (na ekranie startowym) | tryb projektora (większe napisy) |

## Przebieg od startu do wyniku
1. Ekran startowy: tytuł, przycisk WALKA, instrukcja sterowania, wybór poziomu przeciwnika, etykieta pogody.
2. Enter: runda startuje, napis "RUNDA 1", potem "WALKA!" (0,9 s, w tym czasie wejście jest ignorowane).
3. Aktywna runda: ruch, ciosy, bloki, przeciwnik podchodzi i atakuje w zasięgu.
4. Zdrowie 0 albo koniec czasu: walka staje natychmiast, napis "KO!" albo "CZAS!".
5. Ekran wyniku: "Wygrana!", "Przegrana" albo "Remis", statystyki, przycisk "Zagraj ponownie" (Enter) i "Menu" (Esc).
6. Zagraj ponownie: pełny reset pozycji, zdrowia, przerw, zegara i buforów.

## Stany gry
```mermaid
stateDiagram-v2
    [*] --> START
    START --> RUNDA: start (Enter)
    RUNDA --> WYNIK: koniec (zdrowie 0 albo czas)
    WYNIK --> RUNDA: ponownie (Enter)
    WYNIK --> START: menu (Esc)
    RUNDA --> PAUZA: pauza (Esc)
    PAUZA --> RUNDA: wznów (Esc)
    PAUZA --> START: menu (Q)
    RUNDA --> PYTANIE: pytanie (tryb lekcji, Enter przy zwoju)
    PYTANIE --> RUNDA: odpowiedź
```
Trzy stany wymagane w projekcie to START (ekran startowy), RUNDA (aktywna runda) i WYNIK (ekran wyniku). PAUZA i PYTANIE są dodatkowe. Tabela przejść: `src/state.js`, testy: `tests/spec/stany.spec.js`.
