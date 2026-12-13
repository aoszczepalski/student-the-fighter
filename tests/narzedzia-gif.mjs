// Nagrywa zapasowe GIF-y pokazu (docs/demo): klatki z gry w trybie ręcznego kroku + ffmpeg.
// Użycie: node tests/serwer.mjs 8080 & node tests/narzedzia-gif.mjs
import { chromium } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
const BAZA = process.env.BAZA || 'http://localhost:8080/';
const b = await chromium.launch(process.env.PW_CHROME ? { executablePath: process.env.PW_CHROME } : {});

async function nagraj(nazwa, parametry, pogoda, scenariusz) {
  const p = await b.newPage({ viewport: { width: 1280, height: 760 } });
  if (pogoda === 'blokada') await p.route('**/api.open-meteo.com/**', r => r.abort('blockedbyclient'));
  else await p.route('**/api.open-meteo.com/**', r => r.fulfill({ path: 'mocks/' + pogoda + '.json', headers: { 'Access-Control-Allow-Origin': '*' } }));
  await p.goto(BAZA + '?krok=manual&seed=1' + parametry);
  await p.waitForFunction(() => window.__gra && window.__gra.wczytano && window.__gra.pogoda.wynik);
  const kat = '/tmp/gif-' + nazwa; rmSync(kat, { recursive: true, force: true }); mkdirSync(kat);
  let n = 0;
  const klatka = async (kroki = 4) => { await p.evaluate(k => window.__gra.krok(k), kroki); await p.locator('#gra').screenshot({ path: kat + '/' + String(n++).padStart(4, '0') + '.jpg', type: 'jpeg', quality: 80 }); };
  await scenariusz(p, klatka);
  await p.close();
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '25', '-i', kat + '/%04d.jpg', '-vf', 'scale=720:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128[p];[b][p]paletteuse=dither=bayer:bayer_scale=4', 'docs/demo/' + nazwa + '.gif']);
}
async function walcz(p, klatka, maxKlatek = 600) {
  let trzymam = null;
  for (let i = 0; i < maxKlatek; i++) {
    const r = await p.evaluate(() => window.__gra.runda);
    if (r.faza === 'koniec') break;
    const chce = Math.abs(r.wrog.x - r.gracz.x) - 170 > 95 ? (r.wrog.x > r.gracz.x ? 'ArrowRight' : 'ArrowLeft') : null;
    if (chce !== trzymam) { if (trzymam) await p.keyboard.up(trzymam); if (chce) await p.keyboard.down(chce); trzymam = chce; }
    if (!chce && r.gracz.przerwa <= 0.03) await p.keyboard.press(' ');
    await klatka(5);
  }
  if (trzymam) await p.keyboard.up(trzymam);
}
await nagraj('1-typowa-sciezka', '', 'pogodnie', async (p, klatka) => {
  for (let i = 0; i < 25; i++) await klatka(4);
  for (const k of ['ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'ArrowUp', 'ArrowUp']) { await p.keyboard.press(k); await klatka(6); }
  await p.keyboard.press('Enter');
  for (let i = 0; i < 30; i++) await klatka(5);
  await walcz(p, klatka);
  for (let i = 0; i < 50; i++) await klatka(5);
  await p.keyboard.press('Enter');
  for (let i = 0; i < 35; i++) await klatka(5);
});
await nagraj('2-arena-deszcz', '', 'deszcz', async (p, klatka) => {
  await p.keyboard.press('Enter');
  for (let i = 0; i < 30; i++) await klatka(5);
  await walcz(p, klatka, 140);
});
await nagraj('3-blad-pogody-runda-dziala', '', 'blokada', async (p, klatka) => {
  for (let i = 0; i < 25; i++) await klatka(4);
  for (const k of ['ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'ArrowUp', 'ArrowUp']) await p.keyboard.press(k);
  await p.keyboard.press('Enter');
  for (let i = 0; i < 30; i++) await klatka(5);
  await walcz(p, klatka);
  for (let i = 0; i < 45; i++) await klatka(5);
});
await b.close();
console.log('ok');
