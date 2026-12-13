/* Styl tekstów: w dokumentacji, interfejsie i kodzie nie ma pauzy, półpauzy ani podwójnego myślnika.
   Test plikowy, działa w Node (w przeglądarce sprawdza listę plików ze strony głównej). */
import { assert } from './assert.js';

const PAUZY = new RegExp('[' + String.fromCharCode(0x2014, 0x2013) + ']');
const PODWOJNY = /(^|[^-!<\w])--(?![->\w])/m; // samodzielne "--" w tekście (nie operator i-- ani komentarz HTML)

export default function (t, zasoby) {
  t('styl: brak pauzy, półpauzy i podwójnego myślnika w README, docs, kodzie i UI', async () => {
    let pliki;
    if (zasoby.srodowisko === 'node') {
      pliki = [
        ...(await zasoby.listaPlikow('.', ['.md'])).filter(p => !p.startsWith('node_modules')),
        ...(await zasoby.listaPlikow('src', ['.js'])),
        ...(await zasoby.listaPlikow('tests', ['.js', '.mjs'])),
        'index.html', 'testy.html', 'przygoda/index.html'
      ];
    } else {
      pliki = ['README.md', 'index.html', 'testy.html', 'przygoda/index.html', 'src/main.js', 'src/config.js', 'src/render/screens.js', 'src/panel.js', 'src/weather.js'];
    }
    const bledy = [];
    for (const p of pliki) {
      if (!(await zasoby.istnieje(p))) continue;
      const tekst = await zasoby.wczytajTekst(p);
      tekst.split('\n').forEach((linia, i) => {
        if (PAUZY.test(linia)) bledy.push(p + ':' + (i + 1) + ' pauza lub półpauza');
        if ((p.endsWith('.md') || p.endsWith('.html')) && PODWOJNY.test(linia) && !linia.includes('<!--') && !linia.includes('-->')) bledy.push(p + ':' + (i + 1) + ' podwójny myślnik');
      });
    }
    assert.ok(bledy.length === 0, bledy.slice(0, 15).join('\n'));
  });
}
