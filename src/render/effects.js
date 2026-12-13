/* Efekty: iskry, liczby obrażeń, wstrząs ekranu, hit-stop, napisy, konfetti. */
import { SZER, WYS, KOLOR } from '../config.js';
import { tekstKontur, easeOutBack, clamp, gwiazdka } from './util.js';

export class Efekty {
  constructor() { this.wyczysc(); }

  wyczysc() {
    this.czastki = [];
    this.liczby = [];
    this.napis = null;
    this.wstrzas = 0;
    this.hitStop = 0;
    this.konfetti = [];
    this.pociski = [];
  }

  trafienie(x, y, dmg, zablokowany, kolor) {
    const n = zablokowany ? 10 : 18;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = 160 + Math.random() * 360;
      this.czastki.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, t: 0, max: 0.35 + Math.random() * 0.25, r: zablokowany ? 3 : 4 + Math.random() * 3, kolor: zablokowany ? '#FDF6E3' : kolor, gwiazda: !zablokowany && i % 4 === 0 });
    }
    this.liczby.push({ x: x + (Math.random() - 0.5) * 30, y: y - 110, t: 0, tekst: (zablokowany ? 'BLOK -' : '-') + dmg, zablokowany });
    this.wstrzas = Math.max(this.wstrzas, zablokowany ? 0.08 : 0.16);
    this.hitStop = 0.06;
  }

  /** Pocisk super ciosu: wirujący shuriken lecący od gracza do rywala. */
  shuriken(x0, y0, x1, y1) { this.pociski.push({ x0, y0, x1, y1, t: 0, max: 0.28 }); }

  liczba(x, y, tekst, zablokowany = false) { this.liczby.push({ x, y, t: 0, tekst, zablokowany }); }

  pokazNapis(tekst, czas = 1.0, podtytul = '') { this.napis = { tekst, podtytul, t: 0, max: czas }; }

  konfettiStart() {
    const kolory = [KOLOR.zloto, KOLOR.pergamin, '#5B7DB1', '#F39C12', '#4B2A7B'];
    for (let i = 0; i < 140; i++) this.konfetti.push({ x: Math.random() * SZER, y: -20 - Math.random() * 300, vy: 160 + Math.random() * 220, vx: (Math.random() - 0.5) * 80, r: Math.random() * 6, kolor: kolory[i % kolory.length], kat: Math.random() * 6, w: 6 + Math.random() * 6 });
  }

  krok(dt) {
    for (const p of this.czastki) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 900 * dt; }
    this.czastki = this.czastki.filter(p => p.t < p.max);
    for (const p of this.pociski) p.t += dt;
    this.pociski = this.pociski.filter(p => p.t < p.max + 0.15);
    for (const l of this.liczby) l.t += dt;
    this.liczby = this.liczby.filter(l => l.t < 0.9);
    if (this.napis) { this.napis.t += dt; if (this.napis.t > this.napis.max) this.napis = null; }
    this.wstrzas = Math.max(0, this.wstrzas - dt);
    for (const k of this.konfetti) { k.y += k.vy * dt; k.x += k.vx * dt; k.kat += dt * 6; }
    this.konfetti = this.konfetti.filter(k => k.y < WYS + 30);
  }

  przesuniecie() {
    if (this.wstrzas <= 0) return [0, 0];
    const s = this.wstrzas * 60;
    return [(Math.random() - 0.5) * s, (Math.random() - 0.5) * s];
  }

  rysuj(c) {
    for (const p of this.czastki) {
      const a = 1 - p.t / p.max;
      c.globalAlpha = clamp(a, 0, 1);
      if (p.gwiazda) gwiazdka(c, p.x, p.y, p.r * 2, p.kolor, false);
      else { c.fillStyle = p.kolor; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill(); }
    }
    c.globalAlpha = 1;
    for (const l of this.liczby) {
      const a = 1 - l.t / 0.9;
      c.globalAlpha = clamp(a * 1.5, 0, 1);
      const s = l.t < 0.12 ? 1 + (0.12 - l.t) * 4 : 1;
      tekstKontur(c, l.tekst, l.x, l.y - l.t * 70, Math.round((l.zablokowany ? 26 : 38) * s), '900', l.zablokowany ? KOLOR.pergamin : '#FFFFFF', KOLOR.noc, 7);
    }
    c.globalAlpha = 1;
    for (const p of this.pociski) {
      const t = Math.min(1, p.t / p.max), x = p.x0 + (p.x1 - p.x0) * t, y = p.y0 + (p.y1 - p.y0) * t - Math.sin(t * Math.PI) * 40;
      c.save(); c.translate(x, y); c.rotate(p.t * 30);
      c.fillStyle = '#D8DEE9'; c.strokeStyle = KOLOR.noc; c.lineWidth = 3;
      c.beginPath();
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 9 : 26; i ? c.lineTo(Math.cos(a) * r, Math.sin(a) * r) : c.moveTo(r, 0); }
      c.closePath(); c.fill(); c.stroke();
      c.fillStyle = KOLOR.noc; c.beginPath(); c.arc(0, 0, 4, 0, 7); c.fill();
      c.restore();
    }
    for (const k of this.konfetti) {
      c.save(); c.translate(k.x, k.y); c.rotate(k.kat); c.fillStyle = k.kolor; c.fillRect(-k.w / 2, -3, k.w, 6); c.restore();
    }
    if (this.napis) {
      const n = this.napis;
      const t = clamp(n.t / 0.35, 0, 1);
      const zanik = n.t > n.max - 0.25 ? (n.max - n.t) / 0.25 : 1;
      c.globalAlpha = clamp(zanik, 0, 1);
      const s = easeOutBack(t);
      c.save(); c.translate(SZER / 2, WYS / 2 - 60); c.scale(s, s);
      tekstKontur(c, n.tekst, 0, 0, 104, '900', KOLOR.zloto, KOLOR.noc, 16);
      if (n.podtytul) tekstKontur(c, n.podtytul, 0, 74, 36, '900', KOLOR.pergamin, KOLOR.noc, 8);
      c.restore();
      c.globalAlpha = 1;
    }
  }
}
