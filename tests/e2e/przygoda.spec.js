/* Smoke przygody (oryginalna gra autora): menu -> PRZYGODA -> pierwsza bramka -> dobra odpowiedź. */
import { test, expect } from '@playwright/test';
import { otworz } from './pomoc.js';

test('przygoda: przejście z menu, gra ładuje się i pierwsza bramka przyjmuje dobrą odpowiedź', async ({ page }) => {
  await otworz(page);
  const menu = (await page.evaluate(() => window.__gra.ustawienia)).menu;
  for (let i = 0; i < menu.indexOf('przygoda'); i++) await page.keyboard.press('ArrowDown');
  const bledy = [];
  page.on('pageerror', e => bledy.push(e.message));
  await Promise.all([page.waitForURL('**/przygoda/index.html'), page.keyboard.press('Enter')]);
  await page.waitForFunction(() => typeof Gra !== 'undefined' && Gra.stan === 'menu', null, { timeout: 15000 });
  await page.screenshot({ path: (process.env.ZRZUTY || 'test-results/zrzuty') + '/12-przygoda-menu.png' });
  // Enter = przycisk domyślny w oryginale; przechodzimy dialogi aż do pierwszego zadania
  for (let i = 0; i < 200; i++) {
    const s = await page.evaluate(() => ({ stan: Gra.stan, panel: !!(Panel && Panel.widoczny && Panel.zadanie) }));
    if (s.panel) break;
    if (s.stan === 'menu' || s.stan === 'mapa' || s.stan === 'dialog' || s.stan === 'planszaSwiata' || s.stan === 'dojo' || s.stan === 'jak') await page.keyboard.press('Enter');
    await page.waitForTimeout(150);
  }
  const z = await page.evaluate(() => ({ typ: Panel.zadanie.typ, poprawna: Panel.zadanie.poprawna, id: Panel.zadanie.id }));
  await page.waitForTimeout(500);
  const k = v => v === 'TAK' ? 't' : v === 'NIE' ? 'n' : v.toLowerCase();
  const klawisze = Array.isArray(z.poprawna) ? z.poprawna.map(k) : [k(z.poprawna)];
  for (const kl of klawisze) await page.keyboard.press(kl);
  await page.waitForFunction(() => !Panel.widoczny || Panel.zamykanie, null, { timeout: 5000 });
  await page.screenshot({ path: (process.env.ZRZUTY || 'test-results/zrzuty') + '/13-przygoda-bramka.png' });
  expect(bledy).toEqual([]);
});
