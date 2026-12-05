// The proof ladder. Every method does real maths on the input and shows its working.
// A method returns null when it does not apply to this input (e.g. log of 0); it is then never picked.

import {
  PHI,
  PI_DECIMALS,
  collatzSteps,
  digitSum,
  fmt,
  gcd,
  isPrime,
  rootChain,
  sieve,
  totient,
} from "./util";

export type Tier = "A" | "B" | "C" | "D" | "E";

export interface Ctx {
  raw: string;
  letters: string[]; // uppercase letters (any script)
  pos: number[]; // A=1 … Z=26 (other scripts: code point mod 26 + 1)
  digits: number[];
  nums: number[]; // the numbers the arithmetic tiers work on
  numsFrom: "digits" | "letters";
  words: string[];
  L: number; // letter count
  W: number; // word count
  S: number; // sum of nums
}

export interface Working {
  lines: string[];
  value: number;
  shown?: string; // how to print the result, if not just the number
}

export interface Method {
  id: string;
  tier: Tier;
  name: string;
  run: (c: Ctx) => Working | null;
}

const VOWELS = new Set(["A", "E", "I", "O", "U"]);
const MORSE: Record<string, string> = {
  A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....", I: "..", J: ".---",
  K: "-.-", L: ".-..", M: "--", N: "-.", O: "---", P: ".--.", Q: "--.-", R: ".-.", S: "...", T: "-",
  U: "..-", V: "...-", W: ".--", X: "-..-", Y: "-.--", Z: "--..",
};
const SCRABBLE: Record<string, number> = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1, M: 3, N: 1, O: 1, P: 3,
  Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8, Y: 4, Z: 10,
};
const T9_GROUPS = ["ABC", "DEF", "GHI", "JKL", "MNO", "PQRS", "TUV", "WXYZ"];
const ROMAN: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };

const latin = (c: Ctx) => c.letters.filter((l) => l >= "A" && l <= "Z");
const plus = (xs: (number | string)[]) => xs.join(" + ");
const withRoot = (head: string[], n: number | bigint): Working => {
  const r = rootChain(n);
  return { lines: [...head, ...r.lines], value: r.value };
};
const pad = (xs: number[], n: number, fill = 1) => [...xs, ...new Array(Math.max(0, n - xs.length)).fill(fill)].slice(0, n);

export const METHODS: Method[] = [
  // ───────────── Tier A: the text itself ─────────────
  { id: "letters", tier: "A", name: "Count the letters", run: (c) =>
      c.L ? { lines: [c.letters.join("-")], value: c.L } : null },
  { id: "words", tier: "A", name: "Count the words", run: (c) =>
      c.W > 0 ? { lines: [c.words.map((w) => `“${w}”`).join(" ")], value: c.W } : null },
  { id: "vowels", tier: "A", name: "Count the vowels", run: (c) => {
      const v = c.letters.filter((l) => VOWELS.has(l));
      return c.L ? { lines: [v.length ? v.join(", ") : "no vowels at all"], value: v.length } : null; } },
  { id: "consonants", tier: "A", name: "Count the consonants", run: (c) => {
      const k = latin(c).filter((l) => !VOWELS.has(l));
      return k.length ? { lines: [k.join(", ")], value: k.length } : null; } },
  { id: "unique", tier: "A", name: "Count the different letters", run: (c) => {
      const u = [...new Set(c.letters)];
      return c.L ? { lines: [u.join(" ")], value: u.length } : null; } },
  { id: "chars", tier: "A", name: "Count every character, spaces included", run: (c) =>
      ({ lines: [`“${c.raw}” has ${c.raw.length} characters`], value: c.raw.length }) },
  { id: "alpha-raw", tier: "A", name: "Add up the alphabet (A=1 … Z=26)", run: (c) => {
      if (!c.L) return null;
      const s = c.pos.reduce((a, b) => a + b, 0);
      return { lines: [c.letters.map((l, i) => `${l}=${c.pos[i]}`).join(", "), `${plus(c.pos)} = ${fmt(s)}`], value: s }; } },
  { id: "alpha-root", tier: "A", name: "Alphabet sum, then add the digits", run: (c) => {
      if (!c.L) return null;
      const s = c.pos.reduce((a, b) => a + b, 0);
      return withRoot([`${plus(c.pos)} = ${fmt(s)}`], s); } },
  { id: "scrabble", tier: "A", name: "Scrabble score", run: (c) => {
      const l = latin(c);
      if (!l.length) return null;
      const pts = l.map((x) => SCRABBLE[x]);
      const s = pts.reduce((a, b) => a + b, 0);
      return { lines: [`${l.map((x, i) => `${x}(${pts[i]})`).join(" ")} = ${s}`], value: s }; } },
  { id: "scrabble-root", tier: "A", name: "Scrabble score, then add the digits", run: (c) => {
      const l = latin(c);
      if (!l.length) return null;
      const pts = l.map((x) => SCRABBLE[x]);
      const s = pts.reduce((a, b) => a + b, 0);
      return withRoot([`${plus(pts)} = ${s}`], s); } },
  { id: "morse", tier: "A", name: "Morse code: count every dot and dash", run: (c) => {
      const l = latin(c);
      if (!l.length) return null;
      const code = l.map((x) => MORSE[x]);
      const n = code.join("").length;
      return withRoot([code.join(" "), `${n} symbols`], n); } },
  { id: "morse-dash", tier: "A", name: "Morse code: dashes only", run: (c) => {
      const l = latin(c);
      if (!l.length) return null;
      const code = l.map((x) => MORSE[x]).join(" ");
      return { lines: [code], value: (code.match(/-/g) || []).length }; } },
  { id: "morse-dot", tier: "A", name: "Morse code: dots only", run: (c) => {
      const l = latin(c);
      if (!l.length) return null;
      const code = l.map((x) => MORSE[x]).join(" ");
      return { lines: [code], value: (code.match(/\./g) || []).length }; } },
  { id: "t9", tier: "A", name: "Type it on an old Nokia keypad (key presses)", run: (c) => {
      const l = latin(c);
      if (!l.length) return null;
      const presses = l.map((x) => T9_GROUPS.find((g) => g.includes(x))!.indexOf(x) + 1);
      const s = presses.reduce((a, b) => a + b, 0);
      return withRoot([`${l.map((x, i) => `${x}×${presses[i]}`).join(" ")} = ${s} presses`], s); } },
  { id: "roman", tier: "A", name: "Read the Roman-numeral letters (I V X L C D M)", run: (c) => {
      const r = c.letters.filter((x) => ROMAN[x]);
      if (!r.length) return null;
      const s = r.reduce((a, x) => a + ROMAN[x], 0);
      return { lines: [`${r.map((x) => `${x}=${ROMAN[x]}`).join(" + ")} = ${fmt(s)}`], value: s }; } },
  { id: "first-last", tier: "A", name: "First letter + last letter", run: (c) => {
      if (c.L < 2) return null;
      const a = c.pos[0], b = c.pos[c.pos.length - 1];
      return { lines: [`${c.letters[0]}(${a}) + ${c.letters[c.L - 1]}(${b}) = ${a + b}`], value: a + b }; } },
  { id: "word-lengths", tier: "A", name: "Multiply the word lengths", run: (c) => {
      if (c.W < 2) return null;
      const ls = c.words.map((w) => [...w].length);
      const p = ls.reduce((a, b) => a * b, 1);
      return { lines: [`${ls.join(" × ")} = ${fmt(p)}`], value: p }; } },

  // ───────────── Tier B: number games ─────────────
  { id: "product-root", tier: "B", name: "Multiply everything, then add the digits", run: (c) => {
      if (c.nums.length < 2 || c.nums.includes(0)) return null;
      const p = c.nums.reduce((a, b) => a * BigInt(b), BigInt(1));
      return withRoot([`${c.nums.join(" × ")} = ${fmt(p)}`], p); } },
  { id: "alternating", tier: "B", name: "Alternating sum (+ − + − …)", run: (c) => {
      if (c.nums.length < 2) return null;
      const s = c.nums.reduce((a, b, i) => a + (i % 2 ? -b : b), 0);
      const expr = c.nums.map((n, i) => (i === 0 ? `${n}` : `${i % 2 ? "−" : "+"} ${n}`)).join(" ");
      return { lines: [`|${expr}| = ${Math.abs(s)}`], value: Math.abs(s) }; } },
  { id: "mod11", tier: "B", name: "Sum, remainder after dividing by 11", run: (c) =>
      ({ lines: [`${plus(c.nums)} = ${fmt(c.S)}`, `${fmt(c.S)} ÷ 11 = ${Math.floor(c.S / 11)} remainder ${c.S % 11}`], value: c.S % 11 }) },
  { id: "mod13", tier: "B", name: "Sum, remainder after dividing by 13", run: (c) =>
      ({ lines: [`${fmt(c.S)} ÷ 13 = ${Math.floor(c.S / 13)} remainder ${c.S % 13}`], value: c.S % 13 }) },
  { id: "range", tier: "B", name: "Biggest minus smallest", run: (c) => {
      if (c.nums.length < 2) return null;
      const mx = Math.max(...c.nums), mn = Math.min(...c.nums);
      return { lines: [`${mx} − ${mn} = ${mx - mn}`], value: mx - mn }; } },
  { id: "first-last-mod", tier: "B", name: "First × last, keep the last digit", run: (c) => {
      if (c.nums.length < 2) return null;
      const a = c.nums[0], b = c.nums[c.nums.length - 1];
      return { lines: [`${a} × ${b} = ${a * b} → last digit ${(a * b) % 10}`], value: (a * b) % 10 }; } },
  { id: "mean", tier: "B", name: "The average", run: (c) =>
      c.nums.length < 2 ? null : { lines: [`(${plus(c.nums)}) ÷ ${c.nums.length} = ${fmt(c.S / c.nums.length)}`], value: c.S / c.nums.length } },
  { id: "reverse", tier: "B", name: "Write it backwards and subtract", run: (c) => {
      const s = c.nums.join("").slice(0, 18);
      if (s.length < 2) return null;
      const a = BigInt(s), b = BigInt(s.split("").reverse().join(""));
      const d = a > b ? a - b : b - a;
      return withRoot([`|${fmt(a)} − ${fmt(b)}| = ${fmt(d)}`], d); } },
  { id: "squares", tier: "B", name: "Sum of squares, then add the digits", run: (c) => {
      const s = c.nums.reduce((a, b) => a + b * b, 0);
      return withRoot([`${c.nums.map((n) => `${n}²`).join(" + ")} = ${fmt(s)}`], s); } },
  { id: "odd", tier: "B", name: "How many odd numbers", run: (c) => {
      const o = c.nums.filter((n) => n % 2);
      return { lines: [o.length ? o.join(", ") : "none"], value: o.length }; } },
  { id: "even", tier: "B", name: "How many even numbers", run: (c) => {
      const e = c.nums.filter((n) => n % 2 === 0);
      return { lines: [e.length ? e.join(", ") : "none"], value: e.length }; } },
  { id: "gcd", tier: "B", name: "Greatest common divisor", run: (c) => {
      if (c.nums.length < 2 || c.nums.every((n) => n === 0)) return null;
      const g = c.nums.reduce((a, b) => gcd(a, b));
      return { lines: [`gcd(${c.nums.join(", ")}) = ${g}`], value: g }; } },
  { id: "halves", tier: "B", name: "First half against second half", run: (c) => {
      if (c.nums.length < 2) return null;
      const h = Math.floor(c.nums.length / 2);
      const a = c.nums.slice(0, h).reduce((x, y) => x + y, 0), b = c.nums.slice(h).reduce((x, y) => x + y, 0);
      return { lines: [`(${plus(c.nums.slice(0, h))}) vs (${plus(c.nums.slice(h))})`, `|${a} − ${b}| = ${Math.abs(a - b)}`], value: Math.abs(a - b) }; } },
  { id: "median", tier: "B", name: "The median", run: (c) => {
      if (c.nums.length < 3) return null;
      const s = [...c.nums].sort((a, b) => a - b), m = s.length / 2;
      const v = s.length % 2 ? s[Math.floor(m)] : (s[m - 1] + s[m]) / 2;
      return { lines: [`sorted: ${s.join(", ")}`, `middle = ${fmt(v)}`], value: v }; } },
  { id: "sum-mod-len", tier: "B", name: "Sum, remainder after dividing by the count", run: (c) =>
      c.nums.length < 2 ? null : { lines: [`${fmt(c.S)} mod ${c.nums.length} = ${c.S % c.nums.length}`], value: c.S % c.nums.length } },

  // ───────────── Tier C: exponents, logs, sequences ─────────────
  { id: "log2", tier: "C", name: "Log base 2", run: (c) =>
      c.S > 1 ? { lines: [`log₂(${fmt(c.S)})`, `= ln ${fmt(c.S)} ÷ ln 2 = ${fmt(Math.log(c.S))} ÷ 0.693`], value: Math.log2(c.S) } : null },
  { id: "ln-product", tier: "C", name: "Natural log of the product", run: (c) => {
      if (c.nums.length < 2 || c.nums.some((n) => n <= 0)) return null;
      const v = c.nums.reduce((a, n) => a + Math.log(n), 0);
      return { lines: [`ln(${c.nums.join(" × ")})`, `= ${c.nums.map((n) => `ln ${n}`).join(" + ")}`], value: v }; } },
  { id: "sqrt", tier: "C", name: "Square root", run: (c) =>
      c.S > 0 ? { lines: [`√${fmt(c.S)}`], value: Math.sqrt(c.S) } : null },
  { id: "cbrt", tier: "C", name: "Cube root", run: (c) =>
      c.S > 0 ? { lines: [`∛${fmt(c.S)}`], value: Math.cbrt(c.S) } : null },
  { id: "popcount", tier: "C", name: "Binary: count the 1s", run: (c) =>
      c.S > 0 ? { lines: [`${fmt(c.S)} = ${c.S.toString(2)}₂`], value: c.S.toString(2).split("").filter((d) => d === "1").length } : null },
  { id: "binlen", tier: "C", name: "Binary: count the digits", run: (c) =>
      c.S > 0 ? { lines: [`${fmt(c.S)} = ${c.S.toString(2)}₂`], value: c.S.toString(2).length } : null },
  { id: "base3", tier: "C", name: "Write it in base 3, add the digits", run: (c) =>
      c.S > 0 ? { lines: [`${fmt(c.S)} = ${c.S.toString(3)}₃`, `${c.S.toString(3).split("").join("+")}`], value: digitSum(c.S.toString(3)) } : null },
  { id: "hex", tier: "C", name: "Hexadecimal, add the digits", run: (c) => {
      if (c.S <= 0) return null;
      const h = c.S.toString(16).toUpperCase();
      const v = h.split("").reduce((a, d) => a + parseInt(d, 16), 0);
      return { lines: [`${fmt(c.S)} = ${h}₁₆`, `${h.split("").map((d) => parseInt(d, 16)).join(" + ")} = ${v}`], value: v }; } },
  { id: "collatz", tier: "C", name: "Collatz conjecture: steps to reach 1", run: (c) => {
      if (c.S < 2) return null;
      const k = collatzSteps(c.S);
      if (k === null) return null;
      return withRoot([`${fmt(c.S)} → (halve if even, 3n+1 if odd) → … → 1`, `${k} steps`], k); } },
  { id: "factorial-digits", tier: "C", name: "Digits in the factorial", run: (c) => {
      if (c.L < 1 || c.L > 500) return null;
      let lg = 0;
      for (let k = 2; k <= c.L; k++) lg += Math.log10(k);
      const d = Math.floor(lg) + 1;
      return { lines: [`${c.L}! = 1 × 2 × … × ${c.L}`, `log₁₀(${c.L}!) = ${fmt(lg)} → ${d} digits`], value: d }; } },
  { id: "ncr", tier: "C", name: "Ways to pick 2 letters (nC2)", run: (c) => {
      if (c.L < 2) return null;
      const v = (c.L * (c.L - 1)) / 2;
      return withRoot([`${c.L}C2 = ${c.L} × ${c.L - 1} ÷ 2 = ${v}`], v); } },
  { id: "fibonacci", tier: "C", name: "Which Fibonacci number comes just before it", run: (c) => {
      if (c.S < 1) return null;
      const f = [1, 1];
      while (f[f.length - 1] + f[f.length - 2] <= c.S) f.push(f[f.length - 1] + f[f.length - 2]);
      return { lines: [`1, 1, 2, 3, 5, 8, 13 … ${f[f.length - 1]} ≤ ${fmt(c.S)}`, `that is Fibonacci number #${f.length}`], value: f.length }; } },
  { id: "prime-count", tier: "C", name: "How many primes up to it", run: (c) => {
      if (c.S < 2 || c.S > 2_000_000) return null;
      const p = sieve(c.S).filter(Boolean).length;
      return withRoot([`π(${fmt(c.S)}) = ${fmt(p)} primes`], p); } },
  { id: "product-digits", tier: "C", name: "How many digits in the product", run: (c) => {
      if (c.nums.length < 2 || c.nums.includes(0)) return null;
      const p = c.nums.reduce((a, b) => a * BigInt(b), BigInt(1));
      return { lines: [`${c.nums.join(" × ")} = ${fmt(p)}`], value: String(p).length }; } },
  { id: "log-base-L", tier: "C", name: "Log of the sum, base = letter count", run: (c) =>
      c.L >= 2 && c.S > 0 ? { lines: [`log_${c.L}(${fmt(c.S)}) = ln ${fmt(c.S)} ÷ ln ${c.L}`], value: Math.log(c.S) / Math.log(c.L) } : null },
  { id: "harmonic", tier: "C", name: "Harmonic series up to the letter count", run: (c) => {
      if (c.L < 1) return null;
      let h = 0;
      for (let k = 1; k <= c.L; k++) h += 1 / k;
      return { lines: [`1 + 1/2 + 1/3 + … + 1/${c.L}`], value: h }; } },

  // ───────────── Tier D: algebra and calculus ─────────────
  { id: "quadratic", tier: "D", name: "Build a quadratic and solve it", run: (c) => {
      const [a, b, k] = pad(c.nums, 3);
      if (a === 0) return null;
      const disc = b * b - 4 * a * k;
      if (disc >= 0) {
        const r = (-b + Math.sqrt(disc)) / (2 * a);
        return { lines: [`${a}x² + ${b}x + ${k} = 0`, `Δ = ${b}² − 4·${a}·${k} = ${fmt(disc)}`, `x = (−${b} + √${fmt(disc)}) ÷ ${2 * a}`], value: r }; }
      const mod = Math.sqrt(k / a);
      return { lines: [`${a}x² + ${b}x + ${k} = 0`, `Δ = ${b}² − 4·${a}·${k} = ${fmt(disc)} → complex roots`, `|x| = √(${k}/${a})`], value: mod }; } },
  { id: "derivative", tier: "D", name: "Differentiate a polynomial, x = 1", run: (c) => {
      const co = c.nums.slice(0, 8);
      if (co.length < 2) return null;
      const terms = co.map((n, i) => (i === 0 ? `${n}` : i === 1 ? `${n}x` : `${n}x^${i}`)).join(" + ");
      const v = co.reduce((a, n, i) => a + i * n, 0);
      return withRoot([`p(x) = ${terms}`, `p′(1) = ${co.map((n, i) => `${i}·${n}`).slice(1).join(" + ")} = ${fmt(v)}`], v); } },
  { id: "integral", tier: "D", name: "Integrate a polynomial from 0 to 1", run: (c) => {
      const co = c.nums.slice(0, 8);
      if (co.length < 2) return null;
      const v = co.reduce((a, n, i) => a + n / (i + 1), 0);
      return { lines: [`∫₀¹ p(x) dx = ${co.map((n, i) => `${n}/${i + 1}`).join(" + ")}`], value: v }; } },
  { id: "det2", tier: "D", name: "2×2 determinant", run: (c) => {
      const [a, b, d, e] = pad(c.nums, 4);
      const v = Math.abs(a * e - b * d);
      return withRoot([`| ${a} ${b} ; ${d} ${e} | = ${a}·${e} − ${b}·${d}`, `|${a * e - b * d}| = ${v}`], v); } },
  { id: "det3", tier: "D", name: "3×3 determinant", run: (c) => {
      const [a, b, k, d, e, f, g, h, i] = pad(c.nums, 9);
      const det = a * (e * i - f * h) - b * (d * i - f * g) + k * (d * h - e * g);
      return withRoot([`[${a} ${b} ${k} ; ${d} ${e} ${f} ; ${g} ${h} ${i}]`, `det = ${fmt(det)}`], Math.abs(det)); } },
  { id: "taylor", tier: "D", name: "Taylor series of e^x at x = 2", run: (c) => {
      const n = (c.L % 6) + 1;
      let s = 0, f = 1;
      const parts: string[] = [];
      for (let k = 0; k <= n; k++) {
        if (k > 0) f *= k;
        s += 2 ** k / f;
        parts.push(k === 0 ? "1" : `2^${k}/${k}!`);
      }
      return { lines: [`stop after ${n} terms (letters mod 6, + 1)`, `${parts.join(" + ")}`], value: s }; } },
  { id: "complex", tier: "D", name: "Make a complex number, take its size", run: (c) => {
      const [a, b] = pad(c.nums, 2);
      return { lines: [`z = ${a} + ${b}i`, `|z| = √(${a}² + ${b}²) = √${a * a + b * b}`], value: Math.sqrt(a * a + b * b) }; } },
  { id: "linear", tier: "D", name: "Solve a linear equation", run: (c) => {
      const [a, b, k] = pad(c.nums, 3);
      if (a === 0) return null;
      return { lines: [`${a}x + ${b} = ${k}`, `x = (${k} − ${b}) ÷ ${a}`], value: (k - b) / a }; } },
  { id: "pythagoras", tier: "D", name: "Pythagoras: letters and vowels as the two sides", run: (c) => {
      const v = c.letters.filter((l) => VOWELS.has(l)).length;
      if (!c.L || !v) return null;
      return { lines: [`√(${c.L}² + ${v}²) = √${c.L * c.L + v * v}`], value: Math.sqrt(c.L * c.L + v * v) }; } },
  { id: "stdev", tier: "D", name: "Standard deviation", run: (c) => {
      if (c.nums.length < 2) return null;
      const m = c.S / c.nums.length;
      const v = Math.sqrt(c.nums.reduce((a, n) => a + (n - m) ** 2, 0) / c.nums.length);
      return { lines: [`mean = ${fmt(m)}`, `σ = √(Σ(x − ${fmt(m)})² ÷ ${c.nums.length})`], value: v }; } },
  { id: "trace", tier: "D", name: "Trace of a 3×3 matrix", run: (c) => {
      const m = pad(c.nums, 9);
      return { lines: [`diagonal: ${m[0]}, ${m[4]}, ${m[8]}`, `${m[0]} + ${m[4]} + ${m[8]} = ${m[0] + m[4] + m[8]}`], value: m[0] + m[4] + m[8] }; } },
  { id: "dot", tier: "D", name: "Dot product of the two halves", run: (c) => {
      if (c.nums.length < 2) return null;
      const h = Math.floor(c.nums.length / 2);
      const a = c.nums.slice(0, h), b = c.nums.slice(h, 2 * h);
      const v = a.reduce((s, x, i) => s + x * b[i], 0);
      return withRoot([`(${a.join(", ")}) · (${b.join(", ")}) = ${fmt(v)}`], v); } },
  { id: "limit", tier: "D", name: "A limit: sin(Lx)/x as x → 0", run: (c) =>
      c.L ? { lines: [`lim (x→0) sin(${c.L}x)/x`, `= ${c.L} · lim sin(${c.L}x)/(${c.L}x) = ${c.L} · 1`], value: c.L } : null },

  // ───────────── Tier E: famous problems, with bold assumptions ─────────────
  { id: "kaprekar", tier: "E", name: "Kaprekar's routine (always ends at 6174)", run: (c) => {
      const src = c.digits.length >= 4 ? c.digits.slice(-4).join("") : String(c.S).slice(-4);
      let n = src.padStart(4, "0");
      if (new Set(n).size === 1) return null;
      const chain = [n];
      let k = 0;
      while (n !== "6174" && k < 8) {
        const d = n.split("").sort();
        n = String(Number(d.slice().reverse().join("")) - Number(d.join(""))).padStart(4, "0");
        chain.push(n);
        k++;
      }
      return { lines: [chain.join(" → "), `${k} rounds`], value: k }; } },
  { id: "konigsberg", tier: "E", name: "Seven Bridges of Königsberg", run: (c) => {
      if (!c.L) return null;
      const counts = new Map<string, number>();
      c.letters.forEach((l) => counts.set(l, (counts.get(l) || 0) + 1));
      const bridges = c.letters.filter((l) => counts.get(l)! > 1).length;
      return { lines: ["Königsberg had 7 bridges.", "Assume every repeated letter is a bridge", `bridges = ${bridges}`], value: bridges }; } },
  { id: "monty", tier: "E", name: "Monty Hall problem", run: (c) => {
      if (c.L < 3) return null;
      const n = c.L;
      return { lines: [`Assume one door per letter: ${n} doors`, `Switching wins with probability (n−1)/(n(n−2)) = ${fmt((n - 1) / (n * (n - 2)))}`, `the host opens n − 2 = ${n - 2} doors`], value: n - 2 }; } },
  { id: "birthday", tier: "E", name: "Birthday paradox", run: (c) => {
      if (c.S < 2 || c.S > 100000) return null;
      let p = 1, k = 1;
      while (1 - p < 0.5) { p *= (c.S - k) / c.S; k++; }
      return { lines: [`Assume a year has ${fmt(c.S)} days`, `people needed for a 50% chance two share a birthday: ${k}`], value: k }; } },
  { id: "ramanujan", tier: "E", name: "Ramanujan's taxicab number, 1729", run: (c) => {
      const d = Math.abs(c.S - 1729);
      return withRoot(["1729 = 1³ + 12³ = 9³ + 10³", `|${fmt(c.S)} − 1729| = ${fmt(d)}`], d); } },
  { id: "zeno", tier: "E", name: "Zeno's paradox: halve the distance to 7", run: (c) => {
      let x = c.S, k = 0;
      if (Math.abs(x - 7) < 0.5) return null;
      while (Math.abs(x - 7) >= 0.5 && k < 60) { x = 7 + (x - 7) / 2; k++; }
      return { lines: [`start at ${fmt(c.S)}, halve the gap to 7 each step`, `after ${k} steps we are at ${fmt(x)}. Zeno says we never arrive.`, `steps taken: ${k}`], value: k }; } },
  { id: "golden", tier: "E", name: "Golden ratio φ: which Fibonacci number is it near", run: (c) => {
      if (c.S < 1) return null;
      const n = Math.round(Math.log(c.S * Math.sqrt(5)) / Math.log(PHI));
      return { lines: ["F(n) ≈ φⁿ ÷ √5, with φ = 1.618…", `n = log_φ(${fmt(c.S)} × √5) ≈ ${n}`], value: n }; } },
  { id: "millennium", tier: "E", name: "The 7 Millennium Prize Problems", run: (c) => {
      const r = c.S % 7;
      return { lines: ["There are 7 Millennium Prize Problems; 6 are unsolved.", "Assume you claim all 7 if your sum divides by 7, else only the 6 unsolved", `${fmt(c.S)} mod 7 = ${r}`], value: r === 0 ? 7 : 6 }; } },
  { id: "dls", tier: "E", name: "Duckworth–Lewis–Stern (Thala edition)", run: (c) => {
      if (!c.L) return null;
      const lost = Math.min(c.L, 49);
      const par = (c.S * (50 - lost)) / 50;
      return { lines: ["Not the real DLS tables. Simplified:", `target ${fmt(c.S)}, overs lost = letters = ${lost}`, `par = ${fmt(c.S)} × (50 − ${lost}) ÷ 50`], value: par }; } },
  { id: "pigeonhole", tier: "E", name: "Pigeonhole principle", run: (c) => {
      if (!c.L || !c.W) return null;
      const v = Math.ceil(c.L / c.W);
      return { lines: [`${c.L} letters into ${c.W} word-boxes`, `some box holds at least ⌈${c.L}/${c.W}⌉ = ${v}`], value: v }; } },
  { id: "pi", tier: "E", name: "Find it inside the digits of π", run: (c) => {
      const key = String(c.S);
      const at = PI_DECIMALS.indexOf(key);
      if (at < 0) return null;
      return withRoot([`π = 3.${PI_DECIMALS.slice(0, Math.min(at + key.length + 3, 40))}…`, `“${key}” first appears at decimal place ${at + 1}`], at + 1); } },
  { id: "nth-prime", tier: "E", name: "The S-th prime number", run: (c) => {
      if (c.S < 1 || c.S > 50000) return null;
      let count = 0, p = 1;
      while (count < c.S) { p++; if (isPrime(p)) count++; }
      return withRoot([`prime number #${fmt(c.S)} is ${fmt(p)}`], p); } },
  { id: "totient", tier: "E", name: "Euler's totient function φ(n)", run: (c) =>
      c.S < 2 ? null : withRoot([`φ(${fmt(c.S)}) = numbers below ${fmt(c.S)} sharing no factor with it = ${fmt(totient(c.S))}`], totient(c.S)) },
  { id: "goldbach", tier: "E", name: "Goldbach's conjecture", run: (c) => {
      const n = 2 * c.S;
      if (n < 4 || n > 2_000_000) return null;
      for (let p = 2; p <= n / 2; p++) if (isPrime(p) && isPrime(n - p))
        return { lines: [`every even number is two primes added: 2 × ${fmt(c.S)} = ${fmt(n)}`, `${fmt(n)} = ${p} + ${fmt(n - p)}; smallest prime used: ${p}`], value: p };
      return null; } },
];
