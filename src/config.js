/* Stałe gry Student The Fighter. Jedno miejsce na wszystkie liczby, które stroją walkę.
   Testy w tests/spec pilnują, żeby wartości mieściły się w zakresach ze specyfikacji. */

export const SZER = 1280;
export const WYS = 720;

/** Arena: granice ruchu postaci (środek postaci nie wyjdzie poza lewa + pół szerokości itd.) */
export const ARENA = { lewa: 60, prawa: 1220, ziemia: 612 };

export const WALKA = {
  hp: 100,
  obrazenia: 10,
  zasieg: 110,            // px, od krawędzi do krawędzi hitboksów
  przerwaMs: 450,         // cooldown między atakami
  rozbiegMs: 90,          // ile trwa zamach, zanim cios trafi
  blokRedukcjaProc: 70,   // blok zmniejsza obrażenia o 70% (zaokrąglenie w górę)
  blokSpowolnienie: 0.5,  // ruch podczas bloku jest 2x wolniejszy
  predkosc: 380,          // px/s
  skok: 1000,             // px/s prędkość początkowa skoku
  grawitacja: 2900,       // px/s^2
  szerokosc: 140,         // hitbox (szerokość ciała ludzika na arenie)
  wysokosc: 210,
  odrzut: 46,             // px odepchnięcia po trafieniu (wypycha z zasięgu, trzeba znów podejść)
  ogluszenieMs: 170,      // po trafieniu bez bloku
  czasRundyS: 99,
  introS: 0.9,            // napis "WALKA!" przed startem
  buforAtakuS: 0.15,      // wciśnięcie spacji pamiętane przez 150 ms
  startGracz: 330,
  startWrog: 950
};

/** Stały krok logiki. Rysowanie interpoluje między krokami. */
export const KROK_S = 1 / 120;

/** Poziomy przeciwnika. przerwaDodMs wydłuża jego cooldown, reakcjaMs to czas między decyzjami. */
export const AI_POZIOMY = {
  latwy:  { nazwa: 'łatwy',  reakcjaMs: 520, blokSzansa: 0.15, atakSzansa: 0.45, predkosc: 0.62, przerwaDodMs: 520, cofanieSzansa: 0.05 },
  sredni: { nazwa: 'średni', reakcjaMs: 330, blokSzansa: 0.30, atakSzansa: 0.70, predkosc: 0.85, przerwaDodMs: 230, cofanieSzansa: 0.10 },
  trudny: { nazwa: 'trudny', reakcjaMs: 190, blokSzansa: 0.50, atakSzansa: 0.90, predkosc: 1.00, przerwaDodMs: 70,  cofanieSzansa: 0.14 }
};

export const POGODA = {
  miasto: 'Warszawa',
  szerokosc: 52.23,
  dlugosc: 21.01,
  timeoutMs: 5000,
  komunikatBledu: 'Nie udało się pobrać pogody. Gramy na arenie domyślnej.',
  wygladDomyslny: 'pogodnie'
};

export const LEKCJA = {
  zwojCoS: 15,
  comboDoZwoju: 5,        // tyle trafień z rzędu przywołuje zwój od razu
  superCios: 25,
  leczenie: 10,
  wzmocnienieS: 5,
  wzmocnienieMnoznik: 1.5,
  pokazOdpowiedziS: 3,
  pokazDobrzeS: 0.9,
  zasiegPodniesienia: 70
};

/** Paleta matninja (z oryginalnej gry) + kolory walki dobrane pod kontrast jasności. */
export const KOLOR = {
  granat: '#2C3E6B',
  niebieski: '#5B7DB1',
  pergamin: '#FDF6E3',
  akcent: '#F39C12',
  zloto: '#F1C40F',
  noc: '#1A2238',
  hpGracz: '#FFD23F',     // jasny złoty pasek gracza (wysoka luminancja, wzór ukośnych pasów)
  hpWrog: '#4B2A7B',      // ciemny fiolet przeciwnika (niska luminancja, wzór kropek)
  hpTlo: '#16203A',
  hpUbytek: '#FFF4D6',
  dobrze: '#1F4FA8',      // "dobrze": ciemny niebieski + ikona ptaszka
  zle: '#FDF6E3',         // "źle": jasny pergamin + ikona krzyżyka, tekst granatowy
  litery: { A: '#4A90D9', B: '#F39C12', C: '#27AE60', D: '#9B59B6', E: '#E74C3C' }
};

export const FONT = "'Nunito','Arial Rounded MT Bold','Segoe UI',system-ui,sans-serif";

/* Postacie z grafik matninja (folder "grafika" na Dysku autora + sprite'y oryginalnej gry).
   kierunek: w którą stronę naturalnie patrzy rysunek (1 = w prawo, -1 = w lewo, 0 = przodem). */
export const POSTACIE = {
  gracz: { nazwa: 'Student Ninja', skrot: 'STUDENT' },
  wrog: { nazwa: 'Sensei Sesja', skrot: 'SESJA' }
};

export const LUDZIKI = {
  postawa: { plik: 'assets/ludziki/postawa.png', kierunek: 0 },
  blok: { plik: 'assets/ludziki/blok.png', kierunek: 0 },
  cios: { plik: 'assets/ludziki/cios.png', kierunek: -1 },
  nunczako: { plik: 'assets/ludziki/nunczako.png', kierunek: 1 },
  skok: { plik: 'assets/ludziki/skok.png', kierunek: 0 },
  radosc: { plik: 'assets/ludziki/radosc.png', kierunek: 0 },
  au: { plik: 'assets/ludziki/au.png', kierunek: 0 },
  fikolek: { plik: 'assets/ludziki/fikolek.png', kierunek: 1 },
  bieg: { plik: 'assets/ludziki/bieg.png', kierunek: 1 },
  student: { plik: 'assets/ludziki/student.png', kierunek: 0 },
  czapka: { plik: 'assets/ludziki/czapka.png', kierunek: 0 },
  tabliczka: { plik: 'assets/ludziki/tabliczka.png', kierunek: 0 },
  boss: { plik: 'assets/sprites/boss.png', kierunek: 1 },
  zwoj: { plik: 'assets/sprites/zwoj.png', kierunek: 0 },
  mysli: { plik: 'assets/sprites/mysli.png', kierunek: 0 },
  medytacja: { plik: 'assets/sprites/medytacja.png', kierunek: 0 },
  wskazuje: { plik: 'assets/sprites/wskazuje.png', kierunek: 1 },
  atak_shuriken: { plik: 'assets/sprites/atak_shuriken.png', kierunek: 1 }
};

/** Funkcje włączane etapami (historia projektu: walka -> pogoda z API -> tryb lekcji i przygoda). */
export const FUNKCJE = { pogodaApi: false, lekcja: false, przygoda: false };
