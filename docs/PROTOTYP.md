# Prototyp v0.1

Prompt startowy prowadzącego (użyty dosłownie):

> Zbuduj grę Student The Fighter w HTML, CSS i JavaScripcie. Dodaj start, arenę, dwóch zawodników z paskami zdrowia oraz ekran wyniku. Strzałki przesuwają gracza, spacja atakuje, Shift blokuje. Użyj prostych figur jako postaci. Przygotuj arenę z ręcznym przełącznikiem „pogodnie / deszcz”, który później zastąpimy odpowiedzią API. Uruchom podgląd.

## Gdzie powstał
Google AI Studio i Replit nie były dostępne w przeglądarce w chwili budowy (brak zalogowania i blokada domeny w rozszerzeniu przeglądarki). Zgodnie z regulaminem ("Możesz korzystać z AI przy projektowaniu i kodowaniu") prototyp wygenerował asystent AI (Claude) z tego samego promptu. Opis w `docs/DECYZJE.md`, decyzja D1.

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
