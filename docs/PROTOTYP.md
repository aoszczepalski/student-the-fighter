# Prototyp v0.1

Prompt startowy prowadzącego (użyty dosłownie):

> Zbuduj grę Student The Fighter w HTML, CSS i JavaScripcie. Dodaj start, arenę, dwóch zawodników z paskami zdrowia oraz ekran wyniku. Strzałki przesuwają gracza, spacja atakuje, Shift blokuje. Użyj prostych figur jako postaci. Przygotuj arenę z ręcznym przełącznikiem „pogodnie / deszcz”, który później zastąpimy odpowiedzią API. Uruchom podgląd.

## Gdzie powstał
1. **v0.1 w repozytorium** (`prototyp/index.html`, tag `v0.1-prototyp`): wygenerowany z tego promptu przez asystenta AI (Claude) w chwili, gdy Google AI Studio i Replit nie były jeszcze dostępne w przeglądarce (brak zalogowania). Na nim oparto dalszą budowę.
2. **Google AI Studio Build** (13.12.2026, model Gemini 4): ten sam prompt wklejony dosłownie, z dopisanym opisem rozmieszczenia elementów z projektu w Figmie (płótno 1280x720, położenie tytułu, przycisku START, instrukcji, pasków zdrowia, licznika, etykiety pogody, przełącznika i ekranu wyniku). Zrzutu z Figmy nie dało się dołączyć, więc wybrano drugą opcję z polecenia: opis rozmieszczenia. Aplikacja AI Studio jest prywatna na koncie autora (projekt "Student The Fighter").

### Sprawdzenie prototypu z AI Studio w podglądzie
| Krok | Oczekiwane | Wynik | Dowód |
|---|---|---|---|
| Ekran startowy | tytuł, START, instrukcja | OK | `docs/zrzuty/ai-studio/1-start.jpg` |
| Klik START | arena, 2 paski zdrowia, licznik, etykieta pogody | OK | `2-arena-pogodnie.jpg` |
| Spacja w zasięgu | przeciwnik traci zdrowie | OK (HP przeciwnika 86/100) | `3-arena-deszcz.jpg`, `4-lewa-krawedz-walka.jpg` |
| Strzałka w lewo 200 razy | postać zatrzymuje się przy lewej krawędzi | OK, nie wychodzi poza arenę | `4-lewa-krawedz-walka.jpg` |
| Przełącznik "Deszcz" | ciemne niebo, krople, etykieta "Pogoda: Deszcz" | OK | `3-arena-deszcz.jpg` |

## Test w podglądzie (automatyczny, Chrome bez okna)
| Krok | Oczekiwane | Wynik |
|---|---|---|
| Enter na ekranie startowym | start rundy | OK |
| Strzałka w lewo trzymana 2 s | postać zatrzymuje się na lewej krawędzi (x = 50) | OK, x = 50 |
| Strzałka w prawo | postać rusza w prawo | OK |
| Spacja wciskana 30 razy w zasięgu | przeciwnik traci zdrowie, ekran wyniku | OK po poprawce |
| Przełącznik "deszcz" | arena zmienia wygląd | OK |

## Błąd znaleziony w podglądzie i poprawka
- Kroki odtworzenia: start rundy, podejdź do przeciwnika, szybko wciskaj spację.
- Oczekiwane: każde wciśnięcie spacji to cios (gdy minęła przerwa).
- Faktycznie: część wciśnięć ginęła, bo klawisz był puszczany przed kolejną klatką. Gracz zadał 1 cios na 30 wciśnięć.
- Poprawka: bufor wejścia (`atakZadany`), wciśnięcie spacji jest zapamiętywane do najbliższego kroku gry.
- Test powtórzony: gracz wygrywa samą klawiaturą (zdrowie gracza 50, przeciwnika 0).
