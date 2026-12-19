/* Student The Fighter: pętla gry, stany, wejście, rysowanie i hak testowy.
   Logika rundy ma stały krok (KROK_S), rysowanie interpoluje pozycje między krokami. */
import { SZER, WYS, KROK_S, KOLOR, POGODA, LEKCJA, FUNKCJE, ARENA } from './config.js';
import { MaszynaStanow } from './state.js';
import { Runda } from './round.js';
import { Wejscie } from './input.js';
import { Dzwieki } from './audio.js';
import { wczytajLudziki, obrazZadania } from './assets.js';
import { tloAreny, PogodaRuchoma, sredniaLuminancja } from './render/arena.js';
import { rysujGracza, rysujWroga, rysujLukCiosu } from './render/fighters.js';
import { Efekty } from './render/effects.js';
import { Hud } from './render/hud.js';
import { rysujStart, rysujPauze, rysujWynik, MENU, OPCJE_POGODY, POZIOMY } from './render/screens.js';
import { tekstKontur, lerp, rr, tekst } from './render/util.js';
import { pobierzPogode, adresApi, adresMocka, tekstEtykiety } from './weather.js';
import { przygotujZadania, filtrujSwiaty, czyPoprawna } from './questions.js';
import { Lekcja } from './lesson.js';
import { Panel } from './panel.js';

const parametry = new URLSearchParams(location.search);
const RECZNY = parametry.get('krok') === 'manual';
const SEED = parseInt(parametry.get('seed'), 10) || (RECZNY ? 1 : (Date.now() % 100000) + 1);
const PARAM_POGODY = parametry.get('pogoda');

/* == płótno i skalowanie == */
const plotno = document.getElementById('gra');
const c = plotno.getContext('2d');
let dpr = 1;
function dopasuj() {
  dpr = Math.min(2, window.devicePixelRatio || 1);
  const sw = window.innerWidth, sh = window.innerHeight - (document.getElementById('stopka')?.offsetHeight || 0);
  const skala = Math.min(sw / SZER, sh / WYS);
  plotno.style.width = Math.floor(SZER * skala) + 'px';
  plotno.style.height = Math.floor(WYS * skala) + 'px';
  plotno.width = Math.round(SZER * skala * dpr);
  plotno.height = Math.round(WYS * skala * dpr);
  c.setTransform(plotno.width / SZER, 0, 0, plotno.height / WYS, 0, 0);
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
}
window.addEventListener('resize', dopasuj);
dopasuj();

/* == stan == */
const wejscie = new Wejscie(window);
const dzwieki = new Dzwieki();
const efekty = new Efekty();
const hud = new Hud();
const pogodaRuch = new PogodaRuchoma();
const panel = new Panel();
let obrazy = {};
let zadaniaWszystkie = [];
let runda = new Runda({ poziom: 'sredni', seed: SEED });
let lekcja = null;
let licznikRund = 0;
let czasAnim = 0, czasWyniku = 0;
let poprzX = { g: runda.gracz.x, w: runda.wrog.x };
let mysz = { x: -1, y: -1 };
let wczytano = false;

const ui = {
  ekran: 'menu', wybor: 0, poziom: POZIOMY.includes(parametry.get('poziom')) ? parametry.get('poziom') : 'sredni',   // ?poziom=pokaz: bardzo łatwy od startu
  trybPogody: (PARAM_POGODY === 'pogodnie' || PARAM_POGODY === 'deszcz') && !FUNKCJE.pogodaApi ? PARAM_POGODY : (FUNKCJE.pogodaApi ? 'api' : 'pogodnie'),
  tryb: 'walka', swiaty: { 1: true, 2: true, 3: true, 4: true }, liczbaZadan: {},
  projektor: false, skala: 1, przyciski: [], skopiowano: false
};
const opcjePogody = () => OPCJE_POGODY.filter(o => FUNKCJE.pogodaApi || o.id !== 'api');
const menuWidoczne = () => MENU.filter(m => (m.id !== 'lekcja' || FUNKCJE.lekcja) && (m.id !== 'przygoda' || FUNKCJE.przygoda));

/* == pogoda == */
const pogoda = { wynik: null, trwa: false };
async function odswiezPogode() {
  if (!FUNKCJE.pogodaApi) return;
  pogoda.trwa = true;
  const url = PARAM_POGODY ? (adresMocka(PARAM_POGODY) || adresApi()) : adresApi();
  pogoda.wynik = await pobierzPogode({ url });
  pogoda.trwa = false;
}
function wygladAreny() {
  if (ui.trybPogody !== 'api') return ui.trybPogody;
  return pogoda.wynik && pogoda.wynik.ok ? pogoda.wynik.wyglad : POGODA.wygladDomyslny;
}
function snieg() { return ui.trybPogody === 'api' && pogoda.wynik && pogoda.wynik.ok && pogoda.wynik.snieg; }
function burza() { return ui.trybPogody === 'api' && pogoda.wynik && pogoda.wynik.ok && pogoda.wynik.burza; }
function etykietaPogody() {
  if (ui.trybPogody !== 'api') return POGODA.miasto + ': ' + ui.trybPogody + ' (przełącznik ręczny)';
  if (pogoda.trwa && !pogoda.wynik) return POGODA.miasto + ': ładowanie pogody...';
  return tekstEtykiety(pogoda.wynik);
}
function pogodaOk() { return ui.trybPogody !== 'api' || !!(pogoda.wynik && pogoda.wynik.ok); }

/* == maszyna stanów == */
const maszyna = new MaszynaStanow((z, na) => {
  if (na === 'WYNIK') czasWyniku = 0;
  if (na === 'START') { ui.ekran = 'menu'; czasAnim = 0; }
});

function startRundy(kontynuujLekcje = false) {
  licznikRund++;
  runda = new Runda({ poziom: ui.poziom, seed: SEED + licznikRund - 1 });
  poprzX = { g: runda.gracz.x, w: runda.wrog.x };
  hud.reset(); efekty.wyczysc(); wejscie.wyczysc(); panel.zamknij();
  ui.skopiowano = false;
  if (ui.tryb === 'lekcja') {
    if (lekcja && kontynuujLekcje) lekcja.nowaRunda();
    else {
      const wybrane = filtrujSwiaty(zadaniaWszystkie, [1, 2, 3, 4].filter(s => ui.swiaty[s]));
      lekcja = new Lekcja({ zadania: wybrane, seed: SEED + licznikRund, poKolei: parametry.get('kolejnosc') === 'po-kolei' });
    }
  } else lekcja = null;
  efekty.pokazNapis('RUNDA ' + licznikRund, 0.9, POSTACIE_VS);
}
const POSTACIE_VS = 'Student Ninja  vs  Sensei Sesja';

/* == krok logiki == */
function krok(dt) {
  czasAnim += dt;
  hud.blyskWrog = Math.max(0, (hud.blyskWrog || 0) - dt);
  hud.blyskGracz = Math.max(0, (hud.blyskGracz || 0) - dt);
  efekty.krok(dt);
  pogodaRuch.krok(dt, wygladAreny(), burza(), snieg());
  const stan = maszyna.stan;
  if (stan === 'RUNDA') {
    hud.krok(dt, runda);
    if (efekty.hitStop > 0) { efekty.hitStop -= dt; return; }
    poprzX = { g: runda.gracz.x, w: runda.wrog.x };
    const wej = wejscie.pobierz();
    const zd = runda.krok(dt, wej);
    for (const z of zd) obsluzZdarzenie(z);
    if (lekcja && runda.faza === 'walka') {
      if (lekcja.krok(dt, runda.combo, runda.gracz.x) === 'zwoj') { dzwieki.zwoj(); runda.combo = 0; }
    }
  } else if (stan === 'PYTANIE') {
    hud.krok(dt, runda);
    wejscie.pobierz();
    if (panel.krok(dt) === 'koniec') zakonczPytanie();
  } else {
    wejscie.pobierz();
    if (stan === 'WYNIK') { czasWyniku += dt; hud.krok(dt, runda); }
  }
}

function obsluzZdarzenie(z) {
  if (z.typ === 'start') { efekty.pokazNapis('WALKA!', 0.8); dzwieki.gong(); }
  else if (z.typ === 'zamach') dzwieki.zamach();
  else if (z.typ === 'trafienie') {
    const y = ARENA.ziemia - z.y - 140;
    efekty.trafienie(z.x, y, z.dmg, z.zablokowany, z.kto === 'gracz' ? KOLOR.zloto : '#B58CFF');
    z.zablokowany ? dzwieki.blok() : dzwieki.trafienie();
    if (z.kto === 'gracz') hud.blyskWrog = 0.12; else hud.blyskGracz = 0.12;
  } else if (z.typ === 'koniec') {
    efekty.pokazNapis(z.powod === 'czas' ? 'CZAS!' : 'KO!', 1.1);
    if (z.wynik === 'wygrana') { dzwieki.wygrana(); efekty.konfettiStart(); } else dzwieki.porazka();
    maszyna.wyslij('koniec');
  }
}

/* == tryb lekcji: pytanie ze zwoju == */
async function otworzZwoj() {
  const z = lekcja.podnies();
  if (!z) return;
  maszyna.wyslij('pytanie');
  const im = await obrazZadania(z);
  const nr = lekcja.wyniki.length + 1;
  panel.otworz(z, im, 'Zwój ' + nr + '  |  odpowiedz z klawiatury lub myszą');
}
function zatwierdzOdpowiedz() {
  const ok = panel.sprawdz();
  lekcja.zapisz(ok, panel.odpowiedz());
  ok ? dzwieki.dobrze() : dzwieki.zle();
}
function zakonczPytanie() {
  const ok = panel.wynik === 'dobrze';
  panel.zamknij();
  maszyna.wyslij('odpowiedz');
  wejscie.wyczysc();
  if (ok) {
    const z = runda.superCios();
    if (z) {
      efekty.shuriken(runda.gracz.x + runda.gracz.patrzy * 60, ARENA.ziemia - 150, z.x, ARENA.ziemia - 150);
      efekty.trafienie(z.x, ARENA.ziemia - 150, z.dmg, false, KOLOR.zloto);
      efekty.liczba(runda.gracz.x, ARENA.ziemia - 270, '+' + z.leczenie + ' HP');
      efekty.pokazNapis('SUPER CIOS!', 0.8);
      dzwieki.trafienie();
      if (runda.faza === 'koniec') obsluzZdarzenie({ typ: 'koniec', wynik: runda.wynik, powod: runda.powod });
    }
  } else {
    runda.wzmocnijWroga(LEKCJA.wzmocnienieS);
    efekty.pokazNapis('SESJA SIĘ WZMACNIA!', 0.9);
  }
}

/* == klawiatura i mysz == */
wejscie.naKlawisz(e => {
  dzwieki.odblokuj();
  const k = e.key, kl = k.length === 1 ? k.toLowerCase() : k;
  const stan = maszyna.stan;
  if (kl === 'm' && stan !== 'PYTANIE') { dzwieki.przelacz(); return; }
  if (stan === 'START') klawiszMenu(kl);
  else if (stan === 'RUNDA') {
    if (k === 'Escape') maszyna.wyslij('pauza');
    else if (k === 'Enter' && lekcja && lekcja.moznaPodniesc(runda.gracz) && runda.faza === 'walka') otworzZwoj();
  } else if (stan === 'PAUZA') {
    if (k === 'Escape' || k === 'Enter') maszyna.wyslij('wznow');
    else if (kl === 'q') maszyna.wyslij('menu');
  } else if (stan === 'WYNIK') {
    if (k === 'Enter' && czasWyniku > 0.9) { maszyna.wyslij('ponownie'); startRundy(true); }
    else if (k === 'Escape') maszyna.wyslij('menu');
    else if (kl === 'k' && lekcja) kopiujListe();
  } else if (stan === 'PYTANIE') {
    if (panel.klawisz(k.length === 1 ? kl : k.toLowerCase()) === 'commit') zatwierdzOdpowiedz();
  }
});

function klawiszMenu(k) {
  if (!wczytano) return;
  if (k === 'p') { ui.projektor = !ui.projektor; ui.skala = ui.projektor ? 1.25 : 1; return; }
  if (ui.ekran === 'lekcja') {
    if (['1', '2', '3', '4'].includes(k)) { const s = +k; ui.swiaty[s] = !ui.swiaty[s]; dzwieki.klik(); }
    else if (k === 'Enter') akcja('lekcja:start');
    else if (k === 'Escape') akcja('lekcja:wroc');
    return;
  }
  const lista = menuWidoczne();
  if (k === 'ArrowDown') ui.wybor = (ui.wybor + 1) % lista.length;
  else if (k === 'ArrowUp') ui.wybor = (ui.wybor + lista.length - 1) % lista.length;
  else if (k === 'ArrowLeft' || k === 'ArrowRight') zmienUstawienie(lista[ui.wybor].id, k === 'ArrowRight' ? 1 : -1);
  else if (k === 'Enter') akcja('menu:' + ui.wybor);
  else return;
  dzwieki.klik();
}

function zmienUstawienie(id, d) {
  if (id === 'poziom') { const i = POZIOMY.indexOf(ui.poziom); ui.poziom = POZIOMY[(i + d + POZIOMY.length) % POZIOMY.length]; }
  if (id === 'pogoda') { const o = opcjePogody(); const i = o.findIndex(x => x.id === ui.trybPogody); ui.trybPogody = o[(i + d + o.length) % o.length].id; if (ui.trybPogody === 'api' && !pogoda.wynik && !pogoda.trwa) odswiezPogode(); }
}

function akcja(a) {
  const [rodzaj, arg] = a.split(':');
  if (rodzaj === 'menu') {
    const pozycja = menuWidoczne()[+arg];
    ui.wybor = +arg;
    if (!pozycja) return;
    if (pozycja.id === 'walka') { ui.tryb = 'walka'; maszyna.wyslij('start'); startRundy(); }
    else if (pozycja.id === 'lekcja') ui.ekran = 'lekcja';
    else if (pozycja.id === 'przygoda') location.href = 'przygoda/index.html';
    else zmienUstawienie(pozycja.id, 1);
  } else if (rodzaj === 'swiat') { ui.swiaty[arg] = !ui.swiaty[arg]; }
  else if (rodzaj === 'lekcja') {
    if (arg === 'wroc') ui.ekran = 'menu';
    else if ([1, 2, 3, 4].some(s => ui.swiaty[s])) { ui.tryb = 'lekcja'; ui.ekran = 'menu'; maszyna.wyslij('start'); startRundy(); }
  } else if (rodzaj === 'pauza') maszyna.wyslij(arg === 'wznow' ? 'wznow' : 'menu');
  else if (rodzaj === 'wynik') {
    if (arg === 'ponownie') { maszyna.wyslij('ponownie'); startRundy(true); }
    else if (arg === 'menu') maszyna.wyslij('menu');
    else if (arg === 'kopiuj') kopiujListe();
  }
}

function kopiujListe() {
  const t = lekcja ? lekcja.tekstDoSchowka() : '';
  try { navigator.clipboard.writeText(t).then(() => { ui.skopiowano = true; }, () => { ui.skopiowano = false; }); } catch (e) { /* brak schowka */ }
  window.__ostatniaLista = t;
}

function wspolrzedne(e) {
  const r = plotno.getBoundingClientRect();
  return { x: (e.clientX - r.left) / r.width * SZER, y: (e.clientY - r.top) / r.height * WYS };
}
plotno.addEventListener('mousemove', e => { mysz = wspolrzedne(e); });
plotno.addEventListener('click', e => {
  dzwieki.odblokuj();
  const p = wspolrzedne(e);
  if (maszyna.stan === 'PYTANIE') { if (panel.klik(p.x, p.y) === 'commit') zatwierdzOdpowiedz(); return; }
  for (const b of ui.przyciski) if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) { dzwieki.klik(); akcja(b.akcja); return; }
});

/* == rysowanie == */
function rysuj(alfa) {
  const wyg = wygladAreny();
  c.save();
  const [sx, sy] = efekty.przesuniecie();
  c.translate(sx, sy);
  c.drawImage(tloAreny(wyg), 0, 0, SZER, WYS);
  pogodaRuch.rysujTlo(c, wyg);
  const stan = maszyna.stan;
  if (!wczytano) { ekranWczytywania(); c.restore(); return; }
  if (stan === 'START') {
    pogodaRuch.rysujPrzod(c, wyg);
    c.restore();
    ui.menu = menuWidoczne();
    rysujStart(c, ui, obrazy, czasAnim, etykietaPogody());
    return;
  }
  const gx = lerp(poprzX.g, runda.gracz.x, alfa), wx = lerp(poprzX.w, runda.wrog.x, alfa);
  if (lekcja && lekcja.zwoj) rysujZwoj(lekcja.zwoj.x);
  const wynik = runda.faza === 'koniec' ? runda.wynik : null;
  rysujWroga(c, obrazy, runda.wrog, wx, czasAnim, wynik, hud.blyskWrog > 0 ? 0.5 * hud.blyskWrog / 0.12 : 0, runda.wzmocnienieWroga);
  rysujGracza(c, obrazy, runda.gracz, gx, czasAnim, wynik, hud.blyskGracz > 0 ? 0.5 * hud.blyskGracz / 0.12 : 0);
  rysujLukCiosu(c, runda.wrog, wx, '#B58CFF');
  rysujLukCiosu(c, runda.gracz, gx, KOLOR.zloto);
  efekty.rysuj(c);
  pogodaRuch.rysujPrzod(c, wyg);
  c.restore();
  const infoLekcji = lekcja ? { zwojNaArenie: !!lekcja.zwoj, moznaPodniesc: lekcja.moznaPodniesc(runda.gracz), doZwoju: lekcja.doZwoju, combo: runda.combo, comboMax: LEKCJA.comboDoZwoju, wzmocnienie: runda.wzmocnienieWroga, koniecZadan: !lekcja.kolejka.length } : null;
  // na ekranie wyniku HUD znika, gdy nakładka jest już w pełni widoczna (nie prześwitują paski ani "0 HP")
  if (stan !== 'WYNIK' || czasWyniku < 1.1) hud.rysuj(c, runda, etykietaPogody(), pogodaOk(), ui.skala, stan === 'WYNIK' ? null : infoLekcji, dzwieki.mute);
  if (stan === 'PAUZA') rysujPauze(c, ui, obrazy);
  if (stan === 'PYTANIE') panel.rysuj(c, mysz);
  if (stan === 'WYNIK') rysujWynik(c, ui, obrazy, runda, czasWyniku, lekcja);
}

function rysujZwoj(x) {
  const y = ARENA.ziemia - 40 + Math.sin(czasAnim * 4) * 8;
  c.save(); c.translate(x, y);
  const g = c.createRadialGradient(0, 0, 4, 0, 0, 70); g.addColorStop(0, 'rgba(255,224,120,0.85)'); g.addColorStop(1, 'rgba(255,224,120,0)');
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, 70, 0, 7); c.fill();
  c.fillStyle = '#F6E7C1'; rr(c, -34, -20, 68, 40, 6); c.fill(); c.strokeStyle = KOLOR.granat; c.lineWidth = 3; c.stroke();
  c.fillStyle = '#C9A46A'; for (const dx of [-38, 38]) { rr(c, dx - 7, -26, 14, 52, 6); c.fill(); c.stroke(); }
  tekst(c, 'x²', 0, 1, 22, '900', KOLOR.granat);
  c.restore();
}

function ekranWczytywania() {
  c.fillStyle = 'rgba(14,20,40,0.8)'; c.fillRect(0, 0, SZER, WYS);
  tekstKontur(c, 'Wczytywanie...', SZER / 2, WYS / 2, 48, '900', KOLOR.pergamin, KOLOR.noc, 10);
}

/* == pętla == */
let akumulator = 0, poprz = performance.now();
function klatka(t) {
  const dt = Math.min(0.1, (t - poprz) / 1000); poprz = t;
  if (!RECZNY) {
    akumulator += dt;
    while (akumulator >= KROK_S) { krok(KROK_S); akumulator -= KROK_S; }
  }
  rysuj(RECZNY ? 1 : akumulator / KROK_S);
  requestAnimationFrame(klatka);
}

/* == start == */
async function start() {
  const [ludziki, json] = await Promise.all([
    wczytajLudziki(),
    fetch('assets/questions.json').then(r => r.ok ? r.json() : { zadania: [] }).catch(() => ({ zadania: [] }))
  ]);
  obrazy = ludziki;
  zadaniaWszystkie = przygotujZadania(json);
  for (const s of [1, 2, 3, 4]) ui.liczbaZadan[s] = zadaniaWszystkie.filter(z => z.swiat === s).length;
  wczytano = true;
  odswiezPogode();
}
start();
requestAnimationFrame(klatka);

/* == hak testowy (odczyt stanu; krok tylko w trybie ?krok=manual) == */
window.__gra = Object.freeze({
  get stan() { return maszyna.stan; },
  get wczytano() { return wczytano; },
  get ekranMenu() { return ui.ekran; },
  get ustawienia() { return { poziom: ui.poziom, trybPogody: ui.trybPogody, wybor: ui.wybor, menu: menuWidoczne().map(m => m.id), projektor: ui.projektor }; },
  get tryb() { return ui.tryb; },
  get runda() {
    const g = runda.gracz, w = runda.wrog;
    return { faza: runda.faza, wynik: runda.wynik, powod: runda.powod, czas: runda.czas, nr: licznikRund,
      gracz: { x: g.x, y: g.y, hp: g.hp, przerwa: g.przerwa, blok: g.blok, rozbieg: g.rozbieg },
      wrog: { x: w.x, y: w.y, hp: w.hp, przerwa: w.przerwa, blok: w.blok, rozbieg: w.rozbieg },
      wzmocnienie: runda.wzmocnienieWroga, combo: runda.combo, statystyki: runda.statystyki() };
  },
  get wyglad() { return wygladAreny(); },
  get pogoda() { return { tryb: ui.trybPogody, wynik: pogoda.wynik ? { ...pogoda.wynik } : null, trwa: pogoda.trwa, etykieta: etykietaPogody() }; },
  get lekcja() { return lekcja ? { zwoj: lekcja.zwoj ? { ...lekcja.zwoj } : null, doZwoju: lekcja.doZwoju, wyniki: lekcja.wyniki.map(w => ({ ...w })), biezace: lekcja.biezace ? { id: lekcja.biezace.id, typ: lekcja.biezace.typ, poprawna: lekcja.biezace.poprawna } : null, pozostalo: lekcja.kolejka.length, lista: lekcja.tekstDoSchowka() } : null; },
  get panel() { return panel.widoczny ? { id: panel.zadanie.id, typ: panel.zadanie.typ, wynik: panel.wynik } : null; },
  get liczbaZadan() { return zadaniaWszystkie.length; },
  luminancjaTla(wyglad) { return sredniaLuminancja(wyglad); },
  krok(n = 1) { if (!RECZNY) return false; for (let i = 0; i < n; i++) krok(KROK_S); return true; }
});
