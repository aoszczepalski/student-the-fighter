/* Wspólne kroki testów E2E: start gry w trybie ręcznego kroku, gracz-bot sterowany klawiaturą, zbieranie błędów konsoli. */
import { expect } from '@playwright/test';
import { WALKA, ARENA } from '../../src/config.js';
export { WALKA, ARENA };

/** Domyślnie odpowiedź API pogody jest kontrolowana (pogodnie), żeby testy nie zależały od sieci.
    Testy pogody podmieniają ją przez opcję `pogoda` albo same ustawiają page.route. */
export async function otworz(page, parametry = '', { pogoda = 'mocks/pogodnie.json' } = {}) {
  if (pogoda) await page.route('**/api.open-meteo.com/**', async r => r.fulfill({ path: pogoda, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' } }));
  const bledy = [];
  page.on('pageerror', e => bledy.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') bledy.push(m.type() + ': ' + m.text()); });
  await page.goto('/?krok=manual&seed=1' + parametry);
  await page.waitForFunction(() => window.__gra && window.__gra.wczytano);
  await expect(page.locator('#plik')).toBeHidden();
  await expect(page.locator('#gra')).toBeVisible();
  await page.locator('#gra').focus();
  return bledy;
}

export const stan = (page) => page.evaluate(() => window.__gra.stan);
export const runda = (page) => page.evaluate(() => window.__gra.runda);
export const krok = (page, n) => page.evaluate(n => window.__gra.krok(n), n);

/** Ustawia poziom przeciwnika strzałkami w menu (bez skrótów, tak jak gracz). */
export async function ustawPoziom(page, cel) {
  const menu = (await page.evaluate(() => window.__gra.ustawienia)).menu;
  const idx = menu.indexOf('poziom');
  for (let i = 0; i < idx; i++) await page.keyboard.press('ArrowDown');
  for (let i = 0; i < 3 && (await page.evaluate(() => window.__gra.ustawienia.poziom)) !== cel; i++) await page.keyboard.press('ArrowRight');
  for (let i = 0; i < idx; i++) await page.keyboard.press('ArrowUp');
  expect(await page.evaluate(() => window.__gra.ustawienia.poziom)).toBe(cel);
}

/** Walczy samą klawiaturą: podchodzi strzałką i wciska spację, aż runda się skończy. */
export async function walczKlawiatura(page, maxKrokow = 20000) {
  let trzymam = null, kroki = 0;
  while (kroki < maxKrokow) {
    const r = await runda(page);
    if (r.faza === 'koniec') break;
    const dyst = Math.abs(r.wrog.x - r.gracz.x) - WALKA.szerokosc;
    const kier = r.wrog.x > r.gracz.x ? 'ArrowRight' : 'ArrowLeft';
    const chce = dyst > 95 ? kier : null;
    if (chce !== trzymam) { if (trzymam) await page.keyboard.up(trzymam); if (chce) await page.keyboard.down(chce); trzymam = chce; }
    if (!chce && r.gracz.przerwa <= 0.02) await page.keyboard.press(' ');
    await krok(page, 6); kroki += 6;
  }
  if (trzymam) await page.keyboard.up(trzymam);
  return runda(page);
}
