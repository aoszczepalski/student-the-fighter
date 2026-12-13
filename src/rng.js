/** Generator liczb losowych z ziarnem (mulberry32). Ten sam seed daje tę samą walkę, więc testy są powtarzalne. */
export function utworzRng(seed = 1) {
  let a = (seed >>> 0) || 1;
  return function losowa() {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
