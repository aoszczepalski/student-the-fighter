/* Test dymny na ŻYWEJ stronie GitHub Pages, z PRAWDZIWYM API Open-Meteo (bez mocków).
   Uruchamiany w CI po wdrożeniu: SMOKE_URL=https://.../student-the-fighter/ npx playwright test */
import { test, expect } from '@playwright/test';
import { mapujKod } from '../../src/weather.js';

test('żywa strona: prawdziwa pogoda Warszawy, wygląd areny zgodny z kodem WMO', async ({ page }) => {
  const bledy = [];
  page.on('pageerror', e => bledy.push(e.message));
  await page.goto('./?krok=manual');
  await page.waitForFunction(() => window.__gra && window.__gra.wczytano && window.__gra.pogoda.wynik !== null, null, { timeout: 20000 });
  const p = await page.evaluate(() => window.__gra.pogoda);
  expect(p.wynik.ok, 'API pogody powinno odpowiedzieć: ' + JSON.stringify(p.wynik)).toBe(true);
  expect(p.wynik.zrodlo).toContain('api.open-meteo.com');
  expect(p.etykieta).toMatch(/^Warszawa: .+ \(kod \d+\)$/);
  expect(await page.evaluate(() => window.__gra.wyglad)).toBe(mapujKod(p.wynik.kod, p.wynik.opad).wyglad);
  expect(bledy).toEqual([]);
});

test('żywa strona: runda samą klawiaturą do końca i druga runda', async ({ page }) => {
  await page.goto('./?krok=manual&seed=1');
  await page.waitForFunction(() => window.__gra && window.__gra.wczytano);
  await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowUp'); await page.keyboard.press('ArrowUp'); await page.keyboard.press('ArrowUp');
  await page.keyboard.press('Enter');
  await page.evaluate(() => window.__gra.krok(130));
  let trzymam = null;
  for (let i = 0; i < 4000; i++) {
    const r = await page.evaluate(() => window.__gra.runda);
    if (r.faza === 'koniec') break;
    const chce = Math.abs(r.wrog.x - r.gracz.x) - 170 > 95 ? (r.wrog.x > r.gracz.x ? 'ArrowRight' : 'ArrowLeft') : null;
    if (chce !== trzymam) { if (trzymam) await page.keyboard.up(trzymam); if (chce) await page.keyboard.down(chce); trzymam = chce; }
    if (!chce && r.gracz.przerwa <= 0.02) await page.keyboard.press(' ');
    await page.evaluate(() => window.__gra.krok(6));
  }
  if (trzymam) await page.keyboard.up(trzymam);
  expect((await page.evaluate(() => window.__gra.runda)).faza).toBe('koniec');
  await page.evaluate(() => window.__gra.krok(160));
  await page.keyboard.press('Enter');
  const r2 = await page.evaluate(() => window.__gra.runda);
  expect(r2.nr).toBe(2); expect(r2.gracz.hp).toBe(100); expect(r2.wrog.hp).toBe(100);
});

test('żywa strona: autotest w przeglądarce zdany, przygoda się ładuje', async ({ page }) => {
  await page.goto('./testy.html');
  await page.waitForFunction(() => window.wynikiTestow, null, { timeout: 60000 });
  const w = await page.evaluate(() => window.wynikiTestow);
  expect(w.zdane).toBe(w.razem);
  await page.goto('./przygoda/index.html');
  await page.waitForFunction(() => typeof Gra !== 'undefined' && Gra.stan === 'menu', null, { timeout: 20000 });
});
