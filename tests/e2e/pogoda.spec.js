/* E2E pogody: oba wyglądy areny z kontrolowanych odpowiedzi API, blokada żądania, odpowiedź nieczytelna, limit czasu. */
import { test, expect } from '@playwright/test';
import { otworz, stan, runda, krok, ustawPoziom, walczKlawiatura } from './pomoc.js';

const KOMUNIKAT = 'Nie udało się pobrać pogody. Gramy na arenie domyślnej.';
const pogoda = (page) => page.evaluate(() => window.__gra.pogoda);
const czekajNaPogode = (page) => page.waitForFunction(() => window.__gra.pogoda.wynik !== null, null, { timeout: 10000 });

test('odpowiedź API z deszczem (kod 63) daje arenę deszczową i etykietę z miastem', async ({ page }) => {
  const bledy = await otworz(page, '', { pogoda: 'mocks/deszcz.json' });
  await czekajNaPogode(page);
  const p = await pogoda(page);
  expect(p.tryb).toBe('api');
  expect(p.wynik.ok).toBe(true);
  expect(p.etykieta).toBe('Warszawa: deszcz (kod 63)');
  expect(await page.evaluate(() => window.__gra.wyglad)).toBe('deszcz');
  await page.keyboard.press('Enter');
  await krok(page, 300);
  await page.screenshot({ path: (process.env.ZRZUTY || 'test-results/zrzuty') + '/03-arena-deszcz.png' });
  expect(bledy).toEqual([]);
});

test('odpowiedź API z pogodą (kod 1) daje arenę pogodną', async ({ page }) => {
  const bledy = await otworz(page, '', { pogoda: 'mocks/pogodnie.json' });
  await czekajNaPogode(page);
  expect((await pogoda(page)).etykieta).toBe('Warszawa: przeważnie pogodnie (kod 1)');
  expect(await page.evaluate(() => window.__gra.wyglad)).toBe('pogodnie');
  await page.keyboard.press('Enter');
  await krok(page, 300);
  await page.screenshot({ path: (process.env.ZRZUTY || 'test-results/zrzuty') + '/02-arena-pogodnie.png' });
  expect(bledy).toEqual([]);
});

test('arena deszczowa jest wyraźnie ciemniejsza (średnia luminancja < 0,6 x pogodna)', async ({ page }) => {
  await otworz(page);
  const [d, p] = await page.evaluate(() => [window.__gra.luminancjaTla('deszcz'), window.__gra.luminancjaTla('pogodnie')]);
  expect(d).toBeLessThan(0.6 * p);
});

test('zablokowane żądanie pogody: komunikat, arena domyślna, rundę da się ukończyć klawiaturą', async ({ page }) => {
  await page.route('**/api.open-meteo.com/**', r => r.abort('blockedbyclient'));
  const bledy = await otworz(page, '', { pogoda: null });
  await czekajNaPogode(page);
  const p = await pogoda(page);
  expect(p.wynik.ok).toBe(false);
  expect(p.wynik.powod).toBe('siec');
  expect(p.wynik.komunikat).toBe('Nie udało się pobrać pogody. Gramy na arenie domyślnej.');
  expect(p.etykieta).toBe(KOMUNIKAT);
  expect(await page.evaluate(() => window.__gra.wyglad)).toBe('pogodnie');
  await ustawPoziom(page, 'latwy');
  await page.keyboard.press('Enter');
  await krok(page, 130);
  await page.screenshot({ path: (process.env.ZRZUTY || 'test-results/zrzuty') + '/07-blad-pogody.png' });
  const r = await walczKlawiatura(page);
  expect(r.faza).toBe('koniec');
  await krok(page, 160);
  expect(await stan(page)).toBe('WYNIK');
  expect(bledy.filter(b => !b.includes('ERR_BLOCKED_BY_CLIENT') && !b.includes('Failed to load resource'))).toEqual([]);
});

test('nieczytelna odpowiedź API: komunikat i arena domyślna', async ({ page }) => {
  await page.route('**/api.open-meteo.com/**', r => r.fulfill({ status: 200, contentType: 'text/html', body: '<!DOCTYPE html><h1>Wi-Fi uczelni: zaloguj się</h1>' }));
  await otworz(page, '', { pogoda: null });
  await czekajNaPogode(page);
  const p = await pogoda(page);
  expect(p.wynik.powod).toBe('nieczytelna');
  expect(p.etykieta).toBe(KOMUNIKAT);
  expect(await page.evaluate(() => window.__gra.wyglad)).toBe('pogodnie');
});

test('HTTP 500 z API: komunikat i arena domyślna', async ({ page }) => {
  await page.route('**/api.open-meteo.com/**', r => r.fulfill({ status: 500, body: 'error' }));
  await otworz(page, '', { pogoda: null });
  await czekajNaPogode(page);
  expect((await pogoda(page)).wynik.powod).toBe('http');
});

test('brak odpowiedzi API przez 6 s: po 5 s komunikat, gra działa od razu', async ({ page }) => {
  await page.route('**/api.open-meteo.com/**', async r => { await new Promise(res => setTimeout(res, 6000)); r.fulfill({ path: 'mocks/deszcz.json' }).catch(() => {}); });
  await otworz(page, '', { pogoda: null });
  await page.keyboard.press('Enter');
  expect(await stan(page)).toBe('RUNDA');
  expect((await pogoda(page)).etykieta).toBe('Warszawa: ładowanie pogody...');
  const t0 = Date.now();
  await czekajNaPogode(page);
  const czas = Date.now() - t0;
  const p = await pogoda(page);
  expect(p.wynik.powod).toBe('timeout');
  expect(czas).toBeLessThan(5800);
  expect(await page.evaluate(() => window.__gra.wyglad)).toBe('pogodnie');
});

test('parametr ?pogoda=deszcz ładuje kontrolowaną odpowiedź z mocks/ tym samym parserem', async ({ page }) => {
  await otworz(page, '&pogoda=deszcz', { pogoda: null });
  await czekajNaPogode(page);
  const p = await pogoda(page);
  expect(p.wynik.zrodlo).toBe('mocks/deszcz.json');
  expect(p.etykieta).toBe('Warszawa: deszcz (kod 63)');
});

test('parametr ?pogoda=blad (HTTP 404) i ?pogoda=smieci: komunikat i arena domyślna', async ({ page }) => {
  await otworz(page, '&pogoda=blad', { pogoda: null });
  await czekajNaPogode(page);
  expect((await pogoda(page)).wynik.powod).toBe('http');
  await page.goto('/?krok=manual&pogoda=smieci');
  await page.waitForFunction(() => window.__gra && window.__gra.pogoda.wynik !== null);
  expect((await pogoda(page)).wynik.powod).toBe('nieczytelna');
});

test('ręczny przełącznik pogody w menu nadpisuje API (zostaje z prototypu)', async ({ page }) => {
  await otworz(page, '', { pogoda: 'mocks/pogodnie.json' });
  await czekajNaPogode(page);
  const menu = (await page.evaluate(() => window.__gra.ustawienia)).menu;
  for (let i = 0; i < menu.indexOf('pogoda'); i++) await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight');
  expect((await page.evaluate(() => window.__gra.ustawienia)).trybPogody).toBe('deszcz');
  expect(await page.evaluate(() => window.__gra.wyglad)).toBe('deszcz');
});
