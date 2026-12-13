/* Dźwięki walki syntezowane w przeglądarce (Web Audio API). Żadnych plików z nieznanym źródłem.
   Wycisz: M (stan zapisany w localStorage, z obsługą braku dostępu). */

const KLUCZ = 'stf.v1.mute';

export class Dzwieki {
  constructor() {
    this.ctx = null;
    this.mute = false;
    try { this.mute = localStorage.getItem(KLUCZ) === '1'; } catch (e) { this.mute = false; }
  }

  /** Kontekst audio tworzony po pierwszym geście (wymóg przeglądarek). */
  odblokuj() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {}); return; }
    try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { this.ctx = null; }
  }

  przelacz() {
    this.mute = !this.mute;
    try { localStorage.setItem(KLUCZ, this.mute ? '1' : '0'); } catch (e) { /* tryb bez zapisu */ }
    return this.mute;
  }

  _ok() { return this.ctx && !this.mute && this.ctx.state === 'running'; }

  _ton(typ, f0, f1, czas, glosnosc = 0.25, opoznienie = 0) {
    const c = this.ctx, t = c.currentTime + opoznienie;
    const o = c.createOscillator(), g = c.createGain();
    o.type = typ; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + czas);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(glosnosc, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + czas);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + czas + 0.02);
  }

  _szum(czas, f, q, glosnosc = 0.3, opoznienie = 0, fKoniec = null) {
    const c = this.ctx, t = c.currentTime + opoznienie;
    const n = Math.floor(c.sampleRate * czas), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = c.createBufferSource(); src.buffer = buf;
    const fl = c.createBiquadFilter(); fl.type = 'bandpass'; fl.frequency.setValueAtTime(f, t); fl.Q.value = q;
    if (fKoniec) fl.frequency.exponentialRampToValueAtTime(fKoniec, t + czas);
    const g = c.createGain(); g.gain.setValueAtTime(glosnosc, t); g.gain.exponentialRampToValueAtTime(0.0001, t + czas);
    src.connect(fl).connect(g).connect(c.destination); src.start(t);
  }

  zamach() { if (!this._ok()) return; this._szum(0.16, 900, 1.2, 0.22, 0, 2600); }
  trafienie() { if (!this._ok()) return; this._ton('triangle', 180, 60, 0.14, 0.45); this._szum(0.09, 1800, 0.8, 0.35); }
  blok() { if (!this._ok()) return; this._ton('square', 1300, 900, 0.09, 0.12); this._ton('sine', 2600, 2400, 0.18, 0.08); }
  gong() { if (!this._ok()) return; for (const [f, g] of [[110, 0.35], [167, 0.18], [231, 0.12], [298, 0.08]]) this._ton('sine', f, f * 0.98, 1.6, g); }
  wygrana() { if (!this._ok()) return; [523, 659, 784, 1046].forEach((f, i) => this._ton('triangle', f, f, 0.32, 0.22, i * 0.13)); }
  porazka() { if (!this._ok()) return; [392, 330, 262].forEach((f, i) => this._ton('sawtooth', f, f * 0.97, 0.3, 0.1, i * 0.18)); }
  dobrze() { if (!this._ok()) return; this._ton('sine', 880, 880, 0.12, 0.25); this._ton('sine', 1320, 1320, 0.25, 0.22, 0.1); }
  zle() { if (!this._ok()) return; this._ton('square', 160, 120, 0.3, 0.12); }
  zwoj() { if (!this._ok()) return; [988, 1319].forEach((f, i) => this._ton('triangle', f, f, 0.15, 0.15, i * 0.08)); }
  klik() { if (!this._ok()) return; this._ton('sine', 660, 660, 0.05, 0.12); }
}
