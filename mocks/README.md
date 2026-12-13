# Kontrolowane odpowiedzi API pogody

Pliki do demonstracji i testów. Gra wczytuje je przez parametr adresu `?pogoda=...` i przepuszcza przez tę samą funkcję `parsujPogode` co prawdziwą odpowiedź Open-Meteo.

| Parametr | Plik | Co pokazuje |
|---|---|---|
| `?pogoda=pogodnie` | `pogodnie.json` | kod WMO 1, arena pogodna |
| `?pogoda=deszcz` | `deszcz.json` | kod WMO 63, arena deszczowa |
| `?pogoda=burza` | `burza.json` | kod WMO 95, deszcz z błyskawicami |
| `?pogoda=smieci` | `smieci.json` | nieczytelna odpowiedź, komunikat i arena domyślna |
| `?pogoda=blad` | brak pliku (HTTP 404) | błąd żądania, komunikat i arena domyślna |

Struktura plików jest skopiowana z prawdziwej odpowiedzi (`tests/fixtures/open-meteo-real.json`), zmienione są tylko wartości `weather_code`, `precipitation` i `time`.
