/* Strona autotestu (testy.html): wszystkie testy jednostkowe przechodzą także w przeglądarce. */
import { test, expect } from '@playwright/test';

test('testy.html: wszystkie testy jednostkowe zdane w przeglądarce', async ({ page }) => {
  const bledy = [];
  page.on('pageerror', e => bledy.push(e.message));
  await page.goto('/testy.html');
  await page.waitForFunction(() => window.wynikiTestow, null, { timeout: 60000 });
  const w = await page.evaluate(() => window.wynikiTestow);
  const oblane = w.wyniki.filter(x => !x.ok);
  expect(oblane, JSON.stringify(oblane, null, 1)).toEqual([]);
  expect(w.razem).toBeGreaterThanOrEqual(50);
  await page.screenshot({ path: 'docs/zrzuty/14-autotest.png', fullPage: false });
  expect(bledy).toEqual([]);
});

test('menu: tryb projektora (P) i wyciszenie (M) działają bez błędów', async ({ page }) => {
  const bledy = [];
  page.on('pageerror', e => bledy.push(e.message));
  page.on('console', m => { if (m.type() === 'error') bledy.push(m.text()); });
  await page.route('**/api.open-meteo.com/**', r => r.fulfill({ path: 'mocks/pogodnie.json' }));
  await page.goto('/?krok=manual');
  await page.waitForFunction(() => window.__gra && window.__gra.wczytano);
  await page.keyboard.press('p');
  expect((await page.evaluate(() => window.__gra.ustawienia)).projektor).toBe(true);
  await page.screenshot({ path: 'docs/zrzuty/15-projektor.png' });
  await page.keyboard.press('m');
  await page.keyboard.press('p');
  expect((await page.evaluate(() => window.__gra.ustawienia)).projektor).toBe(false);
  expect(bledy).toEqual([]);
});
