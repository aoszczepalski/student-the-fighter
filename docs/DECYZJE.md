# Decyzje projektowe

Każda decyzja, której nie rozstrzygało zlecenie, z uzasadnieniem.

- **D1. Prototyp bez Google AI Studio.** Narzędzia AI Studio i Replit nie były dostępne w przeglądarce podczas budowy. Prototyp v0.1 powstał z dosłownego promptu startowego w asystencie AI (Claude), co regulamin dopuszcza. Nie udajemy, że powstał w AI Studio.
- **D2. Dźwięki walki syntezowane w kodzie.** Pliki mp3 oryginalnej gry nie mają opisanego źródła (metadane wskazują tylko koder ffmpeg Lavf58.76). Tryb walki i lekcji używa więc dźwięków generowanych w przeglądarce przez Web Audio API (`src/audio.js`). Przygoda działa jak oryginał, z oryginalnymi plikami, co opisuje README.
- **D3. Śnieg = arena deszczowa.** Projekt wymaga dwóch wyglądów. Kody śniegu WMO (71-77, 85-86) są opadem, więc dają arenę deszczową z etykietą "śnieg". Opad większy od zera przy kodzie bez opadu też daje deszcz.
- **D4. Open-Meteo, Warszawa.** API bez klucza, z nagłówkiem CORS, dane na licencji CC BY 4.0 (link "Weather data by Open-Meteo.com" pod grą, zgodnie z warunkami licencji). Pola: `current.weather_code` (kod WMO) i `current.precipitation` (mm w ostatniej godzinie).
- **D5. Kontrolowane odpowiedzi w repo.** `mocks/*.json` mają strukturę prawdziwej odpowiedzi i przechodzą przez ten sam parser. Mock błędu celowo nie istnieje, żeby był prawdziwy błąd HTTP 404 także na GitHub Pages.
- **D6. Pogoda nie blokuje gry.** Żądanie idzie równolegle z wczytywaniem, limit 5 s (AbortController). Do czasu odpowiedzi etykieta pokazuje "ładowanie pogody...", a arena jest pogodna.
- **D7. Odrzut po ciosie 46 px.** Przy 10 obrażeniach i przerwie 450 ms walka z łatwym rywalem kończyła się po 5 s. Odrzut wypycha rywala z zasięgu, więc trzeba znów podejść: walka ma rytm, a liczby ze specyfikacji (100 HP, 10 obrażeń, 110 px, 450 ms, blok 70%) zostały bez zmian.
- **D8. Przygoda bez zmian w zachowaniu.** Oryginalny `index.html` skopiowany do `przygoda/index.html`. Zmiany: `<base href="../">` (wspólne `assets/` z walką zamiast kopii 2 MB), link powrotny pod grą, pauzy i półpauzy zamienione na zwykły myślnik (86 + 13 wystąpień, tylko teksty i komentarze).
- **D9. Ludziki z grafik autora.** Pozy walki wycięte z tła (algorytm wypełniania od krawędzi po jasnych pikselach) z folderu "matninja/1MATNINJA/grafika" na Dysku Google autora. Przeciwnik to złoty boss z oryginalnej gry. Lista plików źródłowych w README.
- **D10. Panel zadań przeniesiony, nie przepisany.** Układ, rozmiary i klawisze jak w module [9] oryginału. Jedyna zmiana: przyciski P/F i TAK/NIE różnią się jasnością i ikoną (ptaszek, krzyżyk), bo autor źle rozróżnia czerwony i zielony.
- **D11. Super cios liczy się jako cios.** Trafienie super ciosem wlicza się do ciosów i trafień, żeby celność nie przekraczała 100%.
