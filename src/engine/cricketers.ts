// Shirt numbers and famous scores used for the "not Thala" ending.
// Checked 5 Dec 2026 against the ODI/T20I shirt numbers in each player's English Wikipedia infobox.
// Famous scores are well-known records. Re-check if you add a name.

export const JERSEYS: Record<number, string> = {
  1: "KL Rahul",
  3: "Jacques Kallis",
  7: "MS Dhoni",
  8: "Ravindra Jadeja",
  10: "Sachin Tendulkar",
  11: "Mohammed Shami",
  12: "Yuvraj Singh",
  14: "Ricky Ponting",
  17: "AB de Villiers and Rishabh Pant",
  18: "Virat Kohli",
  19: "Rashid Khan",
  22: "Kane Williamson",
  23: "Shane Warne",
  30: "Pat Cummins",
  31: "David Warner",
  32: "Glenn Maxwell",
  33: "Hardik Pandya",
  45: "Rohit Sharma",
  49: "Steve Smith",
  55: "Ben Stokes",
  56: "Babar Azam",
  63: "Suryakumar Yadav and Jos Buttler",
  66: "Joe Root",
  77: "Shubman Gill",
  93: "Jasprit Bumrah",
  99: "Ravichandran Ashwin",
};

export const FAMOUS_SCORES: Record<number, string> = {
  175: "Kapil Dev's 175* against Zimbabwe in 1983",
  183: "MS Dhoni's 183* against Sri Lanka in 2005",
  200: "Sachin Tendulkar's first ODI double hundred in 2010",
  264: "Rohit Sharma's 264, the highest ODI score",
  400: "Brian Lara's 400*, the highest Test score",
};

export interface CricketLink {
  number: number;
  text: string;
}

/** Pick the number closest to 7 that a cricketer is linked to. Falls back to the closest number of all. */
export function cricketerFor(values: number[]): CricketLink {
  const ints = [...new Set(values.filter((v) => Number.isFinite(v)).map((v) => Math.round(v)))].filter((v) => v !== 7 && v >= 0);
  const byCloseness = (a: number, b: number) => Math.abs(a - 7) - Math.abs(b - 7) || a - b;
  const known = ints.filter((v) => JERSEYS[v] || FAMOUS_SCORES[v]).sort(byCloseness);
  if (known.length) {
    const n = known[0];
    return { number: n, text: JERSEYS[n] ? `${JERSEYS[n]} wore ${n}.` : `${n}: ${FAMOUS_SCORES[n]}.` };
  }
  const n = ints.sort(byCloseness)[0] ?? 0;
  return { number: n, text: `No cricketer we know wore ${n}. Even cricket refuses this number.` };
}
