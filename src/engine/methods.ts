// The proof ladder. The input is first turned into ONE number, N (see run.ts).
// Every method below then does real maths on N alone and shows its working.
// A method returns null when it does not apply to this N (e.g. log of 0); it is then never picked.

import { PHI, PI_DECIMALS, collatzSteps, digitSum, fmt, gcd, isPrime, rootChain, sieve, totient } from "./util";

export type Tier = "A" | "B" | "C" | "D" | "E";

export interface Ctx {
  N: number; // the one number every method works on
  d: number[]; // N's digits
  words: string; // N in English words, e.g. "one hundred ten"
}

export interface Working {
  lines: string[];
  value: number;
  shown?: string;
}

export interface Method {
  id: string;
  tier: Tier;
  name: string;
  run: (c: Ctx) => Working | null;
}

const MORSE_DIGITS = ["-----", ".----", "..---", "...--", "....-", ".....", "-....", "--...", "---..", "----."];
const SCRABBLE: Record<string, number> = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1, M: 3, N: 1, O: 1, P: 3,
  Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8, Y: 4, Z: 10,
};
const T9_GROUPS = ["ABC", "DEF", "GHI", "JKL", "MNO", "PQRS", "TUV", "WXYZ"];
const VOWELS = new Set(["A", "E", "I", "O", "U"]);

const withRoot = (head: string[], n: number | bigint): Working => {
  const r = rootChain(n);
  return { lines: [...head, ...r.lines], value: r.value };
};
const letters = (s: string) => [...s.toUpperCase()].filter((ch) => ch >= "A" && ch <= "Z");
const pad = (xs: number[], n: number, fill = 0) => [...new Array(Math.max(0, n - xs.length)).fill(fill), ...xs].slice(-n);
const reverseNum = (n: number) => Number(String(n).split("").reverse().join(""));

const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve",
  "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

/** English words for a whole number, e.g. 110 → "one hundred ten". */
export function toWords(n: number): string {
  if (n < 20) return ONES[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : "");
  if (n < 1000) return `${ONES[Math.floor(n / 100)]} hundred${n % 100 ? ` ${toWords(n % 100)}` : ""}`;
  if (n < 1_000_000) return `${toWords(Math.floor(n / 1000))} thousand${n % 1000 ? ` ${toWords(n % 1000)}` : ""}`;
  return `${toWords(Math.floor(n / 1_000_000))} million${n % 1_000_000 ? ` ${toWords(n % 1_000_000)}` : ""}`;
}

export function toRoman(n: number): string | null {
  if (n < 1 || n > 3999) return null;
  const map: [number, string][] = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
  let out = "";
  for (const [v, s] of map) while (n >= v) { out += s; n -= v; }
  return out;
}

const divisors = (n: number) => {
  const out: number[] = [];
  for (let i = 1; i * i <= n; i++) if (n % i === 0) { out.push(i); if (i * i !== n) out.push(n / i); }
  return out.sort((a, b) => a - b);
};
const ordinal = (n: number) => `${fmt(n)}${n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th"}`;

export const METHODS: Method[] = [
  // ───────────── Tier E: famous problems, with bold assumptions ─────────────
  { id: "kaprekar", tier: "E", name: "Kaprekar's routine (always ends at 6174)", run: ({ N }) => {
      let n = String(N % 10000).padStart(4, "0");
      if (new Set(n).size === 1) return null;
      const chain = [n];
      let k = 0;
      while (n !== "6174" && k < 8) {
        const s = n.split("").sort();
        n = String(Number(s.slice().reverse().join("")) - Number(s.join(""))).padStart(4, "0");
        chain.push(n);
        k++;
      }
      return { lines: [`write ${fmt(N)} as 4 digits: ${chain[0]}`, `big-to-small minus small-to-big: ${chain.join(" → ")}`, `${k} rounds`], value: k }; } },
  { id: "konigsberg", tier: "E", name: "Seven Bridges of Königsberg", run: ({ N }) => {
      if (N < 1) return null;
      const b7 = N.toString(7);
      return { lines: ["Königsberg had 7 bridges, so count in sevens:", `${fmt(N)} in base 7 = ${b7}`, `${b7.split("").join(" + ")} = ${digitSum(b7)}`], value: digitSum(b7) }; } },
  { id: "monty", tier: "E", name: "Monty Hall problem", run: ({ N }) => {
      if (N < 3 || N > 100000) return null;
      return { lines: [`Assume ${fmt(N)} doors, one prize`, `switching wins with probability (n−1)/(n(n−2)) = ${fmt((N - 1) / (N * (N - 2)))}`, `the host opens n − 2 = ${fmt(N - 2)} doors`], value: N - 2 }; } },
  { id: "birthday", tier: "E", name: "Birthday paradox", run: ({ N }) => {
      if (N < 2 || N > 1_000_000) return null;
      let p = 1, k = 1;
      while (1 - p < 0.5) { p *= (N - k) / N; k++; }
      return { lines: [`Assume a year has ${fmt(N)} days`, `people needed for a 50% chance two share a birthday: ${k}`], value: k }; } },
  { id: "ramanujan", tier: "E", name: "Ramanujan's taxicab number, 1729", run: ({ N }) => {
      const d = Math.abs(N - 1729);
      return withRoot(["1729 = 1³ + 12³ = 9³ + 10³", `|${fmt(N)} − 1729| = ${fmt(d)}`], d); } },
  { id: "zeno", tier: "E", name: "Zeno's paradox: halve the distance to 7", run: ({ N }) => {
      if (Math.abs(N - 7) < 0.5) return null;
      let x = N, k = 0;
      while (Math.abs(x - 7) >= 0.5 && k < 60) { x = 7 + (x - 7) / 2; k++; }
      return { lines: [`start at ${fmt(N)}, halve the gap to 7 each step`, `after ${k} steps we are at ${fmt(x)}. Zeno says we never arrive.`, `steps taken: ${k}`], value: k }; } },
  { id: "golden", tier: "E", name: "Golden ratio φ: which Fibonacci number is it near", run: ({ N }) => {
      if (N < 1) return null;
      const n = Math.round(Math.log(N * Math.sqrt(5)) / Math.log(PHI));
      return { lines: ["F(n) ≈ φⁿ ÷ √5, with φ = 1.618…", `n = log_φ(${fmt(N)} × √5) ≈ ${n}`], value: n }; } },
  { id: "millennium", tier: "E", name: "The 7 Millennium Prize Problems", run: ({ N }) => {
      const r = N % 7;
      return { lines: ["There are 7 Millennium Prize Problems; 6 are unsolved.", "Assume you claim all 7 if your number divides by 7, else only the 6 unsolved", `${fmt(N)} mod 7 = ${r}`], value: r === 0 ? 7 : 6 }; } },
  { id: "dls", tier: "E", name: "Duckworth–Lewis–Stern (Thala edition)", run: ({ N }) => {
      if (N < 1) return null;
      const lost = N % 50;
      return { lines: ["Not the real DLS tables. Simplified:", `target ${fmt(N)}, overs lost = ${fmt(N)} mod 50 = ${lost}`, `par = ${fmt(N)} × (50 − ${lost}) ÷ 50`], value: (N * (50 - lost)) / 50 }; } },
  { id: "pigeonhole", tier: "E", name: "Pigeonhole principle", run: ({ N }) => {
      if (N < 1) return null;
      return { lines: [`${fmt(N)} people, 7 days of the week to be born on`, `some day has at least ⌈${fmt(N)}/7⌉ = ${Math.ceil(N / 7)} of them`], value: Math.ceil(N / 7) }; } },
  { id: "pi", tier: "E", name: "Find it inside the digits of π", run: ({ N }) => {
      const key = String(N);
      const at = PI_DECIMALS.indexOf(key);
      if (at < 0) return null;
      return withRoot([`π = 3.${PI_DECIMALS.slice(0, Math.min(at + key.length + 3, 40))}…`, `“${key}” first appears at decimal place ${at + 1}`], at + 1); } },
  { id: "nth-prime", tier: "E", name: "Count along the prime numbers", run: ({ N }) => {
      if (N < 1 || N > 50000) return null;
      let count = 0, p = 1;
      while (count < N) { p++; if (isPrime(p)) count++; }
      return withRoot(["list the primes in order: 2, 3, 5, 7, 11, 13, 17 …", `the ${ordinal(N)} prime in that list is ${fmt(p)}`], p); } },
  { id: "totient", tier: "E", name: "Euler's totient function φ(n)", run: ({ N }) =>
      N < 2 ? null : withRoot([`φ(${fmt(N)}) = how many numbers below ${fmt(N)} share no factor with it = ${fmt(totient(N))}`], totient(N)) },
  { id: "goldbach", tier: "E", name: "Goldbach's conjecture", run: ({ N }) => {
      const n = 2 * N;
      if (n < 4 || n > 2_000_000) return null;
      for (let p = 2; p <= n / 2; p++) if (isPrime(p) && isPrime(n - p))
        return { lines: [`every even number is two primes added: 2 × ${fmt(N)} = ${fmt(n)}`, `${fmt(n)} = ${p} + ${fmt(n - p)}; smallest prime used: ${p}`], value: p };
      return null; } },
  { id: "gauss", tier: "E", name: "Young Gauss's sum: 1 + 2 + … + N", run: ({ N }) => {
      if (N < 1) return null;
      const s = (N * (N + 1)) / 2;
      return withRoot([`pair first and last: ${fmt(N)} × ${fmt(N + 1)} ÷ 2 = ${fmt(s)}`], s); } },
  { id: "perfect", tier: "E", name: "Perfect-number test (add the proper divisors)", run: ({ N }) => {
      if (N < 2 || N > 1_000_000) return null;
      const ds = divisors(N).filter((x) => x < N);
      const s = ds.reduce((a, b) => a + b, 0);
      return withRoot([`divisors of ${fmt(N)} below itself: ${ds.length > 12 ? ds.slice(0, 12).join(", ") + " …" : ds.join(", ")}`, `they add up to ${fmt(s)}${s === N ? " (perfect!)" : s > N ? " (abundant)" : " (deficient)"}`], s); } },

  // ───────────── Tier D: algebra and calculus ─────────────
  { id: "quadratic", tier: "D", name: "Solve x² + x = N", run: ({ N }) => {
      const disc = 1 + 4 * N;
      return { lines: [`x² + x − ${fmt(N)} = 0`, `x = (−1 + √(1 + 4·${fmt(N)})) ÷ 2 = (−1 + √${fmt(disc)}) ÷ 2`], value: (-1 + Math.sqrt(disc)) / 2 }; } },
  { id: "linear", tier: "D", name: "Solve 7x = N", run: ({ N }) =>
      ({ lines: [`7x = ${fmt(N)}`, `x = ${fmt(N)} ÷ 7`], value: N / 7 }) },
  { id: "derivative", tier: "D", name: "Differentiate N's digits as a polynomial, x = 1", run: ({ d }) => {
      if (d.length < 2) return null;
      const co = [...d].reverse(); // units digit is the constant term
      const terms = co.map((n, i) => (i === 0 ? `${n}` : i === 1 ? `${n}x` : `${n}x^${i}`)).reverse().join(" + ");
      const v = co.reduce((a, n, i) => a + i * n, 0);
      return { lines: [`p(x) = ${terms}  (p(10) gives back the number)`, `p′(1) = ${co.map((n, i) => `${i}·${n}`).slice(1).join(" + ")} = ${v}`], value: v }; } },
  { id: "integral", tier: "D", name: "Integrate 1/x from 1 to N", run: ({ N }) =>
      N > 1 ? { lines: [`∫₁^${fmt(N)} (1/x) dx = ln ${fmt(N)}`], value: Math.log(N) } : null },
  { id: "area-x", tier: "D", name: "Area under y = x from 0 to N", run: ({ N }) => {
      if (N < 1) return null;
      const a = (N * N) / 2;
      return withRoot([`∫₀^${fmt(N)} x dx = ${fmt(N)}² ÷ 2 = ${fmt(a)}`], Math.floor(a)); } },
  { id: "det2", tier: "D", name: "2×2 determinant of N's digits", run: ({ d }) => {
      const [a, b, c, e] = pad(d, 4);
      const v = Math.abs(a * e - b * c);
      return { lines: [`| ${a} ${b} ; ${c} ${e} | = ${a}·${e} − ${b}·${c}`, `|${a * e - b * c}| = ${v}`], value: v }; } },
  { id: "taylor", tier: "D", name: "Taylor series of e^x at x = 2", run: ({ N }) => {
      const n = (N % 6) + 1;
      let s = 0, f = 1;
      const parts: string[] = [];
      for (let k = 0; k <= n; k++) {
        if (k > 0) f *= k;
        s += 2 ** k / f;
        parts.push(k === 0 ? "1" : `2^${k}/${k}!`);
      }
      return { lines: [`stop after ${n} terms (${fmt(N)} mod 6, + 1)`, parts.join(" + ")], value: s }; } },
  { id: "complex", tier: "D", name: "Complex number from N's last two digits", run: ({ N }) => {
      const a = Math.floor(N / 10) % 10, b = N % 10;
      return { lines: [`z = ${a} + ${b}i`, `|z| = √(${a}² + ${b}²) = √${a * a + b * b}`], value: Math.sqrt(a * a + b * b) }; } },
  { id: "pythagoras", tier: "D", name: "Pythagoras: N as one side of a right triangle", run: ({ N }) => {
      if (N < 3 || N > 100000) return null;
      for (let b = 1; b <= 200000; b++) {
        const c = Math.sqrt(N * N + b * b);
        if (Number.isInteger(c)) return { lines: [`find whole b, c with ${fmt(N)}² + b² = c²`, `${fmt(N)}² + ${fmt(b)}² = ${fmt(c)}²`, `smallest b = ${fmt(b)}`], value: b };
      }
      return null; } },
  { id: "stdev", tier: "D", name: "Standard deviation of N's digits", run: ({ d }) => {
      if (d.length < 2) return null;
      const m = d.reduce((a, b) => a + b, 0) / d.length;
      const v = Math.sqrt(d.reduce((a, n) => a + (n - m) ** 2, 0) / d.length);
      return { lines: [`digits ${d.join(", ")}, mean ${fmt(m)}`, `σ = √(Σ(x − ${fmt(m)})² ÷ ${d.length})`], value: v }; } },
  { id: "limit", tier: "D", name: "A limit: sin(Nx)/x as x → 0", run: ({ N }) =>
      ({ lines: [`lim (x→0) sin(${fmt(N)}x)/x`, `= ${fmt(N)} · lim sin(${fmt(N)}x)/(${fmt(N)}x) = ${fmt(N)} · 1`], value: N }) },
  { id: "slope", tier: "D", name: "Slope of x² at x = N, digits added", run: ({ N }) =>
      withRoot([`d/dx x² = 2x, so at x = ${fmt(N)} the slope is ${fmt(2 * N)}`], 2 * N) },

  // ───────────── Tier C: powers, logs, sequences ─────────────
  { id: "log2", tier: "C", name: "Log base 2", run: ({ N }) =>
      N > 1 ? { lines: [`log₂(${fmt(N)}) = ln ${fmt(N)} ÷ ln 2 = ${fmt(Math.log(N))} ÷ 0.693`], value: Math.log2(N) } : null },
  { id: "log10", tier: "C", name: "Log base 10", run: ({ N }) => (N > 1 ? { lines: [`log₁₀(${fmt(N)})`], value: Math.log10(N) } : null) },
  { id: "sqrt", tier: "C", name: "Square root", run: ({ N }) => (N > 0 ? { lines: [`√${fmt(N)}`], value: Math.sqrt(N) } : null) },
  { id: "cbrt", tier: "C", name: "Cube root", run: ({ N }) => (N > 0 ? { lines: [`∛${fmt(N)}`], value: Math.cbrt(N) } : null) },
  { id: "popcount", tier: "C", name: "Binary: count the 1s", run: ({ N }) =>
      N > 0 ? { lines: [`${fmt(N)} = ${N.toString(2)}₂`], value: N.toString(2).split("").filter((x) => x === "1").length } : null },
  { id: "binlen", tier: "C", name: "Binary: count the digits", run: ({ N }) =>
      N > 0 ? { lines: [`${fmt(N)} = ${N.toString(2)}₂`], value: N.toString(2).length } : null },
  { id: "base3", tier: "C", name: "Write it in base 3, add the digits", run: ({ N }) =>
      N > 0 ? { lines: [`${fmt(N)} = ${N.toString(3)}₃`, N.toString(3).split("").join(" + ")], value: digitSum(N.toString(3)) } : null },
  { id: "hex", tier: "C", name: "Hexadecimal, add the digits", run: ({ N }) => {
      if (N <= 0) return null;
      const h = N.toString(16).toUpperCase();
      const v = h.split("").reduce((a, x) => a + parseInt(x, 16), 0);
      return { lines: [`${fmt(N)} = ${h}₁₆`, `${h.split("").map((x) => parseInt(x, 16)).join(" + ")} = ${v}`], value: v }; } },
  { id: "collatz", tier: "C", name: "Collatz conjecture: steps to reach 1", run: ({ N }) => {
      if (N < 2) return null;
      const k = collatzSteps(N);
      if (k === null) return null;
      return withRoot([`${fmt(N)} → (halve if even, 3n+1 if odd) → … → 1`, `${k} steps`], k); } },
  { id: "factorial-digits", tier: "C", name: "Digits in N! (N factorial)", run: ({ N }) => {
      if (N < 1 || N > 200000) return null;
      let lg = 0;
      for (let k = 2; k <= N; k++) lg += Math.log10(k);
      const digits = Math.floor(lg) + 1;
      return withRoot([`${fmt(N)}! = 1 × 2 × … × ${fmt(N)}`, `log₁₀(${fmt(N)}!) = ${fmt(lg)} → ${fmt(digits)} digits`], digits); } },
  { id: "power-digits", tier: "C", name: "Digits in 2 to the power N", run: ({ N }) => {
      if (N < 1) return null;
      const digits = Math.floor(N * Math.log10(2)) + 1;
      return withRoot([`2^${fmt(N)} has ⌊${fmt(N)} × log₁₀2⌋ + 1 = ${fmt(digits)} digits`], digits); } },
  { id: "ncr", tier: "C", name: "Handshakes: N choose 2", run: ({ N }) => {
      if (N < 2) return null;
      const v = (N * (N - 1)) / 2;
      return withRoot([`${fmt(N)} people all shake hands: ${fmt(N)} × ${fmt(N - 1)} ÷ 2 = ${fmt(v)}`], v); } },
  { id: "fibonacci", tier: "C", name: "Which Fibonacci number comes just before it", run: ({ N }) => {
      if (N < 1) return null;
      const f = [1, 1];
      while (f[f.length - 1] + f[f.length - 2] <= N) f.push(f[f.length - 1] + f[f.length - 2]);
      return { lines: [`1, 1, 2, 3, 5, 8, 13 … ${fmt(f[f.length - 1])} ≤ ${fmt(N)}`, `that is Fibonacci number #${f.length}`], value: f.length }; } },
  { id: "prime-count", tier: "C", name: "How many primes up to it", run: ({ N }) => {
      if (N < 2 || N > 2_000_000) return null;
      const p = sieve(N).filter(Boolean).length;
      return withRoot([`π(${fmt(N)}) = ${fmt(p)} primes`], p); } },
  { id: "harmonic", tier: "C", name: "Harmonic series up to N", run: ({ N }) => {
      if (N < 1 || N > 2_000_000) return null;
      let h = 0;
      for (let k = 1; k <= N; k++) h += 1 / k;
      return { lines: [`1 + 1/2 + 1/3 + … + 1/${fmt(N)}`], value: h }; } },
  { id: "square", tier: "C", name: "Square it, then add the digits", run: ({ N }) =>
      withRoot([`${fmt(N)}² = ${fmt(BigInt(N) * BigInt(N))}`], BigInt(N) * BigInt(N)) },

  // ───────────── Tier B: number games on N's digits ─────────────
  { id: "digit-sum", tier: "B", name: "Add the digits once", run: ({ N, d }) =>
      d.length < 2 ? null : { lines: [`${d.join(" + ")} = ${digitSum(N)}`], value: digitSum(N) } },
  { id: "digital-root", tier: "B", name: "Add the digits until one is left", run: ({ N }) => {
      const r = rootChain(N);
      return r.lines.length > 1 ? { lines: r.lines, value: r.value } : null; } },
  { id: "digit-product", tier: "B", name: "Multiply the digits", run: ({ d }) => {
      if (d.length < 2) return null;
      const p = d.reduce((a, b) => a * b, 1);
      return { lines: [`${d.join(" × ")} = ${fmt(p)}`], value: p }; } },
  { id: "alternating", tier: "B", name: "Alternating digit sum (+ − + − …)", run: ({ d }) => {
      if (d.length < 2) return null;
      const s = d.reduce((a, b, i) => a + (i % 2 ? -b : b), 0);
      const expr = d.map((n, i) => (i === 0 ? `${n}` : `${i % 2 ? "−" : "+"} ${n}`)).join(" ");
      return { lines: [`|${expr}| = ${Math.abs(s)}`], value: Math.abs(s) }; } },
  { id: "mod11", tier: "B", name: "Remainder after dividing by 11", run: ({ N }) =>
      ({ lines: [`${fmt(N)} ÷ 11 = ${Math.floor(N / 11)} remainder ${N % 11}`], value: N % 11 }) },
  { id: "mod13", tier: "B", name: "Remainder after dividing by 13", run: ({ N }) =>
      ({ lines: [`${fmt(N)} ÷ 13 = ${Math.floor(N / 13)} remainder ${N % 13}`], value: N % 13 }) },
  { id: "mod9", tier: "B", name: "Remainder after dividing by 9", run: ({ N }) =>
      ({ lines: [`${fmt(N)} ÷ 9 = ${Math.floor(N / 9)} remainder ${N % 9}`], value: N % 9 }) },
  { id: "reverse", tier: "B", name: "Write it backwards and subtract", run: ({ N }) => {
      if (N < 10) return null;
      const r = reverseNum(N), d = Math.abs(N - r);
      return withRoot([`|${fmt(N)} − ${fmt(r)}| = ${fmt(d)}`], d); } },
  { id: "happy", tier: "B", name: "Happy-number test (square the digits, add, repeat)", run: ({ N }) => {
      if (N < 1) return null;
      let n = N, k = 0;
      const chain = [String(N)];
      const seen = new Set<number>();
      while (n !== 1 && !seen.has(n) && k < 30) {
        seen.add(n);
        n = String(n).split("").reduce((a, x) => a + Number(x) ** 2, 0);
        chain.push(String(n));
        k++;
      }
      return { lines: [chain.slice(0, 10).join(" → ") + (chain.length > 10 ? " …" : ""), n === 1 ? `happy! reached 1 in ${k} steps` : `unhappy: stuck in a loop after ${k} steps`], value: k }; } },
  { id: "divisor-count", tier: "B", name: "How many numbers divide it", run: ({ N }) => {
      if (N < 1) return null;
      const ds = divisors(N);
      return { lines: [ds.length > 14 ? `${ds.slice(0, 14).join(", ")} …` : ds.join(", ")], value: ds.length }; } },
  { id: "gcd-reverse", tier: "B", name: "Greatest common divisor with its reverse", run: ({ N }) => {
      if (N < 10) return null;
      const r = reverseNum(N);
      return r ? { lines: [`gcd(${fmt(N)}, ${fmt(r)}) = ${gcd(N, r)}`], value: gcd(N, r) } : null; } },
  { id: "digit-range", tier: "B", name: "Biggest digit minus smallest", run: ({ d }) =>
      d.length < 2 ? null : { lines: [`${Math.max(...d)} − ${Math.min(...d)}`], value: Math.max(...d) - Math.min(...d) } },
  { id: "last-digit-power", tier: "B", name: "Last digit of N to the power N", run: ({ N }) => {
      if (N < 1) return null;
      const k = ((N - 1) % 4) + 1; // last digits of powers repeat every 4
      const last = Number(BigInt(N % 10) ** BigInt(k) % BigInt(10));
      return { lines: ["last digits of powers repeat every 4", `${fmt(N)}^${fmt(N)} ends like ${N % 10}^${k} → ${last}`], value: last }; } },

  // ───────────── Tier A: the number as words and symbols ─────────────
  { id: "word-letters", tier: "A", name: "Write it in English, count the letters", run: ({ words }) => {
      const l = letters(words);
      return { lines: [`“${words}”`, `${l.length} letters`], value: l.length }; } },
  { id: "word-count", tier: "A", name: "Write it in English, count the words", run: ({ words }) => {
      const w = words.split(/[ -]/).filter(Boolean);
      return { lines: [`“${words}” → ${w.join(" | ")}`], value: w.length }; } },
  { id: "word-vowels", tier: "A", name: "Write it in English, count the vowels", run: ({ words }) => {
      const v = letters(words).filter((x) => VOWELS.has(x));
      return { lines: [`“${words}”`, `vowels: ${v.join(", ") || "none"}`], value: v.length }; } },
  { id: "scrabble", tier: "A", name: "Scrabble score of the English word", run: ({ words }) => {
      const l = letters(words);
      const s = l.reduce((a, x) => a + SCRABBLE[x], 0);
      return withRoot([`“${words}”`, `${l.map((x) => `${x}(${SCRABBLE[x]})`).join(" ")} = ${s}`], s); } },
  { id: "t9", tier: "A", name: "Type the English word on an old Nokia keypad", run: ({ words }) => {
      const l = letters(words);
      const s = l.reduce((a, x) => a + T9_GROUPS.find((g) => g.includes(x))!.indexOf(x) + 1, 0);
      return withRoot([`“${words}”`, `${s} key presses`], s); } },
  { id: "roman", tier: "A", name: "Write it in Roman numerals, count the symbols", run: ({ N }) => {
      const r = toRoman(N);
      return r ? { lines: [`${fmt(N)} = ${r}`], value: r.length } : null; } },
  { id: "morse", tier: "A", name: "Morse code of the digits: count every dot and dash", run: ({ d }) => {
      const code = d.map((x) => MORSE_DIGITS[x]);
      const n = code.join("").length;
      return withRoot([code.join(" "), `${n} symbols`], n); } },
  { id: "morse-dash", tier: "A", name: "Morse code of the digits: dashes only", run: ({ d }) => {
      const code = d.map((x) => MORSE_DIGITS[x]).join(" ");
      return { lines: [code], value: (code.match(/-/g) || []).length }; } },
  { id: "digit-count", tier: "A", name: "How many digits", run: ({ N, d }) =>
      ({ lines: [`${fmt(N)} has ${d.length} digit${d.length === 1 ? "" : "s"}`], value: d.length }) },
  { id: "word-alpha", tier: "A", name: "Add the alphabet of the English word (A=1 … Z=26)", run: ({ words }) => {
      const l = letters(words);
      const s = l.reduce((a, x) => a + x.charCodeAt(0) - 64, 0);
      return withRoot([`“${words}” → ${s}`], s); } },
];
