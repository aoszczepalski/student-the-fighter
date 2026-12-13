/* E2E walki: runda samą klawiaturą, druga runda z pełnym resetem, przegrana, granice areny, pauza. */
import { test, expect } from '@playwright/test';
import { otworz, stan, runda, krok, ustawPoziom, walczKlawiatura, WALKA, ARENA } from './pomoc.js';

test('typowa ścieżka: start, runda samą klawiaturą do wygranej, zagraj ponownie z pełnym resetem', async ({ page }) => {
  const bledy = await otworz(page);
  expect(await stan(page)).toBe('START');
  await page.screenshot({ path: (process.env.ZRZUTY || 'test-results/zrzuty') + '/01-start.png' });
  await ustawPoziom(page, 'latwy');
  await page.keyboard.press('Enter');
  expect(await stan(page)).toBe('RUNDA');
  await krok(page, 130);
  const r1 = await walczKlawiatura(page);
  expect(r1.wynik).toBe('wygrana');
  expect(r1.wrog.hp).toBe(0);
  await krok(page, 160);
  expect(await stan(page)).toBe('WYNIK');
  await page.screenshot({ path: (process.env.ZRZUTY || 'test-results/zrzuty') + '/04-wynik-wygrana.png' });
  await page.keyboard.press('Enter');
  expect(await stan(page)).toBe('RUNDA');
  const r2 = await runda(page);
  expect(r2.nr).toBe(2);
  expect(r2.gracz.hp).toBe(100); expect(r2.wrog.hp).toBe(100);
  expect(r2.gracz.x).toBe(WALKA.startGracz); expect(r2.wrog.x).toBe(WALKA.startWrog);
  expect(r2.gracz.przerwa).toBe(0); expect(r2.wrog.przerwa).toBe(0);
  expect(r2.czas).toBe(99); expect(r2.faza).toBe('intro');
  await krok(page, 130);
  const r2k = await walczKlawiatura(page);
  expect(['wygrana', 'przegrana', 'remis']).toContain(r2k.wynik);
  expect(bledy).toEqual([]);
});

test('przegrana: gracz stoi, przeciwnik podchodzi i wygrywa', async ({ page }) => {
  const bledy = await otworz(page);
  await page.keyboard.press('Enter');
  for (let i = 0; i < 60 && (await runda(page)).faza !== 'koniec'; i++) await krok(page, 300);
  const r = await runda(page);
  expect(r.wynik).toBe('przegrana');
  expect(r.gracz.hp).toBe(0);
  await krok(page, 160);
  expect(await stan(page)).toBe('WYNIK');
  await page.screenshot({ path: (process.env.ZRZUTY || 'test-results/zrzuty') + '/05-wynik-przegrana.png' });
  expect(bledy).toEqual([]);
});

test('granice areny: postać nie wychodzi poza lewą ani prawą krawędź', async ({ page }) => {
  await otworz(page);
  await page.keyboard.press('Enter');
  await krok(page, 130);
  await page.keyboard.down('ArrowLeft'); await krok(page, 600); await page.keyboard.up('ArrowLeft');
  expect((await runda(page)).gracz.x).toBe(ARENA.lewa + WALKA.szerokosc / 2);
  await page.keyboard.down('ArrowRight'); await krok(page, 900); await page.keyboard.up('ArrowRight');
  const r = await runda(page);
  expect(r.gracz.x).toBeLessThanOrEqual(ARENA.prawa - WALKA.szerokosc / 2);
  expect(Math.abs(r.wrog.x - r.gracz.x)).toBeGreaterThanOrEqual(WALKA.szerokosc - 1e-6);
});

test('pauza: Esc zatrzymuje walkę, Esc wznawia', async ({ page }) => {
  await otworz(page);
  await page.keyboard.press('Enter');
  await krok(page, 200);
  await page.keyboard.press('Escape');
  expect(await stan(page)).toBe('PAUZA');
  const przed = await runda(page);
  await krok(page, 300);
  const po = await runda(page);
  expect(po.czas).toBe(przed.czas);
  await page.screenshot({ path: (process.env.ZRZUTY || 'test-results/zrzuty') + '/06-pauza.png' });
  await page.keyboard.press('Escape');
  expect(await stan(page)).toBe('RUNDA');
});

test('blok Shift zmniejsza obrażenia od przeciwnika', async ({ page }) => {
  await otworz(page);
  await page.keyboard.press('Enter');
  await krok(page, 130);
  // blok trzymany po 0,5 s i puszczany na jeden krok: przeciwnik nie bije w blok trzymany bez przerwy (D18)
  for (let i = 0; i < 40; i++) {
    await page.keyboard.down('Shift');
    await krok(page, 60);
    await page.keyboard.up('Shift');
    await krok(page, 1);
  }
  const r = await runda(page);
  expect(r.statystyki.zablokowane).toBeGreaterThan(0);
  expect((100 - r.gracz.hp) % 3).toBe(0);
});
