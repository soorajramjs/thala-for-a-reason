// Builds one run: a fixed, seeded ladder of methods for this input, played from the most complex maths
// (famous theorems, calculus) down to the simplest (counting letters).
// The same input always gives the same run, so friends can check each other's results.

import { ABOUT } from "./about";
import { METHODS, type Ctx, type Tier } from "./methods";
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
  steps: Step[]; // the steps actually played (stops at the first hit)
  planned: number; // how many methods were lined up for the minute
  won: boolean;
  hit?: Step;
  cricket?: CricketLink;
  image: string; // path under /public, without extension, e.g. "memes/win-1" or "photos/dhoni-04"
  credit?: string; // set when the image is a licensed photo
  inset: string[]; // file photos shown in the bulletin's corner, one per few methods
}

/** How many methods each tier gets per run. Tuned with scripts/simulate.ts for a ~25–30% "not Thala" rate. */
export const PER_TIER: Record<Tier, number> = { A: 3, B: 4, C: 4, D: 4, E: 4 };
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

export function context(raw: string): Ctx {
  const letters = [...raw.toUpperCase()].filter((ch) => /\p{L}/u.test(ch));
  const pos = letters.map((l) => (l >= "A" && l <= "Z" ? l.charCodeAt(0) - 64 : (l.codePointAt(0)! % 26) + 1));
  const digits = [...raw].filter((ch) => ch >= "0" && ch <= "9").map(Number);
  let nums = digits.length >= 2 ? digits : pos;
  if (!nums.length) nums = [...raw].map((ch) => (ch.codePointAt(0)! % 26) + 1);
  const words = raw.split(" ").filter(Boolean);
  return {
    raw,
    letters,
    pos,
    digits,
    nums,
    numsFrom: digits.length >= 2 ? "digits" : "letters",
    words,
    L: letters.length,
    W: words.length,
    S: nums.reduce((a, b) => a + b, 0),
  };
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
  const ctx = context(raw);
  const rand = rng(hash(raw.toLowerCase()));
  const ladder: Step[] = [];

  for (const tier of LADDER) {
    const pool = shuffle(METHODS.filter((m) => m.tier === tier), rand);
    let taken = 0;
    for (const m of pool) {
      if (taken >= PER_TIER[tier]) break;
      let w;
      try {
        w = m.run(ctx);
      } catch {
        w = null;
      }
      if (!w || !Number.isFinite(w.value)) continue;
      const outcome: Outcome = isSeven(w.value) ? "hit" : Math.abs(w.value - 7) < CLOSE ? "close" : "miss";
      ladder.push({ id: m.id, tier, name: m.name, lines: w.lines, value: w.value, shown: w.shown ?? fmt(w.value), outcome, about: ABOUT[m.id] ?? "" });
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
    steps,
    planned: ladder.length,
    won,
    hit: won ? ladder[hitAt] : undefined,
    cricket: won ? undefined : cricketerFor(steps.map((s) => s.value)),
    image,
    credit: creditFor(image),
    inset,
  };
}
