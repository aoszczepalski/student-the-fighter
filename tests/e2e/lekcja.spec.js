/* E2E trybu lekcji: zwój, panel zadania z klawiatury, super cios, wzmocnienie przeciwnika, lista na ekranie wyniku.
   Oraz test panelu dla wszystkich 44 zadań (każde otwiera się, klucz działa, zła odpowiedź jest odrzucana). */
import { test, expect } from '@playwright/test';
import { otworz, stan, runda, krok, ustawPoziom } from './pomoc.js';

const lekcja = (page) => page.evaluate(() => window.__gra.lekcja);

function klawisze(z, poprawnie) {
  const p = z.poprawna;
  if (!Array.isArray(p)) {
    const L = z.typ === 'ABCDE' ? ['A', 'B', 'C', 'D', 'E'] : ['A', 'B', 'C', 'D'];
    return [(poprawnie ? p : L.find(l => l !== p)).toLowerCase()];
  }
  const k = v => v === 'TAK' ? 't' : v === 'NIE' ? 'n' : v.toLowerCase();
  const przeciw = { P: 'F', F: 'P', A: 'B', B: 'A', C: 'D', D: 'C' };
  if (poprawnie) return [k(p[0]), k(p[1])];
  if (z.typ === 'TN_ABC') return [k(p[0]), p[1] === 'A' ? 'b' : 'a'];
  return [k(p[0]), k(przeciw[p[1]])];
}

/** Czeka na zwój, podchodzi do niego klawiaturą i otwiera Enterem. Gracz blokuje, żeby przetrwać. */
async function podejdzDoZwoju(page) {
  await page.keyboard.down('Shift');
  for (let i = 0; i < 400 && !(await lekcja(page)).zwoj; i++) await krok(page, 12);
  await page.keyboard.up('Shift');
  const zw = (await lekcja(page)).zwoj;
  expect(zw).not.toBeNull();
  for (let i = 0; i < 300; i++) {
    const r = await runda(page), l = await lekcja(page);
    if (!l.zwoj) break;
    if (Math.abs(r.gracz.x - l.zwoj.x) <= 100) break;
    const kl = l.zwoj.x > r.gracz.x ? 'ArrowRight' : 'ArrowLeft';
    await page.keyboard.down(kl); await krok(page, 4); await page.keyboard.up(kl);
  }
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => window.__gra.stan === 'PYTANIE' && window.__gra.panel);
}

test('tryb lekcji: zwój, dobra odpowiedź = super cios i +10 HP, zła = wzmocnienie, lista zgodna z odpowiedziami', async ({ page }) => {
  const bledy = await otworz(page);
  await ustawPoziom(page, 'latwy');
  const menu = (await page.evaluate(() => window.__gra.ustawienia)).menu;
  for (let i = 0; i < menu.indexOf('lekcja'); i++) await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  expect(await page.evaluate(() => window.__gra.ekranMenu)).toBe('lekcja');
  await page.screenshot({ path: (process.env.ZRZUTY || 'test-results/zrzuty') + '/08-lekcja-wybor.png' });
  await page.keyboard.press('Enter');
  expect(await stan(page)).toBe('RUNDA');
  expect(await page.evaluate(() => window.__gra.tryb)).toBe('lekcja');
  await krok(page, 130);

  // 1. dobra odpowiedź
  await podejdzDoZwoju(page);
  await krok(page, 60);
  await page.screenshot({ path: (process.env.ZRZUTY || 'test-results/zrzuty') + '/09-lekcja-zadanie.png' });
  let l = await lekcja(page);
  const przed = await runda(page);
  for (const k of klawisze(l.biezace, true)) await page.keyboard.press(k);
  expect((await page.evaluate(() => window.__gra.panel)).wynik).toBe('dobrze');
  for (let i = 0; i < 60 && (await stan(page)) !== 'RUNDA'; i++) await krok(page, 3);
  expect(await stan(page)).toBe('RUNDA');
  const po = await runda(page);
  expect(po.wrog.hp).toBe(Math.max(0, przed.wrog.hp - 25));
  expect(po.gracz.hp).toBe(Math.min(100, przed.gracz.hp + 10));
  const pierwsze = (await lekcja(page)).wyniki[0];
  expect(pierwsze.poprawna).toBe(true);

  // 2. zła odpowiedź: poprawna pokazana 3 s, potem wzmocnienie przeciwnika
  await podejdzDoZwoju(page);
  l = await lekcja(page);
  for (const k of klawisze(l.biezace, false)) await page.keyboard.press(k);
  expect((await page.evaluate(() => window.__gra.panel)).wynik).toBe('zle');
  await krok(page, 30);
  await page.screenshot({ path: (process.env.ZRZUTY || 'test-results/zrzuty') + '/10-lekcja-zla-odpowiedz.png' });
  await krok(page, 300);
  expect(await stan(page)).toBe('PYTANIE');
  await krok(page, 40);
  expect(await stan(page)).toBe('RUNDA');
  expect((await runda(page)).wzmocnienie).toBeGreaterThan(4.5);

  // 3. koniec rundy i lista do omówienia
  for (let i = 0; i < 80 && (await runda(page)).faza !== 'koniec'; i++) await krok(page, 300);
  await krok(page, 160);
  expect(await stan(page)).toBe('WYNIK');
  await page.screenshot({ path: (process.env.ZRZUTY || 'test-results/zrzuty') + '/11-lekcja-wynik.png' });
  await page.keyboard.press('k');
  const lista = await page.evaluate(() => window.__ostatniaLista);
  l = await lekcja(page);
  expect(lista).toBe(l.lista);
  for (const w of l.wyniki) {
    if (w.poprawna) expect(lista).toContain(w.id);
    else expect(lista).toContain('zadanie ' + w.id + ': poprawna odpowiedź ' + w.klucz);
  }
  expect(bledy).toEqual([]);
});

test('panel zadania działa dla wszystkich 44 zadań (obrazek, klawiatura, klucz, odrzucenie złej odpowiedzi)', async ({ page }) => {
  const bledy = [];
  page.on('pageerror', e => bledy.push(e.message));
  await page.goto('/tests/e2e/panel-strona.html');
  await page.waitForFunction(() => window.gotowe);
  const wyniki = await page.evaluate(() => window.sprawdzWszystkie());
  expect(wyniki.length).toBe(44);
  for (const w of wyniki) {
    expect(w.obraz, 'obrazek zadania ' + w.id).toBe(true);
    expect(w.commitDobrze, 'zatwierdzenie ' + w.id).toBe('commit');
    expect(w.dobrze, 'poprawna odpowiedź ' + w.id).toBe(true);
    expect(w.zle, 'zła odpowiedź ' + w.id).toBe(false);
  }
  expect(new Set(wyniki.map(w => w.typ))).toEqual(new Set(['ABCD', 'ABCDE', 'PF2', 'LUKI2', 'TN_ABC']));
  expect(bledy).toEqual([]);
});
