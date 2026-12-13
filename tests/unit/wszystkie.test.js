/* Uruchamia wspólne specyfikacje z tests/spec w runnerze node:test.
   Komenda: node --test tests/unit/ */
import { test } from 'node:test';
import { readFile, access, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { SPECYFIKACJE } from '../spec/lista.js';

const KORZEN = fileURLToPath(new URL('../../', import.meta.url));
const zasoby = {
  srodowisko: 'node',
  wczytajTekst: p => readFile(join(KORZEN, p), 'utf8'),
  wczytajJSON: async p => JSON.parse(await readFile(join(KORZEN, p), 'utf8')),
  istnieje: p => access(join(KORZEN, p)).then(() => true, () => false),
  async listaPlikow(katalog, rozszerzenia) {
    const wynik = [];
    async function idz(d) {
      for (const w of await readdir(join(KORZEN, d), { withFileTypes: true })) {
        const s = d + '/' + w.name;
        if (w.isDirectory()) { if (!['node_modules', '.git', 'fixtures', 'test-results', 'playwright-report'].includes(w.name)) await idz(s); }
        else if (rozszerzenia.some(r => w.name.endsWith(r))) wynik.push(s.replace(/^\.\//, ''));
      }
    }
    await idz(katalog);
    return wynik;
  }
};

for (const spec of SPECYFIKACJE) {
  spec((nazwa, fn) => test(nazwa, () => fn(zasoby)), zasoby);
}
