/* Pogoda: mapowanie kodów WMO, walidacja odpowiedzi, obsługa błędów sieci i limitu czasu. */
import { assert } from './assert.js';
import { POGODA } from '../../src/config.js';
import { mapujKod, parsujPogode, pobierzPogode, KODY_WMO, znanyKod, adresMocka, tekstEtykiety, adresApi } from '../../src/weather.js';

const DESZCZOWE = [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 97, 99];
const SNIEZNE = [71, 73, 75, 77, 85, 86];
const POGODNE = [0, 1, 2, 3, 45, 48];

const odpowiedz = (status, tekst) => Promise.resolve({ ok: status >= 200 && status < 300, status, text: () => Promise.resolve(tekst) });
const poprawna = (kod, opad = 0) => JSON.stringify({ current: { time: '2026-12-13T11:15', weather_code: kod, precipitation: opad, is_day: 1 } });

export default function (t, zasoby) {
  t('pogoda: każdy kod WMO 0-99 mapuje się poprawnie albo jest odrzucany', () => {
    for (let kod = 0; kod <= 99; kod++) {
      const p = parsujPogode({ current: { weather_code: kod, precipitation: 0 } });
      if (DESZCZOWE.includes(kod) || SNIEZNE.includes(kod)) { assert.ok(p.ok, 'kod ' + kod); assert.rowne(p.wyglad, 'deszcz', 'kod ' + kod); }
      else if (POGODNE.includes(kod)) { assert.ok(p.ok, 'kod ' + kod); assert.rowne(p.wyglad, 'pogodnie', 'kod ' + kod); }
      else { assert.ok(!p.ok, 'kod spoza tabeli WMO ' + kod + ' musi być odrzucony'); assert.rowne(p.powod, 'nieczytelna'); }
    }
    assert.rowne(Object.keys(KODY_WMO).length, DESZCZOWE.length + SNIEZNE.length + POGODNE.length);
  });

  t('pogoda: opad większy od zera przy kodzie pochmurno daje deszcz', () => {
    const m = mapujKod(3, 0.4);
    assert.rowne(m.wyglad, 'deszcz'); assert.ok(m.etykieta.includes('opady'));
  });

  t('pogoda: burza ustawia błyskawice, śnieg ma etykietę śniegu', () => {
    assert.ok(mapujKod(95).burza); assert.ok(!mapujKod(61).burza);
    assert.ok(mapujKod(73).snieg); assert.ok(mapujKod(73).etykieta.includes('śnieg'));
  });

  t('pogoda: prawdziwa zapisana odpowiedź Open-Meteo parsuje się', async () => {
    const dane = await zasoby.wczytajJSON('tests/fixtures/open-meteo-real.json');
    const p = parsujPogode(dane);
    assert.ok(p.ok); assert.rowne(p.kod, 3); assert.rowne(p.wyglad, 'pogodnie'); assert.rowne(p.czas, '2026-12-13T11:15');
  });

  t('pogoda: kontrolowane odpowiedzi z mocks/ przechodzą przez ten sam parser', async () => {
    assert.rowne(parsujPogode(await zasoby.wczytajJSON('mocks/deszcz.json')).wyglad, 'deszcz');
    assert.rowne(parsujPogode(await zasoby.wczytajJSON('mocks/pogodnie.json')).wyglad, 'pogodnie');
    assert.ok(parsujPogode(await zasoby.wczytajJSON('mocks/burza.json')).burza);
    assert.ok(!parsujPogode(await zasoby.wczytajJSON('mocks/smieci.json')).ok);
    assert.ok(!(await zasoby.istnieje(adresMocka('blad'))), 'mock błędu celowo nie istnieje (HTTP 404)');
  });

  t('pogoda: nieczytelne odpowiedzi (brak pola, null, string, pusty obiekt, tablica) są odrzucane', () => {
    const zle = [null, undefined, 'deszcz', 42, [], {}, { current: null }, { current: {} },
      { current: { weather_code: '61', precipitation: 0 } }, { current: { weather_code: 61 } },
      { current: { weather_code: 61, precipitation: null } }, { current: { weather_code: 61.5, precipitation: 0 } },
      { current: { weather_code: 61, precipitation: -1 } }, { current: { weather_code: 61, precipitation: NaN } }];
    for (const d of zle) { const p = parsujPogode(d); assert.ok(!p.ok, JSON.stringify(d)); assert.rowne(p.powod, 'nieczytelna'); }
  });

  t('pobieranie: poprawna odpowiedź HTTP 200', async () => {
    const p = await pobierzPogode({ url: 'x', fetchImpl: () => odpowiedz(200, poprawna(63, 1.2)) });
    assert.ok(p.ok); assert.rowne(p.wyglad, 'deszcz'); assert.rowne(p.miasto, 'Warszawa');
    assert.rowne(tekstEtykiety(p), 'Warszawa: deszcz (kod 63)');
  });

  t('pobieranie: HTTP 500 daje komunikat i arenę domyślną', async () => {
    const p = await pobierzPogode({ url: 'x', fetchImpl: () => odpowiedz(500, 'Internal Server Error') });
    assert.ok(!p.ok); assert.rowne(p.powod, 'http'); assert.rowne(p.komunikat, POGODA.komunikatBledu); assert.rowne(p.wyglad, 'pogodnie');
    assert.rowne(tekstEtykiety(p), 'Warszawa: Nie udało się pobrać pogody. Gramy na arenie domyślnej.');
  });

  t('pobieranie: błąd sieci (zablokowane żądanie) daje komunikat i arenę domyślną', async () => {
    const p = await pobierzPogode({ url: 'x', fetchImpl: () => Promise.reject(new TypeError('Failed to fetch')) });
    assert.ok(!p.ok); assert.rowne(p.powod, 'siec'); assert.rowne(p.wyglad, 'pogodnie');
  });

  t('pobieranie: HTML zamiast JSON jest odpowiedzią nieczytelną', async () => {
    const p = await pobierzPogode({ url: 'x', fetchImpl: () => odpowiedz(200, '<!DOCTYPE html><h1>Proxy</h1>') });
    assert.ok(!p.ok); assert.rowne(p.powod, 'nieczytelna');
  });

  t('pobieranie: brak odpowiedzi kończy się po limicie czasu', async () => {
    const start = Date.now();
    const p = await pobierzPogode({ url: 'x', timeoutMs: 80, fetchImpl: (u, o) => new Promise((res, rej) => { if (o && o.signal) o.signal.addEventListener('abort', () => rej(Object.assign(new Error('abort'), { name: 'AbortError' }))); }) });
    assert.ok(!p.ok); assert.rowne(p.powod, 'timeout');
    assert.ok(Date.now() - start < 1000, 'limit czasu nie zadziałał');
  });

  t('pobieranie: adres API bez klucza, z miastem z konfiguracji', () => {
    const u = adresApi();
    assert.ok(u.startsWith('https://api.open-meteo.com/v1/forecast?'));
    assert.ok(u.includes('latitude=52.23') && u.includes('longitude=21.01') && u.includes('current=weather_code,precipitation'));
    assert.ok(!/key|token|apikey/i.test(u));
    assert.ok(znanyKod(0) && !znanyKod(4));
  });
}
