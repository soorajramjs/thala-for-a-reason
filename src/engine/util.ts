// Small maths helpers shared by the proof methods. Everything here is exact or clearly rounded.

export const PHI = (1 + Math.sqrt(5)) / 2;

// First 200 decimals of pi (after "3.").
export const PI_DECIMALS =
  "14159265358979323846264338327950288419716939937510582097494459230781640628620899862803482534211706798214808651328230664709384460955058223172535940812848111745028410270193852110555964462294895493038196";

// First 100 decimals of e (after "2."), checked against a high-precision series.
export const E_DECIMALS =
  "7182818284590452353602874713526624977572470936999595749669676277240766303535475945713821785251664274";

/** Format a number for the screen: Indian digit grouping for integers, up to 3 decimals otherwise. */
export function fmt(n: number | bigint): string {
  if (typeof n === "bigint") return n.toLocaleString("en-IN");
  if (!Number.isFinite(n)) return "∞";
  if (Number.isInteger(n)) return n.toLocaleString("en-IN");
  return Number(n.toFixed(3)).toString();
}

export function digitSum(n: number | bigint | string): number {
  return String(n)
    .split("")
    .reduce((a, d) => a + (d >= "0" && d <= "9" ? Number(d) : 0), 0);
}

/** Repeatedly add digits until one digit is left. Returns the chain as lines and the final digit. */
export function rootChain(n: number | bigint): { lines: string[]; value: number } {
  const lines: string[] = [];
  let cur: number | bigint = n < 0 ? -n : n;
  while (String(cur).length > 1) {
    const digits = String(cur).split("");
    const s = digitSum(cur);
    lines.push(`${fmt(cur)} → ${digits.join("+")} = ${s}`);
    cur = s;
  }
  return { lines, value: Number(cur) };
}

export function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}

export function sieve(limit: number): boolean[] {
  const isP = new Array<boolean>(limit + 1).fill(true);
  isP[0] = false;
  if (limit >= 1) isP[1] = false;
  for (let i = 2; i * i <= limit; i++) if (isP[i]) for (let j = i * i; j <= limit; j += i) isP[j] = false;
  return isP;
}

export function isPrime(n: number): boolean {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
  return true;
}

export function collatzSteps(n: number, cap = 10000): number | null {
  let k = 0;
  while (n !== 1) {
    n = n % 2 === 0 ? n / 2 : 3 * n + 1;
    if (++k > cap) return null;
  }
  return k;
}

export function totient(n: number): number {
  let result = n;
  let m = n;
  for (let p = 2; p * p <= m; p++) {
    if (m % p === 0) {
      while (m % p === 0) m /= p;
      result -= result / p;
    }
  }
  if (m > 1) result -= result / m;
  return result;
}

/** Deterministic 32-bit hash (FNV-1a) of a string. */
export function hash(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Small seeded random generator (mulberry32). */
export function rng(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(arr: T[], rand: () => number): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
