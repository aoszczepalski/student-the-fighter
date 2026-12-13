/* Arena: dziedziniec fikcyjnego Kampusu Ninja w dwóch wyglądach.
   Tło statyczne rysowane raz do płótna pozaekranowego, warstwa ruchoma (deszcz, chmury, błyski) co klatkę.
   Wygląd DESZCZ jest wyraźnie ciemniejszy (test luminancji), a nie tylko w innym kolorze. */
import { SZER, WYS, ARENA, FONT } from '../config.js';
import { nowyCanvas, rr } from './util.js';
import { utworzRng } from '../rng.js';

const PALETY = {
  pogodnie: {
    niebo: ['#5DB6EE', '#BFE6FB', '#EAF7FF'], miasto: '#9CC0DD', miasto2: '#B6D3E8',
    sciana: '#F4E4C1', kolumny: '#FFF6E2', cien: 'rgba(120,90,40,0.16)', dach: '#2C3E6B', okna: '#86B3DD', ramy: '#5B7DB1',
    drzewo: ['#3F9A52', '#5BB868', '#2E7A40'], pien: '#7A4E2C', bruk: ['#E7CC9F', '#D8B886'], fugi: 'rgba(120,85,40,0.25)',
    trawa: '#6FBE5C', lampa: '#2C3E6B', szyld: '#2C3E6B', szyldTekst: '#FDF6E3'
  },
  deszcz: {
    niebo: ['#141D33', '#26344F', '#3A4A66'], miasto: '#222D45', miasto2: '#2B3853',
    sciana: '#6F665E', kolumny: '#857A6E', cien: 'rgba(0,0,0,0.25)', dach: '#141C30', okna: '#F0C063', ramy: '#3A3026',
    drzewo: ['#1F4430', '#2A5A3C', '#173523'], pien: '#3E2A1A', bruk: ['#3C3848', '#332F3E'], fugi: 'rgba(0,0,0,0.35)',
    trawa: '#2C4A33', lampa: '#0E1424', szyld: '#1B2744', szyldTekst: '#E8DCC0'
  }
};

const _cache = {};

/** Statyczne tło areny (cache na wygląd). */
export function tloAreny(wyglad) {
  if (_cache[wyglad]) return _cache[wyglad];
  const cv = nowyCanvas(SZER, WYS);
  const c = cv.getContext('2d');
  const P = PALETY[wyglad] || PALETY.pogodnie;
  const deszcz = wyglad === 'deszcz';
  const rng = utworzRng(42);

  // niebo
  const g = c.createLinearGradient(0, 0, 0, 560);
  g.addColorStop(0, P.niebo[0]); g.addColorStop(0.6, P.niebo[1]); g.addColorStop(1, P.niebo[2]);
  c.fillStyle = g; c.fillRect(0, 0, SZER, WYS);

  if (!deszcz) {
    // słońce z poświatą
    const s = c.createRadialGradient(1090, 120, 10, 1090, 120, 190);
    s.addColorStop(0, 'rgba(255,248,214,1)'); s.addColorStop(0.25, 'rgba(255,236,170,0.9)'); s.addColorStop(1, 'rgba(255,236,170,0)');
    c.fillStyle = s; c.beginPath(); c.arc(1090, 120, 190, 0, 7); c.fill();
    c.fillStyle = '#FFF3C4'; c.beginPath(); c.arc(1090, 120, 54, 0, 7); c.fill();
  } else {
    // ciężkie chmury
    for (let i = 0; i < 26; i++) {
      const x = rng() * SZER, y = 40 + rng() * 170, r = 60 + rng() * 90;
      c.fillStyle = i % 2 ? 'rgba(20,28,48,0.55)' : 'rgba(52,64,92,0.45)';
      c.beginPath(); c.ellipse(x, y, r * 1.6, r * 0.55, 0, 0, 7); c.fill();
    }
  }

  // panorama miasta (fikcyjna, z jedną iglicą)
  c.fillStyle = P.miasto2;
  let x = 0;
  while (x < SZER) { const w = 40 + rng() * 70, h = 60 + rng() * 120; c.fillRect(x, 400 - h, w - 6, h + 60); x += w; }
  c.fillStyle = P.miasto;
  x = -20;
  while (x < SZER) { const w = 50 + rng() * 80, h = 40 + rng() * 90; c.fillRect(x, 430 - h, w - 4, h + 40); x += w; }
  c.beginPath(); c.moveTo(150, 430); c.lineTo(150, 260); c.lineTo(166, 200); c.lineTo(182, 260); c.lineTo(182, 430); c.fill();
  if (deszcz) {           // światła w oknach miasta
    for (let i = 0; i < 90; i++) { c.fillStyle = rng() < 0.5 ? 'rgba(240,192,99,0.75)' : 'rgba(240,192,99,0.35)'; c.fillRect(rng() * SZER, 300 + rng() * 120, 4, 6); }
  }

  // budynek kampusu
  const bx = 250, bw = 780, by = 270, bh = 300;
  c.fillStyle = P.sciana; c.fillRect(bx, by, bw, bh);
  c.fillStyle = P.cien; c.fillRect(bx, by, bw, 26);
  // fronton
  c.fillStyle = P.dach;
  c.beginPath(); c.moveTo(bx - 30, by + 4); c.lineTo(bx + bw / 2, by - 110); c.lineTo(bx + bw + 30, by + 4); c.closePath(); c.fill();
  c.fillStyle = P.sciana;
  c.beginPath(); c.moveTo(bx + 30, by - 6); c.lineTo(bx + bw / 2, by - 92); c.lineTo(bx + bw - 30, by - 6); c.closePath(); c.fill();
  // zegar w frontonie
  c.fillStyle = P.kolumny; c.beginPath(); c.arc(bx + bw / 2, by - 40, 30, 0, 7); c.fill();
  c.strokeStyle = P.dach; c.lineWidth = 5; c.stroke();
  c.lineWidth = 4; c.beginPath(); c.moveTo(bx + bw / 2, by - 40); c.lineTo(bx + bw / 2, by - 62); c.moveTo(bx + bw / 2, by - 40); c.lineTo(bx + bw / 2 + 14, by - 34); c.stroke();
  // szyld
  rr(c, bx + bw / 2 - 190, by + 22, 380, 46, 10); c.fillStyle = P.szyld; c.fill();
  c.font = '900 30px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = P.szyldTekst;
  c.fillText('KAMPUS NINJA', bx + bw / 2, by + 46);
  // okna i kolumny
  for (let i = 0; i < 7; i++) {
    const ox = bx + 40 + i * 106;
    c.fillStyle = P.okna; rr(c, ox, by + 92, 70, 96, 30); c.fill();
    c.strokeStyle = P.ramy; c.lineWidth = 4; c.stroke();
    c.beginPath(); c.moveTo(ox + 35, by + 96); c.lineTo(ox + 35, by + 188); c.moveTo(ox, by + 140); c.lineTo(ox + 70, by + 140); c.stroke();
  }
  for (let i = 0; i < 8; i++) {
    const kx = bx + 14 + i * 106;
    c.fillStyle = P.kolumny; c.fillRect(kx, by + 200, 26, bh - 200);
    c.fillStyle = P.cien; c.fillRect(kx + 18, by + 200, 8, bh - 200);
  }
  // drzwi
  c.fillStyle = P.dach; rr(c, bx + bw / 2 - 55, by + 200, 110, 100, 14); c.fill();
  if (deszcz) { c.fillStyle = 'rgba(240,192,99,0.55)'; rr(c, bx + bw / 2 - 45, by + 210, 90, 90, 10); c.fill(); }
  // schody
  for (let i = 0; i < 3; i++) { c.fillStyle = i % 2 ? P.kolumny : P.sciana; c.fillRect(bx - 20 - i * 14, by + bh + i * 10 - 10, bw + 40 + i * 28, 12); }

  // drzewa
  for (const [tx, s] of [[110, 1.15], [1180, 1.1], [215, 0.8], [1075, 0.85]]) drzewo(c, tx, 575, s, P);
  // latarnie
  for (const lx of [70, 1210]) {
    c.fillStyle = P.lampa; c.fillRect(lx - 4, 380, 8, 200);
    rr(c, lx - 16, 360, 32, 26, 6); c.fill();
    if (deszcz) { const l = c.createRadialGradient(lx, 375, 4, lx, 375, 120); l.addColorStop(0, 'rgba(255,214,120,0.75)'); l.addColorStop(1, 'rgba(255,214,120,0)'); c.fillStyle = l; c.beginPath(); c.arc(lx, 375, 120, 0, 7); c.fill(); }
  }

  // pas trawy i plac
  c.fillStyle = P.trawa; c.fillRect(0, 568, SZER, 14);
  const pg = c.createLinearGradient(0, 580, 0, WYS);
  pg.addColorStop(0, P.bruk[0]); pg.addColorStop(1, P.bruk[1]);
  c.fillStyle = pg; c.fillRect(0, 580, SZER, WYS - 580);
  c.strokeStyle = P.fugi; c.lineWidth = 2;
  for (let y = 600, k = 14; y < WYS; y += k, k += 6) { c.beginPath(); c.moveTo(0, y); c.lineTo(SZER, y); c.stroke(); }
  for (let i = -20; i <= 20; i++) { c.beginPath(); c.moveTo(SZER / 2 + i * 70, 580); c.lineTo(SZER / 2 + i * 210, WYS); c.stroke(); }

  if (deszcz) {
    // mokry plac: odbicie budynku i kałuże
    c.save();
    c.globalAlpha = 0.22;
    c.translate(0, 580 * 2);
    c.scale(1, -1);
    c.drawImage(cv, 0, 380, SZER, 200, 0, 380, SZER, 200);
    c.restore();
    for (const [px, py, rx] of [[300, 640, 120], [760, 670, 170], [1080, 632, 90], [520, 700, 110]]) {
      c.fillStyle = 'rgba(160,180,215,0.18)'; c.beginPath(); c.ellipse(px, py, rx, rx * 0.16, 0, 0, 7); c.fill();
      c.strokeStyle = 'rgba(210,225,250,0.25)'; c.lineWidth = 2; c.stroke();
    }
  } else {
    // cienie drzew na placu
    c.fillStyle = 'rgba(80,60,20,0.12)';
    for (const sx of [160, 1130]) { c.beginPath(); c.ellipse(sx + 60, 600, 120, 16, 0, 0, 7); c.fill(); }
  }
  return _cache[wyglad] = cv;
}

function drzewo(c, x, y, s, P) {
  c.fillStyle = P.pien; c.fillRect(x - 10 * s, y - 120 * s, 20 * s, 120 * s);
  const korony = [[0, -170, 70], [-48, -135, 52], [50, -138, 55], [0, -215, 50]];
  for (const [dx, dy, r] of korony) { c.fillStyle = P.drzewo[2]; c.beginPath(); c.arc(x + dx * s, y + dy * s + 6, r * s, 0, 7); c.fill(); }
  for (const [dx, dy, r] of korony) { c.fillStyle = P.drzewo[0]; c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, 7); c.fill(); }
  c.fillStyle = P.drzewo[1]; c.beginPath(); c.arc(x - 18 * s, y - 190 * s, 26 * s, 0, 7); c.fill();
}

/* ---------- warstwa ruchoma ---------- */
export class PogodaRuchoma {
  constructor() {
    this.rng = utworzRng(9);
    this.krople = [];
    for (let i = 0; i < 260; i++) this.krople.push(this._kropla(true));
    this.rozbryzgi = [];
    this.chmury = [0, 1, 2, 3].map(i => ({ x: i * 360 + this.rng() * 200, y: 70 + this.rng() * 110, s: 0.7 + this.rng() * 0.6 }));
    this.blysk = 0;
    this.doBlysku = 4;
    this.piorun = null;
  }

  _kropla(start) {
    const blisko = this.rng() < 0.35;
    return {
      x: this.rng() * (SZER + 200) - 100,
      y: start ? this.rng() * WYS : -20 - this.rng() * 100,
      v: blisko ? 1300 + this.rng() * 300 : 800 + this.rng() * 200,
      d: blisko ? 26 : 14,
      gr: blisko ? 2.2 : 1.2,
      a: blisko ? 0.7 : 0.4,
      blisko
    };
  }

  krok(dt, wyglad, burza, snieg = false) {
    this.snieg = snieg;
    if (wyglad === 'deszcz') {
      const wolniej = snieg ? 0.12 : 1;
      for (const k of this.krople) {
        k.y += k.v * dt * wolniej; k.x -= k.v * (snieg ? 0.05 + 0.04 * Math.sin(k.y / 40) : 0.18) * dt * wolniej;
        const dno = k.blisko ? WYS - 10 : ARENA.ziemia - 20 + this.rng() * 60;
        if (k.y > dno) {
          if (k.blisko && this.rozbryzgi.length < 60) this.rozbryzgi.push({ x: k.x, y: k.y, t: 0 });
          Object.assign(k, this._kropla(false));
        }
      }
      for (const r of this.rozbryzgi) r.t += dt;
      this.rozbryzgi = this.rozbryzgi.filter(r => r.t < 0.25);
      if (burza) {
        this.doBlysku -= dt;
        if (this.doBlysku <= 0) { this.blysk = 1; this.doBlysku = 4 + this.rng() * 5; this.piorun = this._piorun(); }
      }
      this.blysk = Math.max(0, this.blysk - dt * 3.2);
    } else {
      for (const ch of this.chmury) { ch.x += 12 * ch.s * dt; if (ch.x > SZER + 200) ch.x = -260; }
    }
  }

  _piorun() {
    const p = []; let x = 200 + this.rng() * 880, y = 0;
    while (y < 420) { p.push([x, y]); x += (this.rng() - 0.5) * 70; y += 30 + this.rng() * 40; }
    return p;
  }

  rysujTlo(c, wyglad) {
    if (wyglad !== 'deszcz') {
      for (const ch of this.chmury) {
        c.fillStyle = 'rgba(255,255,255,0.85)';
        for (const [dx, dy, r] of [[0, 0, 34], [36, -12, 42], [78, 0, 32], [40, 10, 36]]) { c.beginPath(); c.arc(ch.x + dx * ch.s, ch.y + dy * ch.s, r * ch.s, 0, 7); c.fill(); }
      }
    } else if (this.blysk > 0 && this.piorun) {
      c.save(); c.globalAlpha = this.blysk; c.strokeStyle = '#F4F7FF'; c.lineWidth = 4; c.beginPath();
      this.piorun.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); c.restore();
    }
  }

  rysujPrzod(c, wyglad) {
    if (wyglad !== 'deszcz') return;
    c.save(); c.lineCap = 'round';
    for (const k of this.krople) {
      if (this.snieg) { c.fillStyle = 'rgba(245,248,255,' + (k.a + 0.2) + ')'; c.beginPath(); c.arc(k.x, k.y, k.gr * 2, 0, 7); c.fill(); continue; }
      c.strokeStyle = 'rgba(205,220,250,' + k.a + ')'; c.lineWidth = k.gr;
      c.beginPath(); c.moveTo(k.x, k.y); c.lineTo(k.x + k.d * 0.18, k.y - k.d); c.stroke();
    }
    c.strokeStyle = 'rgba(205,220,250,0.6)'; c.lineWidth = 1.5;
    for (const r of (this.snieg ? [] : this.rozbryzgi)) { const s = r.t / 0.25; c.globalAlpha = 1 - s; c.beginPath(); c.ellipse(r.x, r.y, 4 + s * 14, 1.5 + s * 3, 0, 0, 7); c.stroke(); }
    c.globalAlpha = 1;
    if (this.blysk > 0) { c.fillStyle = 'rgba(235,240,255,' + (this.blysk * 0.45) + ')'; c.fillRect(0, 0, SZER, WYS); }
    c.restore();
  }
}

/** Średnia luminancja statycznego tła (do testu: deszcz < 0,6 x pogodnie). */
export function sredniaLuminancja(wyglad) {
  const cv = tloAreny(wyglad);
  const d = cv.getContext('2d').getImageData(0, 0, SZER, WYS).data;
  let s = 0, n = 0;
  for (let i = 0; i < d.length; i += 16) { s += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; n++; }
  return s / n / 255;
}
