// Eksport ekranów gry 1280x720 do docs/figma (materiał do projektu w Figmie i dokumentacji).
// Użycie: node tests/serwer.mjs 8080 & node tests/narzedzia-ekrany-figma.mjs
import { chromium } from '@playwright/test';
const BAZA = process.env.BAZA || 'http://localhost:8080/';
const b = await chromium.launch(process.env.PW_CHROME ? { executablePath: process.env.PW_CHROME } : {});
const p = await b.newPage({ viewport: { width: 1280, height: 760 } });
const zrzut = async (nazwa) => p.locator('#gra').screenshot({ path: 'docs/figma/' + nazwa + '.png' });
async function otworz(pogoda) {
  await p.route('**/api.open-meteo.com/**', r => r.fulfill({ path: 'mocks/' + pogoda + '.json', headers: { 'Access-Control-Allow-Origin': '*' } }));
  await p.goto(BAZA + '?krok=manual&seed=1');
  await p.waitForFunction(() => window.__gra && window.__gra.wczytano && window.__gra.pogoda.wynik);
  await p.evaluate(() => window.__gra.krok(90));
  await p.unroute('**/api.open-meteo.com/**');
}
async function walcz(limit = 4000) {
  let trzymam = null;
  for (let i = 0; i < limit; i++) {
    const r = await p.evaluate(() => window.__gra.runda);
    if (r.faza === 'koniec') break;
    const chce = Math.abs(r.wrog.x - r.gracz.x) - 170 > 95 ? (r.wrog.x > r.gracz.x ? 'ArrowRight' : 'ArrowLeft') : null;
    if (chce !== trzymam) { if (trzymam) await p.keyboard.up(trzymam); if (chce) await p.keyboard.down(chce); trzymam = chce; }
    if (!chce && r.gracz.przerwa <= 0.02) await p.keyboard.press(' ');
    await p.evaluate(() => window.__gra.krok(6));
  }
  if (trzymam) await p.keyboard.up(trzymam);
}
await otworz('pogodnie');
await zrzut('1-start');
await p.keyboard.press('Enter'); await p.evaluate(() => window.__gra.krok(170));
await p.keyboard.down('ArrowRight'); await p.evaluate(() => window.__gra.krok(55)); await p.keyboard.up('ArrowRight');
await p.keyboard.press(' '); await p.evaluate(() => window.__gra.krok(9));
await zrzut('2-arena-pogodnie');
await otworz('deszcz');
await p.keyboard.press('Enter'); await p.evaluate(() => window.__gra.krok(170));
await p.keyboard.down('Shift'); await p.evaluate(() => window.__gra.krok(170)); await p.keyboard.up('Shift');
await zrzut('3-arena-deszcz');
await otworz('pogodnie');
for (const k of ['ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'ArrowUp', 'ArrowUp', 'Enter']) await p.keyboard.press(k);
await p.evaluate(() => window.__gra.krok(130));
await walcz(); await p.evaluate(() => window.__gra.krok(220));
await zrzut('4-wynik-wygrana');
await p.keyboard.press('Escape');
for (const k of ['ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowRight', 'ArrowRight', 'ArrowUp', 'ArrowUp', 'ArrowUp', 'Enter']) await p.keyboard.press(k);
for (let i = 0; i < 40 && (await p.evaluate(() => window.__gra.runda.faza)) !== 'koniec'; i++) await p.evaluate(() => window.__gra.krok(300));
await p.evaluate(() => window.__gra.krok(220));
await zrzut('5-wynik-przegrana');
await b.close();
console.log('ok');
