/* HUD rundy: dwa paski zdrowia (różna jasność i wzór), zegar, etykieta pogody, podpowiedzi. */
import { SZER, WYS, KOLOR, WALKA, POSTACIE } from '../config.js';
import { rr, tekst, tekstKontur, nowyCanvas, clamp } from './util.js';

let _wzorGracz = null, _wzorWrog = null;
function wzory(c) {
  if (!_wzorGracz) {
    const a = nowyCanvas(24, 24), ca = a.getContext('2d');
    ca.fillStyle = KOLOR.hpGracz; ca.fillRect(0, 0, 24, 24);
    ca.strokeStyle = 'rgba(255,255,255,0.55)'; ca.lineWidth = 5;
    ca.beginPath(); ca.moveTo(-6, 30); ca.lineTo(30, -6); ca.moveTo(-18, 18); ca.lineTo(18, -18); ca.moveTo(6, 42); ca.lineTo(42, 6); ca.stroke();
    _wzorGracz = c.createPattern(a, 'repeat');
    const b = nowyCanvas(16, 16), cb = b.getContext('2d');
    cb.fillStyle = KOLOR.hpWrog; cb.fillRect(0, 0, 16, 16);
    cb.fillStyle = 'rgba(0,0,0,0.35)'; cb.beginPath(); cb.arc(4, 4, 2.5, 0, 7); cb.arc(12, 12, 2.5, 0, 7); cb.fill();
    _wzorWrog = c.createPattern(b, 'repeat');
  }
  return [_wzorGracz, _wzorWrog];
}

export class Hud {
  constructor() { this.reset(); }
  reset() { this.pokazGracz = WALKA.hp; this.pokazWrog = WALKA.hp; }

  krok(dt, runda) {
    // "ubytek" goni prawdziwe HP (efekt odjętego paska)
    const k = (pok, hp) => pok > hp ? Math.max(hp, pok - 60 * dt) : hp;
    this.pokazGracz = k(this.pokazGracz, runda.gracz.hp);
    this.pokazWrog = k(this.pokazWrog, runda.wrog.hp);
  }

  rysuj(c, runda, etykietaPogody, pogodaOk, skala = 1, lekcja = null, wyciszone = false) {
    const [wg, ww] = wzory(c);
    this._pasek(c, 40, 30, 480, runda.gracz.hp, this.pokazGracz, wg, POSTACIE.gracz.nazwa, false, skala);
    this._pasek(c, SZER - 520, 30, 480, runda.wrog.hp, this.pokazWrog, ww, POSTACIE.wrog.nazwa, true, skala);

    // zegar
    const cx = SZER / 2, cy = 58;
    c.fillStyle = KOLOR.noc; c.beginPath(); c.arc(cx, cy, 46, 0, 7); c.fill();
    c.lineWidth = 5; c.strokeStyle = KOLOR.pergamin; c.stroke();
    const sek = Math.ceil(runda.czas);
    tekstKontur(c, String(sek), cx, cy + 2, 46, '900', sek <= 10 ? KOLOR.zloto : KOLOR.pergamin, null, 0);

    // etykieta pogody (miasto + warunek)
    let rozm = Math.round(20 * skala);
    c.font = '800 ' + rozm + 'px Nunito, sans-serif';
    while (c.measureText(etykietaPogody).width > 690 && rozm > 12) { rozm--; c.font = '800 ' + rozm + 'px Nunito, sans-serif'; }
    const w = Math.min(760, c.measureText(etykietaPogody).width + 70);
    rr(c, cx - w / 2, 112, w, 38 * skala, 19 * skala);
    c.fillStyle = pogodaOk ? 'rgba(26,34,56,0.82)' : 'rgba(253,246,227,0.92)'; c.fill();
    c.lineWidth = 2; c.strokeStyle = pogodaOk ? KOLOR.pergamin : KOLOR.granat; c.stroke();
    ikonaPogody(c, cx - w / 2 + 24, 112 + 19 * skala, etykietaPogody, pogodaOk);
    tekst(c, etykietaPogody, cx + 14, 112 + 19 * skala + 1, rozm, '800', pogodaOk ? KOLOR.pergamin : KOLOR.granat);

    if (lekcja) this._lekcja(c, lekcja, skala);
    tekst(c, 'Esc pauza   M dźwięk: ' + (wyciszone ? 'wył.' : 'wł.'), SZER - 24, WYS - 18, Math.round(16 * skala), '700', 'rgba(253,246,227,0.9)', 'right');
    if (wyciszone) ikonaWyciszenia(c, SZER - 40, WYS - 52);
  }

  _pasek(c, x, y, w, hp, pokaz, wzor, nazwa, prawy, skala) {
    const h = 34;
    rr(c, x - 4, y - 4, w + 8, h + 8, 12); c.fillStyle = KOLOR.noc; c.fill();
    c.lineWidth = 3; c.strokeStyle = KOLOR.pergamin; c.stroke();
    rr(c, x, y, w, h, 9); c.fillStyle = KOLOR.hpTlo; c.fill();
    const ub = clamp(pokaz / WALKA.hp, 0, 1) * w, cal = clamp(hp / WALKA.hp, 0, 1) * w;
    c.save(); rr(c, x, y, w, h, 9); c.clip();
    c.fillStyle = KOLOR.hpUbytek;
    if (prawy) c.fillRect(x + w - ub, y, ub, h); else c.fillRect(x, y, ub, h);
    c.fillStyle = wzor;
    if (prawy) c.fillRect(x + w - cal, y, cal, h); else c.fillRect(x, y, cal, h);
    c.restore();
    const ny = y + h + 22;
    tekstKontur(c, nazwa, prawy ? x + w : x, ny, Math.round(22 * skala), '900', KOLOR.pergamin, KOLOR.noc, 6, prawy ? 'right' : 'left');
    tekstKontur(c, Math.ceil(hp) + ' HP', prawy ? x : x + w, ny, Math.round(22 * skala), '900', prawy ? '#CDB6F0' : KOLOR.hpGracz, KOLOR.noc, 6, prawy ? 'left' : 'right');
  }

  _lekcja(c, l, skala) {
    const y = 176;
    let t;
    if (l.zwojNaArenie) t = l.moznaPodniesc ? 'Wciśnij Enter, żeby otworzyć zwój!' : 'Zwój z zadaniem na arenie! Podejdź do niego.';
    else if (l.koniecZadan) t = 'Wszystkie wybrane zadania rozwiązane!';
    else t = 'Następny zwój za ' + Math.ceil(l.doZwoju) + ' s   |   seria trafień ' + l.combo + '/' + l.comboMax;
    c.font = '800 ' + Math.round(19 * skala) + 'px Nunito, sans-serif';
    const w = c.measureText(t).width + 40;
    rr(c, SZER / 2 - w / 2, y, w, 34 * skala, 17 * skala);
    c.fillStyle = l.zwojNaArenie ? KOLOR.zloto : 'rgba(26,34,56,0.8)'; c.fill();
    tekst(c, t, SZER / 2, y + 17 * skala + 1, Math.round(19 * skala), '800', l.zwojNaArenie ? KOLOR.noc : KOLOR.pergamin);
    if (l.wzmocnienie > 0) tekstKontur(c, 'SESJA WZMOCNIONA ' + Math.ceil(l.wzmocnienie) + ' s', SZER - 280, 176 + 17, Math.round(20 * skala), '900', '#E2CCFF', KOLOR.noc, 6);
  }
}

/** Głośnik przekreślony: dźwięk wyłączony. */
export function ikonaWyciszenia(c, x, y) {
  c.save(); c.translate(x, y);
  c.fillStyle = KOLOR.pergamin;
  c.beginPath(); c.moveTo(-14, -6); c.lineTo(-6, -6); c.lineTo(4, -15); c.lineTo(4, 15); c.lineTo(-6, 6); c.lineTo(-14, 6); c.closePath(); c.fill();
  c.strokeStyle = KOLOR.pergamin; c.lineWidth = 3; c.lineCap = 'round';
  c.beginPath(); c.moveTo(9, -8); c.lineTo(19, 8); c.moveTo(19, -8); c.lineTo(9, 8); c.stroke();
  c.restore();
}

/** Mała ikona pogody: słońce, chmura z kroplami albo wykrzyknik (brak danych). */
export function ikonaPogody(c, x, y, opis, ok) {
  c.save(); c.translate(x, y);
  if (!ok) {
    c.fillStyle = KOLOR.granat; c.beginPath(); c.arc(0, 0, 11, 0, 7); c.fill();
    tekst(c, '!', 0, 1, 16, '900', KOLOR.pergamin);
  } else if (/deszcz|mżawka|ulewa|burza|śnieg|opady/.test(opis)) {
    c.fillStyle = '#C9D6EE'; c.beginPath(); c.arc(-4, -3, 7, 0, 7); c.arc(5, -4, 8, 0, 7); c.arc(10, 1, 5, 0, 7); c.fill(); c.fillRect(-8, -2, 20, 7);
    c.strokeStyle = '#8FB4F0'; c.lineWidth = 2.5; c.beginPath();
    for (const dx of [-5, 2, 9]) { c.moveTo(dx, 7); c.lineTo(dx - 2, 13); } c.stroke();
  } else {
    c.fillStyle = KOLOR.zloto; c.beginPath(); c.arc(0, 0, 7, 0, 7); c.fill();
    c.strokeStyle = KOLOR.zloto; c.lineWidth = 2.5; c.beginPath();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; c.moveTo(Math.cos(a) * 10, Math.sin(a) * 10); c.lineTo(Math.cos(a) * 14, Math.sin(a) * 14); } c.stroke();
  }
  c.restore();
}
