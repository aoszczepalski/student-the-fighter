"""Generuje dźwięki przygody (assets/audio/*.mp3) syntezą, bez cudzych nagrań.
Użycie: python3 tests/narzedzia-dzwieki.py  (wymaga numpy i ffmpeg)."""
import numpy as np, subprocess, os, tempfile, wave

SR = 44100
def t(s): return np.linspace(0, s, int(SR * s), endpoint=False)
def obw(n, a=0.005, r=0.1):
    e = np.ones(n); na, nr = int(SR * a), int(SR * r)
    e[:na] = np.linspace(0, 1, na); e[-nr:] *= np.linspace(1, 0, nr); return e
def ton(f, s, typ='sin', glosn=0.5):
    x = t(s); faza = 2 * np.pi * np.cumsum(np.full(len(x), f) if np.isscalar(f) else f) / SR
    y = np.sin(faza) if typ == 'sin' else (np.sign(np.sin(faza)) * 0.6 if typ == 'kw' else 2 * (faza / (2 * np.pi) % 1) - 1)
    return y * glosn
def szum(s): return np.random.default_rng(7).uniform(-1, 1, int(SR * s))
def zapisz(nazwa, y):
    y = np.clip(y / max(1e-9, np.max(np.abs(y))) * 0.85, -1, 1)
    with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as f: sciezka = f.name
    with wave.open(sciezka, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype(np.int16).tobytes())
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', sciezka, '-b:a', '96k', 'assets/audio/' + nazwa + '.mp3'], check=True)
    os.remove(sciezka)

# ding: dobra odpowiedź
d = 0.6; zapisz('ding', (ton(1320, d) + 0.5 * ton(2640, d)) * np.exp(-t(d) * 6))
# buzz: zła odpowiedź
d = 0.4; zapisz('buzz', ton(140, d, 'kw') * obw(int(SR * d), 0.01, 0.08))
# whoosh: zamach / przejście
d = 0.45; n = szum(d); kernel = np.ones(30) / 30; n = np.convolve(n, kernel, 'same'); zapisz('whoosh', n * np.sin(np.pi * t(d) / d) ** 2)
# hit: cios
d = 0.16; zapisz('hit', (ton(np.linspace(180, 50, int(SR * d)), d) + 0.4 * szum(d)) * np.exp(-t(d) * 25))
# puf: znikanie wroga
d = 0.4; n = np.convolve(szum(d), np.ones(80) / 80, 'same'); zapisz('puf', n * np.exp(-t(d) * 9))
# telegraf: pisanie dialogu
d = 0.28; zapisz('telegraf', sum(ton(1800, d) * ((t(d) > k * 0.07) & (t(d) < k * 0.07 + 0.03)) for k in range(4)))
# gong: start świata
d = 2.6; zapisz('gong', sum(g * ton(f, d) for f, g in [(110, 1), (167, .5), (231, .35), (298, .2), (377, .12)]) * np.exp(-t(d) * 1.6))
# fanfara: koniec świata
nuty = [523, 659, 784, 1046, 784, 1046]; dl = [0.18, 0.18, 0.18, 0.4, 0.15, 0.9]
zapisz('fanfara', np.concatenate([(ton(f, s, 'pila', .3) * 0.4 + ton(f, s) * 0.6) * obw(int(SR * s), 0.01, 0.06) for f, s in zip(nuty, dl)]))
# muzyka_tla: spokojna pętla pentatoniczna 22,8 s
rng = np.random.default_rng(3); skala = [262, 294, 330, 392, 440, 523, 587, 659]; takt = 0.38
mel = []
for i in range(60):
    f = skala[(i * 3 + int(rng.integers(0, 3))) % len(skala)] if i % 8 != 7 else 0
    s = takt; y = ton(f, s) * 0.35 * np.exp(-t(s) * 3) if f else np.zeros(int(SR * s)); mel.append(y)
mel = np.concatenate(mel)
bas = np.concatenate([ton(f, takt * 4) * 0.25 * obw(int(SR * takt * 4), 0.02, 0.2) for f in [131, 110, 147, 98] * 4])[:len(mel)]
mel[:len(bas)] += bas
zapisz('muzyka_tla', mel)
print('ok')
