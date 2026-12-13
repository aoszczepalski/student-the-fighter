/* Pogoda z Open-Meteo (bez klucza API). Dwie warstwy:
   1) czyste funkcje: mapujKod, parsujPogode (testowane w Node),
   2) cienka warstwa sieci: pobierzPogode (fetch z limitem czasu, nigdy nie rzuca wyjątku). */
import { POGODA } from './config.js';

/** Kody WMO, które zwraca Open-Meteo, z polskimi etykietami (dokumentacja open-meteo.com/en/docs). */
export const KODY_WMO = {
  0: 'bezchmurnie', 1: 'przeważnie pogodnie', 2: 'częściowe zachmurzenie', 3: 'pochmurno',
  45: 'mgła', 48: 'mgła osadzająca szadź',
  51: 'słaba mżawka', 53: 'mżawka', 55: 'gęsta mżawka',
  56: 'słaba marznąca mżawka', 57: 'gęsta marznąca mżawka',
  61: 'słaby deszcz', 63: 'deszcz', 65: 'ulewa',
  66: 'słaby marznący deszcz', 67: 'silny marznący deszcz',
  71: 'słaby śnieg', 73: 'śnieg', 75: 'intensywny śnieg', 77: 'ziarnisty śnieg',
  80: 'przelotny deszcz', 81: 'przelotne opady deszczu', 82: 'gwałtowna ulewa',
  85: 'przelotny śnieg', 86: 'intensywne opady śniegu',
  95: 'burza', 96: 'burza z gradem', 97: 'silna burza', 99: 'burza z silnym gradem'
};

const DESZCZ = new Set([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 97, 99]);
const SNIEG = new Set([71, 73, 75, 77, 85, 86]);
const BURZA = new Set([95, 96, 97, 99]);

/** Czy kod jest znanym kodem WMO zwracanym przez Open-Meteo. */
export function znanyKod(kod) {
  return Number.isInteger(kod) && Object.prototype.hasOwnProperty.call(KODY_WMO, kod);
}

/** Kod WMO + opad (mm w ostatniej godzinie) -> wygląd areny. Śnieg też daje arenę deszczową (D3). */
export function mapujKod(kod, opad = 0) {
  const etykieta = KODY_WMO[kod];
  let wyglad = 'pogodnie';
  if (DESZCZ.has(kod) || SNIEG.has(kod)) wyglad = 'deszcz';
  else if (typeof opad === 'number' && opad > 0) wyglad = 'deszcz';
  return {
    wyglad,
    etykieta: (opad > 0 && !DESZCZ.has(kod) && !SNIEG.has(kod)) ? etykieta + ', opady' : etykieta,
    snieg: SNIEG.has(kod),
    burza: BURZA.has(kod)
  };
}

/** Sprawdza strukturę odpowiedzi Open-Meteo i zwraca warunek albo powód odrzucenia. Nigdy nie rzuca. */
export function parsujPogode(dane) {
  if (dane === null || typeof dane !== 'object' || Array.isArray(dane)) return { ok: false, powod: 'nieczytelna' };
  const c = dane.current;
  if (c === null || typeof c !== 'object') return { ok: false, powod: 'nieczytelna' };
  const kod = c.weather_code;
  const opad = c.precipitation;
  if (!znanyKod(kod)) return { ok: false, powod: 'nieczytelna' };
  if (typeof opad !== 'number' || !Number.isFinite(opad) || opad < 0) return { ok: false, powod: 'nieczytelna' };
  const m = mapujKod(kod, opad);
  return { ok: true, kod, opad, czas: typeof c.time === 'string' ? c.time : null, ...m };
}

/** Adres prawdziwego API dla miasta z konfiguracji. */
export function adresApi(cfg = POGODA) {
  return 'https://api.open-meteo.com/v1/forecast?latitude=' + cfg.szerokosc + '&longitude=' + cfg.dlugosc +
    '&current=weather_code,precipitation,is_day&timezone=Europe%2FWarsaw';
}

/** Parametr ?pogoda= -> adres kontrolowanej odpowiedzi (albo null, gdy brak parametru). */
export const MOCKI = { pogodnie: 'mocks/pogodnie.json', deszcz: 'mocks/deszcz.json', burza: 'mocks/burza.json', smieci: 'mocks/smieci.json', blad: 'mocks/brak-pliku-blad-404.json' };
export function adresMocka(param) {
  return Object.prototype.hasOwnProperty.call(MOCKI, param) ? MOCKI[param] : null;
}

/** Pobiera i parsuje pogodę. Zwraca {ok:true, ...} albo {ok:false, powod, komunikat}. Nigdy nie rzuca. */
export async function pobierzPogode({ url = adresApi(), fetchImpl = globalThis.fetch, timeoutMs = POGODA.timeoutMs } = {}) {
  const blad = (powod) => ({ ok: false, powod, komunikat: POGODA.komunikatBledu, wyglad: POGODA.wygladDomyslny });
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  let licznik = null;
  const limit = new Promise(res => { licznik = setTimeout(() => { if (ctrl) ctrl.abort(); res('timeout'); }, timeoutMs); });
  try {
    const odp = await Promise.race([fetchImpl(url, ctrl ? { signal: ctrl.signal, cache: 'no-store' } : {}), limit]);
    if (odp === 'timeout') return blad('timeout');
    if (!odp || !odp.ok) return blad('http');
    const tekst = await Promise.race([odp.text(), limit]);
    if (tekst === 'timeout') return blad('timeout');
    let dane;
    try { dane = JSON.parse(tekst); } catch (e) { return blad('nieczytelna'); }
    const wynik = parsujPogode(dane);
    if (!wynik.ok) return blad('nieczytelna');
    return { ...wynik, miasto: POGODA.miasto, zrodlo: url };
  } catch (e) {
    return blad(e && e.name === 'AbortError' ? 'timeout' : 'siec');
  } finally {
    clearTimeout(licznik);
  }
}

/** Tekst etykiety na arenie, np. "Warszawa: deszcz (kod 61)". */
export function tekstEtykiety(p) {
  if (!p) return POGODA.miasto + ': ładowanie pogody...';
  if (!p.ok) return POGODA.miasto + ': brak danych, arena domyślna';
  return (p.miasto || POGODA.miasto) + ': ' + p.etykieta + ' (kod ' + p.kod + ')';
}
