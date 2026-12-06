// Builds one run: a fixed, seeded ladder of methods for this input, played from the most complex maths
// (famous theorems, calculus) down to the simplest (counting letters).
// The same input always gives the same run, so friends can check each other's results.

import { ABOUT } from "./about";
import { METHODS, toWords, type Ctx, type Tier } from "./methods";
import { cricketerFor, type CricketLink } from "./cricketers";
import { PHOTOS, photoCredit } from "./photos";
import { fmt, hash, rng, shuffle } from "./util";

export type Outcome = "miss" | "close" | "hit";

export interface Step {
  id: string;
  tier: Tier;
  name: string;
  lines: string[];
  value: number;
  shown: string;
  outcome: Outcome;
  about: string; // the maths behind it, in plain words
}

export interface Run {
  input: string;
  N: number; // the one number the input became
  origin: string[]; // how the input became N
  steps: Step[]; // the steps actually played (stops at the first hit)
  planned: number; // how many methods were lined up for the minute
  won: boolean;
  hit?: Step;
  cricket?: CricketLink;
  image: string; // path under /public, without extension, e.g. "memes/win-1" or "photos/dhoni-04"
  credit?: string; // set when the image is a licensed photo
  inset: string[]; // file photos shown in the bulletin's corner, one per few methods
  superOver?: { from: number; total: number; hits: Step[] }; // after "keep going": every remaining method, and the ones that reached 7
  remaining: number; // methods not yet tried on this number (0 once the super over has run)
}

/** How many methods each tier gets per run. Tuned with scripts/simulate.ts for a ~25–30% "not Thala" rate. */
export const PER_TIER: Record<Tier, number> = { A: 3, B: 3, C: 4, D: 4, E: 5 };
/** Complex to simple: famous problems first, counting letters last. */
export const LADDER: Tier[] = ["E", "D", "C", "B", "A"];
export const CLOSE = 0.05; // within this of 7 is "umpire's call", never a hit

export const WIN_MEMES = ["win-1", "win-2", "win-3", "win-4", "win-5", "win-6", "win-7"].map((m) => `memes/${m}`);
export const LOSE_MEMES = ["lose-1", "lose-2"].map((m) => `memes/${m}`);
export const PHOTO_SHARE = 0.4; // how often a win shows a Dhoni photo instead of a meme

/** Credit line for an image path, if it is one of the licensed photos. */
export function creditFor(image: string): string | undefined {
  const p = PHOTOS.find((x) => `photos/${x.file}` === image);
  return p ? photoCredit(p) : undefined;
}
export const MAX_INPUT = 60;

export function normalise(input: string): string {
  return input.replace(/\s+/g, " ").trim().slice(0, MAX_INPUT);
}

export interface Conversion {
  N: number; // the one number the whole run works on
  lines: string[]; // how the input became N, shown once at the top
}

/**
 * Turns any input into ONE number.
 * - A plain whole number up to 10 lakh stays as it is: "183" → 183.
 * - Anything else adds up its letters (A=1 … Z=26) and digits: "Sooraj Ram" → 110, "Ram7" → 39.
 */
export function toNumber(raw: string): Conversion {
  if (/^\d{1,7}$/.test(raw) && Number(raw) <= 1_000_000) {
    const N = Number(raw);
    return { N, lines: [`“${raw}” is already a number: ${fmt(N)}`] };
  }
  const posOf = (l: string) => (l >= "A" && l <= "Z" ? l.charCodeAt(0) - 64 : (l.codePointAt(0)! % 26) + 1);
  let parts = [...raw.toUpperCase()]
    .filter((ch) => /\p{L}/u.test(ch) || (ch >= "0" && ch <= "9"))
    .map((ch) => (ch >= "0" && ch <= "9" ? { label: ch, n: Number(ch) } : { label: `${ch}=${posOf(ch)}`, n: posOf(ch) }));
  const hasL = parts.some((p) => p.label.includes("=")), hasD = parts.some((p) => !p.label.includes("="));
  let how = hasL && hasD ? "A=1 … Z=26, digits as they are" : hasL ? "A=1 … Z=26" : "digits";
  if (!parts.length) {
    // Only symbols: use character codes so the maths still has something to work on.
    parts = [...raw].filter((ch) => ch.trim()).map((ch) => ({ label: `${ch}=${(ch.codePointAt(0)! % 26) + 1}`, n: (ch.codePointAt(0)! % 26) + 1 }));
    how = "character codes";
  }
  const N = parts.reduce((a, p) => a + p.n, 0);
  const lines = [`“${raw}” → ${parts.map((p) => p.label).join(", ")}  (${how})`];
  if (parts.length > 1) lines.push(`${parts.map((p) => p.n).join(" + ")} = ${fmt(N)}`);
  return { N, lines };
}

export function context(N: number): Ctx {
  return { N, d: String(N).split("").map(Number), words: toWords(N) };
}

const isSeven = (v: number) => Math.abs(v - 7) < 1e-9;

const PROPER = /^(Morse|Ramanujan|Zeno|Seven|Duckworth|Collatz|Kaprekar|Taylor|Monty|Euler|Goldbach|Golden|Pythagoras|Birthday|Scrabble|Roman|Harmonic|Fibonacci|Pigeonhole|The \d|The S)/;

/** Short, sentence-friendly names for the "Despite …" line: "Morse code, log base 2, the median …". */
export function despiteList(steps: Step[]): string {
  const names = steps.map((s) => {
    const short = s.name.split(/[:,(]/)[0].trim();
    return PROPER.test(short) ? short : short.charAt(0).toLowerCase() + short.slice(1);
  });
  const unique = [...new Set(names)];
  return unique.length > 1 ? `${unique.slice(0, -1).join(", ")} and ${unique[unique.length - 1]}` : unique[0] ?? "";
}

export function buildRun(input: string): Run {
  const raw = normalise(input);
  const { N, lines: origin } = toNumber(raw);
  const ctx = context(N);
  const rand = rng(hash(raw.toLowerCase()));
  const ladder: Step[] = [];

  // If the input already comes to 7 ("7", "G", "BE"), no more maths is needed.
  if (N === 7) {
    ladder.push({
      id: "literally-seven", tier: "A", name: "It is already 7", lines: ["No more maths needed."],
      value: 7, shown: "7", outcome: "hit", about: ABOUT["literally-seven"] ?? "",
    });
  }

  for (const tier of ladder.length ? [] : LADDER) {
    // Weighted shuffle: every method can be picked, but ones that land on 7 too easily come up less,
    // so wins rotate across many different theorems.
    const pool = METHODS.filter((m) => m.tier === tier)
      .map((m) => ({ m, key: Math.pow(rand(), 1 / (m.weight ?? 1)) }))
      .sort((x, y) => y.key - x.key)
      .map((x) => x.m);
    let taken = 0;
    for (const m of pool) {
      if (taken >= PER_TIER[tier]) break;
      const step = tryMethod(m, ctx);
      if (!step) continue;
      ladder.push(step);
      taken++;
    }
  }

  const hitAt = ladder.findIndex((s) => s.outcome === "hit");
  const steps = hitAt >= 0 ? ladder.slice(0, hitAt + 1) : ladder;
  const won = hitAt >= 0;
  const pick = (list: string[]) => list[Math.floor(rand() * list.length)];
  const image = !won ? pick(LOSE_MEMES) : rand() < PHOTO_SHARE ? `photos/${pick(PHOTOS.map((p) => p.file))}` : pick(WIN_MEMES);
  const inset = shuffle(PHOTOS.map((p) => `photos/${p.file}`), rand);
  return {
    input: raw,
    N,
    origin,
    steps,
    planned: ladder.length,
    won,
    hit: won ? ladder[hitAt] : undefined,
    cricket: won ? undefined : cricketerFor(steps.map((s) => s.value)),
    image,
    credit: creditFor(image),
    inset,
    remaining: won ? 0 : applicable(ctx).filter((m) => !ladder.some((s) => s.id === m.id)).length,
  };
}

/** Runs one method on N; null if it doesn't apply. */
function tryMethod(m: (typeof METHODS)[number], ctx: Ctx): Step | null {
  let w;
  try {
    w = m.run(ctx);
  } catch {
    w = null;
  }
  if (!w || !Number.isFinite(w.value)) return null;
  const outcome: Outcome = isSeven(w.value) ? "hit" : Math.abs(w.value - 7) < CLOSE ? "close" : "miss";
  return { id: m.id, tier: m.tier, name: m.name, lines: w.lines, value: w.value, shown: w.shown ?? fmt(w.value), outcome, about: ABOUT[m.id] ?? "" };
}

/** Every method that can work on this number. */
function applicable(ctx: Ctx) {
  return METHODS.filter((m) => tryMethod(m, ctx));
}

/**
 * The super over: after a not-Thala minute, try every remaining method on the same number,
 * still complex to simple, all the way to the end, then report how many reached 7.
 */
export function superOver(run: Run): Run {
  if (run.won || run.superOver) return run;
  const ctx = context(run.N);
  const rand = rng(hash(`${run.input.toLowerCase()}|super-over`));
  const tried = new Set(run.steps.map((s) => s.id));
  const extra: Step[] = [];
  for (const tier of LADDER) {
    const pool = METHODS.filter((m) => m.tier === tier && !tried.has(m.id))
      .map((m) => ({ m, key: Math.pow(rand(), 1 / (m.weight ?? 1)) }))
      .sort((x, y) => y.key - x.key);
    for (const { m } of pool) {
      const step = tryMethod(m, ctx);
      if (step) extra.push(step);
    }
  }
  // The super over plays every remaining method, then counts how many reached 7.
  const hits = extra.filter((s) => s.outcome === "hit");
  const steps = [...run.steps, ...extra];
  const won = hits.length > 0;
  const pick = (list: string[]) => list[Math.floor(rand() * list.length)];
  const image = !won ? "memes/lose-1" : rand() < PHOTO_SHARE ? `photos/${pick(PHOTOS.map((p) => p.file))}` : pick(WIN_MEMES);
  return {
    ...run,
    steps,
    planned: run.steps.length + extra.length,
    won,
    hit: won ? hits[0] : undefined,
    cricket: won ? undefined : cricketerFor(steps.map((s) => s.value)),
    image,
    credit: creditFor(image),
    superOver: { from: run.steps.length, total: steps.length, hits },
    remaining: 0,
  };
}
