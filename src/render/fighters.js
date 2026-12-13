/* Rysowanie zawodników z ludzików matninja: dobór pozy do stanu, odbicie w poziomie,
   animacja proceduralna (oddech, podskok, wypad przy ciosie, drżenie po trafieniu). */
import { ARENA, WALKA, LUDZIKI, KOLOR, SZER } from '../config.js';
import { sylwetka, clamp, easeOut } from './util.js';

const WYS_GRACZA = 235;
const WYS_WROGA = 255;

/** Wybór pozy gracza. */
export function pozaGracza(p, wynik) {
  if (wynik === 'przegrana' || (p.hp <= 0)) return 'fikolek';
  if (wynik === 'wygrana') return 'radosc';
  if (p.ogluszenie > 0) return 'au';
  if (p.rozbieg > 0 || p.poCiosie > 0) return 'cios';
  if (p.blok) return 'blok';
  if (p.y > 0) return 'skok';
  if (p.ruch !== 0) return 'bieg';
  return 'postawa';
}

function rysujSprite(c, im, x, yStopy, wys, kierunekRysunku, patrzy, opcje = {}) {
  if (!im || !im.width) return;
  const s = wys / im.height;
  const w = im.width * s;
  const natural = kierunekRysunku === 0 ? 1 : kierunekRysunku;
  const flip = patrzy * natural;
  c.save();
  c.translate(x, yStopy);
  if (opcje.obrot) c.rotate(opcje.obrot);
  c.scale(flip * (opcje.sx || 1), opcje.sy || 1);
  c.drawImage(im, -w / 2, -wys, w, wys);
  if (opcje.blysk > 0) { c.globalAlpha = opcje.blysk; c.drawImage(sylwetka(im), -w / 2, -wys, w, wys); }
  if (opcje.aura > 0) { c.globalAlpha = opcje.aura; c.globalCompositeOperation = 'lighter'; c.drawImage(sylwetka(im, '#7B3FC0'), -w / 2, -wys, w, wys); }
  c.restore();
}

function cien(c, x, y, szer) {
  const s = clamp(1 - y / 260, 0.35, 1);
  c.fillStyle = 'rgba(10,14,30,0.28)';
  c.beginPath(); c.ellipse(x, ARENA.ziemia + 6, szer * s, 12 * s, 0, 0, 7); c.fill();
}

/** Biret studencki na głowie gracza (motyw studencki). */
function biret(c, x, y, patrzy, kat = 0) {
  c.save(); c.translate(x, y); c.rotate(kat + patrzy * -0.12);
  c.fillStyle = KOLOR.noc;
  c.beginPath(); c.moveTo(-44, 0); c.lineTo(0, -16); c.lineTo(44, 0); c.lineTo(0, 16); c.closePath(); c.fill();
  c.strokeStyle = '#FDF6E3'; c.lineWidth = 2; c.stroke();
  c.fillStyle = KOLOR.noc; c.fillRect(-20, 2, 40, 14);
  c.strokeStyle = KOLOR.zloto; c.lineWidth = 3;
  c.beginPath(); c.moveTo(0, 0); c.lineTo(patrzy * -30, 6); c.lineTo(patrzy * -32, 30); c.stroke();
  c.fillStyle = KOLOR.zloto; c.beginPath(); c.arc(patrzy * -32, 32, 5, 0, 7); c.fill();
  c.restore();
}

const GLOWY = { postawa: 0.47, blok: 0.5, cios: 0.42, skok: 0.5, radosc: 0.5, au: 0.47, bieg: 0.55 };

export function rysujGracza(c, obrazy, p, x, czas, wynik, blysk) {
  const poza = pozaGracza(p, wynik);
  const def = LUDZIKI[poza];
  const im = obrazy[poza];
  let y = ARENA.ziemia - p.y;
  let sx = 1, sy = 1, obrot = 0, dx = 0;
  if (poza === 'postawa') { const o = Math.sin(czas * 3.2) * 0.018; sy = 1 + o; sx = 1 - o; }
  if (poza === 'bieg') { y -= Math.abs(Math.sin(czas * 14)) * 10; }
  if (poza === 'cios') { const t = p.rozbieg > 0 ? 1 - p.rozbieg / p.czasZamachu : 1 - p.poCiosie / 0.16; dx = p.patrzy * 26 * Math.sin(clamp(t, 0, 1) * Math.PI); }
  if (poza === 'au') { dx = Math.sin(czas * 70) * 5; }
  if (poza === 'radosc') { y -= Math.abs(Math.sin(czas * 5)) * 40; }
  if (poza === 'fikolek') { obrot = p.patrzy * -0.35; y += 30; }
  if (p.y > 0) cien(c, x, p.y, 70);   // na ziemi rysunek ma własny cień
  const kierunekPatrzenia = poza === 'bieg' ? (p.ruch || p.patrzy) : p.patrzy;
  rysujSprite(c, im, x + dx, y, WYS_GRACZA, def.kierunek, kierunekPatrzenia, { sx, sy, obrot, blysk });
  if (im && im.width && poza !== 'fikolek') {
    const s = WYS_GRACZA / im.height, w = im.width * s;
    const natural = def.kierunek === 0 ? 1 : def.kierunek;
    const frac = GLOWY[poza] || 0.5;
    const hx = x + dx + (frac - 0.5) * w * kierunekPatrzenia * natural;
    biret(c, hx, y - WYS_GRACZA * sy + 8, p.patrzy);
  }
  if (p.blok) tarcza(c, x + p.patrzy * 70, y - 120, p.patrzy, czas);
}

export function rysujWroga(c, obrazy, w, x, czas, wynik, blysk, wzmocnienie) {
  const im = obrazy.boss;
  let y = ARENA.ziemia - w.y, obrot = 0, dx = 0, sx = 1, sy = 1;
  const ko = w.hp <= 0 || wynik === 'wygrana';
  if (ko) {
    obrot = w.patrzy * -1.25; y += 20;
    // leżący przeciwnik nie może wypaść poza kadr: przesunięcie w stronę środka przy ścianie
    const dl = 290, kier = -w.patrzy;
    if (kier > 0 && x + dl > SZER - 20) dx = SZER - 20 - dl - x;
    if (kier < 0 && x - dl < 20) dx = 20 + dl - x;
  }
  else if (wynik === 'przegrana') { y -= Math.abs(Math.sin(czas * 5)) * 30; }
  else if (w.ogluszenie > 0) { dx = Math.sin(czas * 70) * 6; obrot = -w.patrzy * 0.12; }
  else if (w.rozbieg > 0) {
    // wyraźny zamach: odchylenie do tyłu (zapowiedź ciosu, czas na blok albo skok)
    const t = clamp(1 - w.rozbieg / w.czasZamachu, 0, 1);
    obrot = -w.patrzy * 0.28 * Math.sin(t * Math.PI / 2); dx = -w.patrzy * 14 * t;
  } else if (w.poCiosie > 0) {
    const t = clamp(1 - w.poCiosie / 0.16, 0, 1);
    obrot = w.patrzy * 0.3 * Math.sin(t * Math.PI); dx = w.patrzy * 30 * Math.sin(t * Math.PI);
  } else if (w.blok) { obrot = -w.patrzy * 0.1; }
  else if (w.ruch !== 0) { y -= Math.abs(Math.sin(czas * 10)) * 8; }
  else { const o = Math.sin(czas * 2.6) * 0.015; sy = 1 + o; sx = 1 - o; }
  cien(c, x, w.y, 76);
  const aura = wzmocnienie > 0 ? 0.35 + 0.25 * Math.sin(czas * 12) : 0;
  rysujSprite(c, im, x + dx, y, WYS_WROGA, LUDZIKI.boss.kierunek, w.patrzy, { obrot, blysk, aura, sx, sy });
  if (w.blok && !ko) tarcza(c, x + w.patrzy * 74, y - 130, w.patrzy, czas);
}

/** Tarcza bloku: półprzezroczysty sześciokąt z jasnym konturem (widoczny niezależnie od koloru). */
function tarcza(c, x, y, patrzy, czas) {
  c.save(); c.translate(x, y); c.scale(patrzy, 1);
  const p = 1 + Math.sin(czas * 18) * 0.04;
  c.scale(p, p);
  c.beginPath();
  for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i + Math.PI / 6; const px = Math.cos(a) * 34, py = Math.sin(a) * 78; i ? c.lineTo(px, py) : c.moveTo(px, py); }
  c.closePath();
  c.fillStyle = 'rgba(253,246,227,0.28)'; c.fill();
  c.lineWidth = 5; c.strokeStyle = '#FDF6E3'; c.stroke();
  c.lineWidth = 2; c.strokeStyle = KOLOR.granat; c.stroke();
  c.restore();
}

/** Łuk ciosu przed atakującym (widać zasięg). */
export function rysujLukCiosu(c, a, x, kolor) {
  if (a.rozbieg <= 0 && a.poCiosie <= 0) return;
  const t = a.rozbieg > 0 ? 1 - a.rozbieg / a.czasZamachu : 1;
  const alfa = a.rozbieg > 0 ? 0.35 + 0.5 * t : a.poCiosie / 0.16;
  const cx = x + a.patrzy * (WALKA.szerokosc / 2 + 30), cy = ARENA.ziemia - a.y - 120;
  c.save(); c.globalAlpha = clamp(alfa, 0, 1);
  c.strokeStyle = kolor; c.lineWidth = 10; c.lineCap = 'round';
  c.beginPath();
  const r = 40 + 50 * easeOut(clamp(t, 0, 1));
  if (a.patrzy > 0) c.arc(cx, cy, r, -1.1, 1.1); else c.arc(cx, cy, r, Math.PI - 1.1, Math.PI + 1.1);
  c.stroke();
  c.strokeStyle = '#FFFFFF'; c.lineWidth = 3; c.stroke();
  c.restore();
}
