// Prosty serwer plików statycznych do testów i uruchomienia lokalnego (bez zależności).
// Użycie: node tests/serwer.mjs [port]
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const KORZEN = fileURLToPath(new URL('..', import.meta.url));
const TYPY = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.md': 'text/markdown; charset=utf-8', '.css': 'text/css', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };
const port = Number(process.argv[2] || process.env.PORT || 8080);

createServer(async (req, res) => {
  try {
    const sciezka = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let plik = normalize(join(KORZEN, sciezka));
    if (!plik.startsWith(KORZEN)) { res.writeHead(403).end(); return; }
    if ((await stat(plik).catch(() => null))?.isDirectory()) plik = join(plik, 'index.html');
    const dane = await readFile(plik);
    res.writeHead(200, { 'Content-Type': TYPY[extname(plik)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(dane);
  } catch (e) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Nie znaleziono');
  }
}).listen(port, () => console.log('Serwer: http://localhost:' + port));
