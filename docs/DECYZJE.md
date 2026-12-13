# Decyzje projektowe

Każda decyzja, której nie rozstrzygało zlecenie, z uzasadnieniem.

- **D1. Prototyp bez Google AI Studio.** Narzędzia AI Studio i Replit nie były dostępne w przeglądarce podczas budowy. Prototyp v0.1 powstał z dosłownego promptu startowego w asystencie AI (Claude), co regulamin dopuszcza. Nie udajemy, że powstał w AI Studio.
- **D2. Dźwięki walki syntezowane w kodzie.** Pliki mp3 oryginalnej gry nie mają opisanego źródła (metadane wskazują tylko koder ffmpeg Lavf58.76). Tryb walki i lekcji używa więc dźwięków generowanych w przeglądarce przez Web Audio API (`src/audio.js`). Przygoda działa jak oryginał, z oryginalnymi plikami, co opisuje README.
