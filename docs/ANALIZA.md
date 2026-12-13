# Analiza gry bazowej "NINJA POTĘG I PIERWIASTKÓW"

Źródło: artefakt autora (slug `6d47f965-cb2f-42b5-865e-7dabc1b7e41d`), 82 pliki, sumy SHA-256 zgodne z manifestem artefaktu.

## Co jest w oryginale
- `index.html`, ok. 4600 linii, czysty HTML5 Canvas + JavaScript, płótno 1280x720 z letterboxem, skalowanie dPR (maks. 2).
- Moduły: [1] KONFIG (paleta `KOLOR`, teksty, światy), [2] NARZĘDZIA (rr, tekstKontur, jasniej, ciemniej, gwiazdka, serce), [3] ZAPIS (localStorage `ninjaPP.v1` w try/catch), [4] AUDIO (9 plików mp3, wyciszanie M), [5] ZASOBY, [6] DANE (`questions.json` z zapasową kopią w HTML), [7] SCENA (paralaksa 4 światów), [8] NINJA, [9] PANEL ZADANIA (typy ABCD, ABCDE, PF2, LUKI2, TN_ABC), [10] EFEKTY, [11] EKRANY, [12] STANY, [13] WEJŚCIE, [14] PĘTLA, [15] TWEEN, [16] WROGOWIE.
- Rozgrywka: ninja sam idzie przez bramki; przy przeszkodzie pada zadanie; dobra odpowiedź to efektowny cios, zła to utrata serca. 4 światy, 44 aktywne zadania (zadanie 41 wyłączone jako duplikat).
- Zasada: gra nie liczy matematyki, porównuje wybór z polem `poprawna`.

## Co przechodzi do Student The Fighter
| Element oryginału | Użycie w nowej grze |
|---|---|
| Płótno 1280x720, letterbox, dPR | to samo (`src/main.js`, `dopasuj`) |
| Paleta `KOLOR`, font Nunito (lokalne pliki woff2) | ta sama paleta + kolory walki dobrane pod kontrast jasności |
| Narzędzia rysowania [2] | przeniesione do `src/render/util.js` |
| Panel zadania [9] | przeniesiony do `src/panel.js` (ten sam układ i klawisze), P/F i TAK/NIE różnią się jasnością i ikoną |
| `questions.json` + obrazki zadań | 1:1, test porównuje plik z oryginałem |
| Funkcja `czyPoprawna` [6] | skopiowana do `src/questions.js` |
| Sprite'y ninja | `boss.png` (Sensei Sesja), `zwoj`, `mysli`, `medytacja`; pozy walki z folderu grafik matninja na Dysku autora |
| Cała gra | zachowana jako tryb PRZYGODA (`przygoda/index.html`), bez zmian w zachowaniu |

## Czego nie da się wziąć wprost
- Monolityczny skrypt z globalnymi obiektami nie pozwala testować logiki w Node. Nowa gra ma czystą logikę w modułach ES (`combat.js`, `round.js`, `ai.js`, `weather.js`, `lesson.js`, `state.js`) i osobne rysowanie (`src/render`).
- Pozy oryginalnego ninja są pojedynczymi obrazkami, nie animacją klatkową. Animacja walki jest proceduralna (oddech, podskok, wypad przy ciosie, drżenie, obrót przy nokaucie), tak jak w module [15] TWEEN oryginału.
- Pliki mp3 nie mają opisanego źródła, dlatego walka używa dźwięków syntezowanych (decyzja D2).

## Ryzyka i jak je zamknięto
| Ryzyko | Zabezpieczenie |
|---|---|
| Szybkie wciśnięcie spacji ginie między klatkami (wykryte w prototypie) | bufor wejścia 150 ms, test jednostkowy i E2E |
| Nieprzewidywalna AI psuje testy | generator losowy z ziarnem, parametr `?seed=` |
| Testy zależne od czasu rzeczywistego | stały krok logiki 1/120 s i tryb `?krok=manual` |
| API pogody niedostępne na zajęciach | komunikat + arena domyślna, kontrolowane odpowiedzi `?pogoda=...`, testy blokady |
| Kolory nie do odróżnienia dla autora (czerwony/zielony) | różnica jasności + wzór + ikona, test kontrastu |
