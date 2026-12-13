/* Panel zadania przeniesiony z modułu [9] oryginalnej gry (ten sam układ 1040x620, te same typy
   i klawisze: ABCD, ABCDE, PF2, LUKI2, TN_ABC). Zmiana: P/TAK i F/NIE różnią się jasnością i ikoną,
   a nie parą zielony/czerwony. Po złej odpowiedzi panel pokazuje poprawną przez 3 s. */
import { SZER, WYS, KOLOR, LEKCJA } from './config.js';
import { rr, tekstKontur, tekst, jasniej, ciemniej, easeOut, clamp, ptaszek, krzyzyk } from './render/util.js';
import { czyPoprawna, tekstOdpowiedzi, NAZWY_SWIATOW } from './questions.js';

const PANEL = { W: 1040, H: 620, X: (SZER - 1040) / 2, Y: (WYS - 620) / 2 };
const JASNY = { tlo: KOLOR.pergamin, tekst: KOLOR.granat };
const CIEMNY = { tlo: KOLOR.dobrze, tekst: '#FFFFFF' };

export class Panel {
  constructor() { this.widoczny = false; this.przyciski = []; }

  otworz(zadanie, obraz, naglowek) {
    this.zadanie = zadanie; this.obraz = obraz; this.naglowek = naglowek;
    this.wybory = [null, null]; this.wyborLitera = null; this.aktywnyRzad = 0;
    this.widoczny = true; this.wjazd = 0; this.wynik = null; this.czasWyniku = 0; this.trzesienie = 0;
    this._zbuduj();
  }

  zamknij() { this.widoczny = false; this.zadanie = null; }

  _zbuduj() {
    const z = this.zadanie, P = this.przyciski; P.length = 0;
    const cx = SZER / 2, yBtn = PANEL.Y + PANEL.H - 96, y1 = PANEL.Y + PANEL.H - 172, y2 = PANEL.Y + PANEL.H - 84;
    if (z.typ === 'ABCD' || z.typ === 'ABCDE') {
      const L = z.typ === 'ABCD' ? ['A', 'B', 'C', 'D'] : ['A', 'B', 'C', 'D', 'E'];
      const w = z.typ === 'ABCD' ? 220 : 180, o = z.typ === 'ABCD' ? 24 : 18, cal = L.length * w + (L.length - 1) * o;
      L.forEach((l, i) => P.push({ x: cx - cal / 2 + i * (w + o), y: yBtn - 36, w, h: 72, etyk: l, kolor: KOLOR.litery[l], wartosc: l, rzad: -1, klawisze: [l.toLowerCase(), String(i + 1)] }));
      this.etykietyRzedow = null;
    } else if (z.typ === 'PF2') {
      [0, 1].forEach(r => {
        const y = (r === 0 ? y1 : y2) - 36;
        P.push({ x: cx - 128, y, w: 120, h: 72, etyk: 'P', styl: CIEMNY, ikona: 'ok', wartosc: 'P', rzad: r, klawisze: [] });
        P.push({ x: cx + 8, y, w: 120, h: 72, etyk: 'F', styl: JASNY, ikona: 'x', wartosc: 'F', rzad: r, klawisze: [] });
      });
      this.etykietyRzedow = ['Zdanie 1:', 'Zdanie 2:'];
    } else if (z.typ === 'LUKI2') {
      const y = y1 - 36, yy = y2 - 36;
      P.push({ x: cx - 168, y, w: 160, h: 72, etyk: 'A', kolor: KOLOR.litery.A, wartosc: 'A', rzad: 0, klawisze: ['a', '1'] });
      P.push({ x: cx + 8, y, w: 160, h: 72, etyk: 'B', kolor: KOLOR.litery.B, wartosc: 'B', rzad: 0, klawisze: ['b', '2'] });
      P.push({ x: cx - 168, y: yy, w: 160, h: 72, etyk: 'C', kolor: KOLOR.litery.C, wartosc: 'C', rzad: 1, klawisze: ['c', '3'] });
      P.push({ x: cx + 8, y: yy, w: 160, h: 72, etyk: 'D', kolor: KOLOR.litery.D, wartosc: 'D', rzad: 1, klawisze: ['d', '4'] });
      this.etykietyRzedow = ['Luka I:', 'Luka II:'];
    } else if (z.typ === 'TN_ABC') {
      const y = y1 - 36, yy = y2 - 36;
      P.push({ x: cx - 212, y, w: 200, h: 72, etyk: 'TAK', styl: CIEMNY, ikona: 'ok', wartosc: 'TAK', rzad: 0, klawisze: ['t'] });
      P.push({ x: cx + 12, y, w: 200, h: 72, etyk: 'NIE', styl: JASNY, ikona: 'x', wartosc: 'NIE', rzad: 0, klawisze: ['n'] });
      ['A', 'B', 'C'].forEach((l, i) => P.push({ x: cx - 256 + i * 176, y: yy, w: 160, h: 72, etyk: l, kolor: KOLOR.litery[l], wartosc: l, rzad: 1, klawisze: [l.toLowerCase()] }));
      this.etykietyRzedow = ['Odpowiedź:', 'Uzasadnienie:'];
    }
  }

  /** Wybór przycisku; 'commit' gdy odpowiedź kompletna. */
  wybierz(b) {
    if (!b || this.wynik || !this.zadanie) return null;
    const z = this.zadanie;
    if (z.typ === 'ABCD' || z.typ === 'ABCDE') { this.wyborLitera = b.wartosc; return 'commit'; }
    this.wybory[b.rzad] = b.wartosc;
    if (z.typ === 'PF2' && b.rzad === 0) this.aktywnyRzad = 1;
    return (this.wybory[0] !== null && this.wybory[1] !== null) ? 'commit' : 'wybrano';
  }

  klawisz(k) {
    if (this.wynik || !this.zadanie) return null;
    if (this.zadanie.typ === 'PF2') {
      if (k === 'arrowup') { this.aktywnyRzad = 0; return 'wybrano'; }
      if (k === 'arrowdown') { this.aktywnyRzad = 1; return 'wybrano'; }
      if (k === 'p' || k === 'f') return this.wybierz(this.przyciski.find(b => b.rzad === this.aktywnyRzad && b.wartosc === k.toUpperCase()));
      return null;
    }
    for (const b of this.przyciski) if (b.klawisze.includes(k)) return this.wybierz(b);
    return null;
  }

  klik(mx, my) {
    if (!this.widoczny || this.wynik || this.wjazd < 1) return null;
    for (const b of this.przyciski) if (mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) return this.wybierz(b);
    return null;
  }

  odpowiedz() {
    const z = this.zadanie;
    return (z.typ === 'ABCD' || z.typ === 'ABCDE') ? this.wyborLitera : [this.wybory[0], this.wybory[1]];
  }

  /** Sprawdza bieżącą odpowiedź kluczem z pliku i uruchamia informację zwrotną. */
  sprawdz() {
    const ok = czyPoprawna(this.zadanie, this.odpowiedz());
    this.wynik = ok ? 'dobrze' : 'zle';
    this.czasWyniku = ok ? LEKCJA.pokazDobrzeS : LEKCJA.pokazOdpowiedziS;
    if (!ok) this.trzesienie = 0.3;
    return ok;
  }

  /** Zwraca 'koniec', gdy minął czas pokazywania wyniku. */
  krok(dt) {
    if (!this.widoczny) return null;
    this.wjazd = clamp(this.wjazd + dt / 0.35, 0, 1);
    this.trzesienie = Math.max(0, this.trzesienie - dt);
    if (this.wynik) { this.czasWyniku -= dt; if (this.czasWyniku <= 0) return 'koniec'; }
    return null;
  }

  _poprawnyPrzycisk(b) {
    const p = this.zadanie.poprawna;
    return Array.isArray(p) ? p[b.rzad] === b.wartosc : p === b.wartosc;
  }

  rysuj(c, mysz = {}) {
    if (!this.widoczny || !this.zadanie) return;
    c.fillStyle = 'rgba(10,14,30,0.55)'; c.fillRect(0, 0, SZER, WYS);
    const t = easeOut(this.wjazd);
    const dx = this.trzesienie > 0 ? Math.sin(this.trzesienie * 70) * 8 : 0;
    c.save(); c.translate(dx, (1 - t) * (WYS - PANEL.Y));
    c.save(); c.shadowColor = 'rgba(0,0,0,0.35)'; c.shadowBlur = 18; c.shadowOffsetY = 12;
    rr(c, PANEL.X, PANEL.Y, PANEL.W, PANEL.H, 24); c.fillStyle = KOLOR.pergamin; c.fill(); c.restore();
    rr(c, PANEL.X, PANEL.Y, PANEL.W, PANEL.H, 24); c.lineWidth = 6; c.strokeStyle = KOLOR.granat; c.stroke();
    if (!this.wynik) tekst(c, this.naglowek, PANEL.X + 28, PANEL.Y + 30, 24, '700', KOLOR.granat, 'left');
    if (!this.wynik) tekst(c, (NAZWY_SWIATOW[this.zadanie.swiat] || '') + '  |  zadanie ' + this.zadanie.id, PANEL.X + PANEL.W - 28, PANEL.Y + 30, 20, '700', KOLOR.niebieski, 'right');
    c.strokeStyle = 'rgba(44,62,107,0.25)'; c.lineWidth = 2; c.beginPath(); c.moveTo(PANEL.X + 20, PANEL.Y + 50); c.lineTo(PANEL.X + PANEL.W - 20, PANEL.Y + 50); c.stroke();

    const im = this.obraz, oy = PANEL.Y + 58, dwu = this.etykietyRzedow !== null, maxH = dwu ? 335 : 400;
    if (im && im.width) {
      const sk = Math.min(980 / im.width, maxH / im.height, 1.35), w = im.width * sk, h = im.height * sk;
      const ix = SZER / 2 - w / 2, iy = oy + (maxH - h) / 2;
      rr(c, ix - 12, iy - 12, w + 24, h + 24, 12); c.fillStyle = '#FFFFFF'; c.fill(); c.strokeStyle = 'rgba(44,62,107,0.2)'; c.lineWidth = 2; c.stroke();
      c.drawImage(im, ix, iy, w, h);
    } else tekst(c, 'Nie udało się wczytać obrazka zadania ' + this.zadanie.id, SZER / 2, oy + 200, 28, '700', KOLOR.granat);

    if (dwu) {
      const xE = this.przyciski[0].x - 24, y1 = this.przyciski[0].y + 36, drugi = this.przyciski.find(b => b.rzad === 1);
      tekst(c, this.etykietyRzedow[0], xE, y1, 28, '700', KOLOR.granat, 'right');
      if (drugi) tekst(c, this.etykietyRzedow[1], xE, drugi.y + 36, 28, '700', KOLOR.granat, 'right');
      if (this.zadanie.typ === 'PF2' && !this.wynik) {
        const ya = this.aktywnyRzad === 0 ? y1 : drugi.y + 36;
        c.fillStyle = KOLOR.akcent; c.beginPath(); c.moveTo(PANEL.X + 30, ya - 12); c.lineTo(PANEL.X + 30, ya + 12); c.lineTo(PANEL.X + 52, ya); c.closePath(); c.fill();
      }
    }

    for (const b of this.przyciski) {
      const wyb = b.rzad === -1 ? this.wyborLitera === b.wartosc : this.wybory[b.rzad] === b.wartosc;
      const hover = !this.wynik && mysz.x >= b.x && mysz.x <= b.x + b.w && mysz.y >= b.y && mysz.y <= b.y + b.h;
      const poprawny = this.wynik === 'zle' && this._poprawnyPrzycisk(b);
      c.save(); c.translate(b.x + b.w / 2, b.y + b.h / 2); const s = hover ? 1.05 : 1; c.scale(s, s);
      rr(c, -b.w / 2, -b.h / 2, b.w, b.h, 16);
      const baza = b.styl ? b.styl.tlo : b.kolor;
      c.fillStyle = wyb ? ciemniej(baza, 0.18) : (hover ? jasniej(baza, 0.1) : baza); c.fill();
      c.lineWidth = wyb ? 5 : 3; c.strokeStyle = wyb ? KOLOR.noc : 'rgba(44,62,107,0.55)'; c.stroke();
      if (poprawny) { rr(c, -b.w / 2 - 7, -b.h / 2 - 7, b.w + 14, b.h + 14, 20); c.lineWidth = 6; c.strokeStyle = KOLOR.zloto; c.stroke(); }
      const kolT = b.styl ? b.styl.tekst : '#FFFFFF';
      if (b.ikona) {
        tekstKontur(c, b.etyk, -14, 2, 32, '900', kolT, null, 0);
        if (b.ikona === 'ok') ptaszek(c, b.w / 2 - 30, 0, 11, kolT, 5); else krzyzyk(c, b.w / 2 - 30, 0, 9, kolT, 5);
      } else tekstKontur(c, b.etyk, 0, 2, 32, '900', kolT, 'rgba(0,0,0,0.25)', 4);
      c.restore();
    }

    if (this.wynik) {
      const dobrze = this.wynik === 'dobrze';
      const bw = PANEL.W - 24, bx = PANEL.X + 12, by = PANEL.Y + 6;
      rr(c, bx, by, bw, 46, 18); c.fillStyle = dobrze ? KOLOR.dobrze : KOLOR.pergamin; c.fill();
      c.lineWidth = 5; c.strokeStyle = dobrze ? KOLOR.pergamin : KOLOR.granat; c.stroke();
      const kol = dobrze ? '#FFFFFF' : KOLOR.granat;
      if (dobrze) ptaszek(c, bx + 36, by + 23, 13, kol, 6); else krzyzyk(c, bx + 36, by + 23, 11, kol, 6);
      tekst(c, dobrze ? 'DOBRZE! Super cios shurikenem!' : 'Źle. Poprawna odpowiedź: ' + tekstOdpowiedzi(this.zadanie) + ' (zapamiętaj ją)', bx + 64, by + 24, 24, '900', kol, 'left');
    }
    c.restore();
  }
}
