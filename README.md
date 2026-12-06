<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/banner-dark.svg">
    <img src="docs/assets/banner-light.svg" alt="Thaladarshan: type anything, real maths tries to make it 7" width="100%">
  </picture>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-7a1f1f?style=flat-square" alt="MIT License"></a>
  <img src="https://img.shields.io/badge/Next.js-16-2a211a?style=flat-square&logo=nextdotjs&logoColor=white" alt="Next.js 16">
  <img src="https://img.shields.io/badge/runs%20on-Vercel%20Hobby-2a211a?style=flat-square&logo=vercel&logoColor=white" alt="Runs on Vercel Hobby">
  <img src="https://img.shields.io/badge/AI%20calls-0-7a1f1f?style=flat-square" alt="AI calls: zero">
  <img src="https://img.shields.io/badge/methods-89-f2c94c?style=flat-square" alt="89 maths methods">
</p>

<p align="center">
  <b>A meme on the outside, a maths lesson on the inside.</b><br>
  Type anything. For one minute, real theorems try to make it 7, from Kaprekar and Euler down to counting letters, and every step is explained.
</p>

<p align="center">
  <a href="#the-maths-is-the-point">The maths</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#what-you-get">What you get</a> ·
  <a href="#run-it">Run it</a> ·
  <a href="docs/setup.md">Setup guide</a>
</p>

<br>

## What is this

"Thala for a reason" is the meme where everything, somehow, adds up to 7, Dhoni's shirt number.

My first version's answers often didn't make sense, and it errored a lot.

This one does every calculation in plain code. It starts with the hardest maths, famous theorems and calculus, and works down to counting letters. Every line is shown on screen, Doordarshan-bulletin style.

If it reaches 7, the meme fills the screen, and below it you see exactly how, plus the idea behind that maths. If a full minute passes with no 7, you get the colour bars and *रुकावट के लिए खेद है*, and a short list of the theorems you met on the way.

## The maths is the point

The meme gets people in. The maths is what I want them to leave with.

Most people never meet Kaprekar's constant, Euler's bridges, the birthday paradox or Goldbach's conjecture. Yet each fits in two sentences and is genuinely surprising. Trying to turn your name into 7 is a good excuse to meet them.

- **Complex to simple.** Every run opens with famous problems and calculus, then falls back to powers and logs, number games, and finally plain counting. About 6 wins in 10 come from a famous theorem, not from counting letters.
- **38 famous problems, and they take turns.** Legendre, Lagrange, Wilson, Fermat, the Chinese remainder theorem, Catalan, Bertrand, twin primes, partitions, Josephus, Tower of Hanoi, the Chicken McNugget theorem and more. Each run picks 5. Theorems that land on 7 too easily are picked less often, so across 195 test inputs, 50 different methods produced the winning 7 and none won more than 6% of the time.
- **"How it reached 7" is the real output.** It shows the full working of the method that hit, then *the maths behind it* in plain words.
- **Every method has a note.** All 89 carry a one- or two-line explanation (`src/engine/about.ts`), for example:
  - **Kaprekar's routine:** sort a 4-digit number's digits big-to-small, subtract small-to-big, and you always reach 6174 in at most 7 rounds. D. R. Kaprekar, an Indian school teacher, found it in 1949.
  - **Taylor series:** build eˣ from 1 + x + x²/2! + … At x = 2, stopping after the x⁴ term gives exactly 7.
  - **Seven Bridges of Königsberg:** Euler proved the walk impossible in 1736, and invented graph theory doing it.
  - **Harmonic series:** 1 + 1/2 + 1/3 + … grows forever, but needs 616 terms just to pass 7.
- **Nothing is faked.** Every number is computed, so anyone can check it. Where a famous problem needs bending, the assumption is stated openly.
- **Keep going: the super over.** After a not-Thala minute you can play every remaining method on the same number, at speed. If any reach 7, it's *Thala on appeal* ("10 of 88 ways"). If none do, Doordarshan closes for the night: *आज का प्रसारण यहीं समाप्त होता है*. That's rare: only 8 numbers from 1 to 3,000 (2, 1674, 1746, 2052, 2189, 2220, 2406, 2550) survive every method.
- **Even a miss teaches.** The not-Thala ending lists the theorems you met, and the full list of methods tried folds open below it.

## Why open source

The joke only works if the maths is real. Anyone can open `src/engine/methods.ts` and check a step, or add a method of their own.

## Caveats

- **About 1 input in 4 is not Thala.** That's on purpose. Each run uses 19 of the 89 methods, tuned so the not-Thala ending turns up often enough to be funny.
- **Complex-first means quicker wins.** Famous problems hit 7 fairly often, so the median win now lands around method 4 (about 13 seconds), not halfway through the minute.
- **"Assume" means assume.** Tier E bends famous problems with an assumption it states openly, e.g. "assume every repeated letter is a bridge".
- **The cricketer list is hand-made.** Shirt numbers were checked against Wikipedia on 5 Dec 2026.
- **Images:** the memes are fan-made, used as memes. The 11 Dhoni photos are from Wikimedia Commons under CC BY and CC BY-SA, credited on screen and on `/credits`.

## How it works

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/how-it-works-dark.svg">
    <img src="docs/assets/how-it-works-light.svg" alt="Input seeds a 19-method ladder; it ends at Thala or at the interruption card" width="100%">
  </picture>
</p>

- **Step 00: your input becomes one number.** Letters count as their alphabet position (A=1 … Z=26) and digits as themselves, all added up: "Sooraj Ram" → 110, "Ram7" → 39, a phone number → its digit sum. A plain number up to 10 lakh ("183", "2026") stays as it is.
- **Then every method works on that one number.** 110 goes through Goldbach, Euler's totient, primes, logs and digit games, so the whole run is one story you can follow. For example: 110 → its divisors 1 + 2 + 5 + 10 + 11 + 22 + 55 = 106 → 1 + 0 + 6 = 7.
- **If the input already comes to 7** ("7", or just "G"), it's Thala on the spot.
- The input also picks which 19 of the 89 methods run, so the same input always gives the same proof.
- Methods run from complex to simple, across five tiers: **famous problems → calculus → powers and logs → number games → text**.
- A result within 0.05 of 7 is **umpire's call**. The antenna wobbles, the screen goes to snow, and it doesn't count.

## What you get

| | |
|---|---|
| **One screen, all the working.** Every method is typed out line by line, with ✗, ≈ or ✓ | **How it reached 7.** The winning method's full working and the maths behind it, under the meme |
| **89 plain-English maths notes.** One per method, from Euler's totient to happy numbers | **Complex to simple.** Famous theorems first, counting letters last |
| **89 real methods on one number.** Goldbach, Legendre, Wilson, partitions, Josephus, Collatz, Taylor series, Ramanujan's 1729 | **Not-Thala ending.** Colour bars, "Despite all this…", your closest number and the cricketer who wore it |
| **A 1991 living room.** Rabbit-ear antenna, crochet doily, plastic flowers, THALATRON plate | **Knobs that work.** Channel replays the run; volume turns on the beeps and the 1 kHz test tone |
| **Super over.** "Keep going?" plays all the remaining methods after a miss: Thala on appeal, or the broadcast closes for the night | **Rotating winners.** Weighted picks, so 50 different methods share the wins |
| **Share links that replay.** `/?q=your input` plays the same run for a friend | **Share card.** A 1200×630 image for WhatsApp and X, drawn per result |
| **File-photo inset.** A Dhoni photo in the corner of the bulletin, changing as the methods run | **Photo or meme.** Wins show a meme, or a credited Dhoni photo about 40% of the time |

## Screenshots

<p align="center">
  <img src="docs/assets/screen-bulletin.jpg" alt="The bulletin mid-run, every method on one screen" width="32%">
  <img src="docs/assets/screen-thala.jpg" alt="Thala for a reason" width="32%">
  <img src="docs/assets/screen-not-thala.jpg" alt="रुकावट के लिए खेद है" width="32%">
</p>

## Run it

```bash
npm install
npm run dev
```

No keys, no database. To check the hit rate after changing methods: `npx tsx scripts/simulate.ts`. Full setup and deploy steps: [docs/setup.md](docs/setup.md).

## Files that matter

| File | What it does |
|---|---|
| `src/engine/methods.ts` | The 89 proof methods, tiers A–E, all working on one number |
| `src/engine/about.ts` | The maths behind each method, in plain words |
| `src/engine/run.ts` | Seeds and builds a run; `LADDER` sets the order (complex to simple), `PER_TIER` the count per tier, and method `weight`s keep the winners rotating |
| `src/engine/cricketers.ts` | Shirt numbers and famous scores for the not-Thala ending |
| `src/engine/photos.ts` | The Dhoni photos and their credits |
| `src/components/Thaladarshan.tsx` | The TV: power-on, ident, bulletin, endings |
| `src/app/api/card/route.tsx` | The share card image |
| `scripts/simulate.ts` | Plays a few hundred inputs and reports the not-Thala rate |

## License

MIT. See [LICENSE](LICENSE).
