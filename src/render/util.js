/* Narzędzia rysowania (część przeniesiona z oryginalnej gry: rr, tekstKontur, jasniej, ciemniej, gwiazdka). */
import { FONT, KOLOR } from '../config.js';

export const clamp = (v, a, b) => v < a ? a : (v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const easeOut = t => 1 - Math.pow(1 - t, 3);
export const easeInOut = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
export const easeOutBack = t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };

/** Zaokrąglony prostokąt (ścieżka). */
export function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

/** Tekst z konturem. skala = mnożnik trybu projektora. */
export function tekstKontur(c, s, x, y, rozmiar, waga, kolor, kontur, gr, wyr = 'center') {
  c.font = waga + ' ' + rozmiar + 'px ' + FONT;
  c.textAlign = wyr; c.textBaseline = 'middle';
  if (kontur) { c.lineJoin = 'round'; c.lineWidth = gr; c.strokeStyle = kontur; c.strokeText(s, x, y); }
  c.fillStyle = kolor; c.fillText(s, x, y);
}

export function tekst(c, s, x, y, rozmiar, waga, kolor, wyr = 'center', baza = 'middle') {
  c.font = waga + ' ' + rozmiar + 'px ' + FONT;
  c.textAlign = wyr; c.textBaseline = baza;
  c.fillStyle = kolor; c.fillText(s, x, y);
}

const _cache = {};
export function jasniej(hex, proc) {
  const k = hex + 'j' + proc;
  if (_cache[k]) return _cache[k];
  const n = parseInt(hex.slice(1), 16);
  const f = v => clamp(Math.round(v + (255 - v) * proc), 0, 255);
  return _cache[k] = 'rgb(' + f(n >> 16 & 255) + ',' + f(n >> 8 & 255) + ',' + f(n & 255) + ')';
}
export function ciemniej(hex, proc) {
  const k = hex + 'd' + proc;
  if (_cache[k]) return _cache[k];
  const n = parseInt(hex.slice(1), 16);
  const f = v => clamp(Math.round(v * (1 - proc)), 0, 255);
  return _cache[k] = 'rgb(' + f(n >> 16 & 255) + ',' + f(n >> 8 & 255) + ',' + f(n & 255) + ')';
}

export function gwiazdka(c, x, y, r, kolor, pusta) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const kat = -Math.PI / 2 + i * Math.PI / 5;
    const r2 = i % 2 === 0 ? r : r * 0.45;
    const px = x + Math.cos(kat) * r2, py = y + Math.sin(kat) * r2;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath();
  if (pusta) { c.strokeStyle = kolor; c.lineWidth = 3; c.stroke(); }
  else { c.fillStyle = kolor; c.fill(); c.strokeStyle = KOLOR.granat; c.lineWidth = 2; c.stroke(); }
}

/** Ikona ptaszka (dobrze) i krzyżyka (źle) - kształt niesie znaczenie, nie tylko kolor. */
export function ptaszek(c, x, y, r, kolor, gr = 6) {
  c.save(); c.strokeStyle = kolor; c.lineWidth = gr; c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(x - r, y); c.lineTo(x - r * 0.3, y + r * 0.7); c.lineTo(x + r, y - r * 0.7); c.stroke(); c.restore();
}
export function krzyzyk(c, x, y, r, kolor, gr = 6) {
  c.save(); c.strokeStyle = kolor; c.lineWidth = gr; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - r, y - r); c.lineTo(x + r, y + r); c.moveTo(x + r, y - r); c.lineTo(x - r, y + r); c.stroke(); c.restore();
}

export function nowyCanvas(w, h) {
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h);
  const c = document.createElement('canvas'); c.width = w; c.height = h; return c;
}

/** Biała sylwetka sprite'a do błysku po trafieniu (cache). */
const _sylwetki = new WeakMap();
export function sylwetka(im, kolor = '#FFFFFF') {
  let m = _sylwetki.get(im);
  if (!m) { m = {}; _sylwetki.set(im, m); }
  if (m[kolor]) return m[kolor];
  const cv = nowyCanvas(im.width, im.height);
  const c = cv.getContext('2d');
  c.drawImage(im, 0, 0);
  c.globalCompositeOperation = 'source-in';
  c.fillStyle = kolor; c.fillRect(0, 0, im.width, im.height);
  return m[kolor] = cv;
}

/** Względna luminancja koloru #RRGGBB (WCAG). */
export function luminancja(hex) {
  const n = parseInt(hex.slice(1), 16);
  const kan = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  return 0.2126 * kan(n >> 16 & 255) + 0.7152 * kan(n >> 8 & 255) + 0.0722 * kan(n & 255);
}
export function kontrast(a, b) {
  const la = luminancja(a), lb = luminancja(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}
