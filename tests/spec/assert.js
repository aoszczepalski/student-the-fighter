/* Minimalne asercje działające w Node i w przeglądarce (strona testy.html). */
export class BladAsercji extends Error {}
const opis = v => { try { return JSON.stringify(v); } catch (e) { return String(v); } };

export const assert = {
  ok(v, m = 'oczekiwano prawdy') { if (!v) throw new BladAsercji(m); },
  rowne(a, b, m = '') { if (a !== b) throw new BladAsercji((m ? m + ': ' : '') + 'oczekiwano ' + opis(b) + ', jest ' + opis(a)); },
  gleboko(a, b, m = '') { if (opis(a) !== opis(b)) throw new BladAsercji((m ? m + ': ' : '') + 'oczekiwano ' + opis(b) + ', jest ' + opis(a)); },
  okolo(a, b, eps = 1e-6, m = '') { if (Math.abs(a - b) > eps) throw new BladAsercji((m ? m + ': ' : '') + 'oczekiwano ~' + b + ', jest ' + a); },
  wZakresie(v, min, max, m = '') { if (!(v >= min && v <= max)) throw new BladAsercji((m ? m + ': ' : '') + v + ' poza [' + min + ', ' + max + ']'); }
};
