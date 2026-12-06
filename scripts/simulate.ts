// Run: npx tsx scripts/simulate.ts [input …]
// With no inputs, plays a few hundred varied inputs and reports how often "not Thala" happens
// and how far into the minute a hit usually lands. Use it to tune PER_TIER in src/engine/run.ts.

import { buildRun, PER_TIER } from "../src/engine/run";

const args = process.argv.slice(2);
if (args.length) {
  for (const a of args) {
    const r = buildRun(a);
    console.log(`\n=== ${r.input} → ${r.won ? "THALA" : "NOT THALA"} (${r.steps.length}/${r.planned} steps)`);
    r.steps.forEach((s, i) => console.log(`${String(i + 1).padStart(2)}. [${s.tier}] ${s.name}: ${s.lines.join(" | ")} = ${s.shown} ${s.outcome}`));
    if (r.cricket) console.log("   ", r.cricket.text);
  }
  process.exit(0);
}

const names = "Sooraj Priya Rahul Anjali Arjun Divya Karthik Meera Vikram Sneha Aditya Kavya Rohan Pooja Siddharth Lakshmi Ganesh Fatima Joseph Harpreet Ayesha Naveen Deepika Suresh Ramesh Bala Murugan Selvi Vijay Ajith Rajini Kamal Dhanush Trisha Nayanthara Samantha Mahesh Prabhas Allu Ranbir Alia Shah Rukh Salman Aamir Amitabh".split(" ");
const words = "Monday Tuesday Wednesday Thursday Friday Saturday Sunday Biryani Dosa Idli Pizza Maggi Chai Coffee Samosa Chennai Mumbai Delhi Bangalore Kolkata Hyderabad Pune Office Exam Love Mom Dad Boss Salary Traffic Rain Cricket Football IPL Whistle Podu Yellove Lion Tiger Elephant Monkey iPhone Android Netflix Instagram WhatsApp Google Amazon Swiggy Zomato Bitcoin Startup Wedding Diwali Pongal Onam Holi Christmas Hi Hello Bro Machi Da Yes No Maybe".split(" ");
const phrases = ["Virat Kohli", "MS Dhoni", "Rohit Sharma", "Taylor Swift", "Bangalore traffic", "My exam", "Thala for a reason", "Chennai Super Kings", "Mumbai Indians", "Monday morning", "Filter coffee", "Board exam results", "Appraisal season", "Work from home", "Elon Musk", "Sachin Tendulkar", "World Cup 2011", "Final over", "Last ball six", "Super over"];
const nums = ["12/05/2026", "07/07/1981", "9876543210", "2011", "183", "42", "1729", "3.14", "100", "12345", "31/12/1999", "15/08/1947", "26/01/1950", "8888", "2024", "999", "7777"];

const inputs = [...names, ...words, ...phrases, ...nums];
for (let i = 0; i < names.length; i++) inputs.push(`${names[i]} ${names[(i * 7 + 3) % names.length]}`);

let lose = 0;
const hitStep: number[] = [];
const hitBy = new Map<string, number>();
const tierHits = new Map<string, number>();
let closeCount = 0;
for (const inp of inputs) {
  const r = buildRun(inp);
  closeCount += r.steps.filter((s) => s.outcome === "close").length;
  if (!r.won) { lose++; continue; }
  hitStep.push(r.steps.length);
  hitBy.set(r.hit!.id, (hitBy.get(r.hit!.id) || 0) + 1);
  tierHits.set(r.hit!.tier, (tierHits.get(r.hit!.tier) || 0) + 1);
}
hitStep.sort((a, b) => a - b);
const pct = (n: number) => `${((n / inputs.length) * 100).toFixed(1)}%`;
console.log(`inputs: ${inputs.length}   per tier: ${JSON.stringify(PER_TIER)}`);
console.log(`not Thala: ${lose} (${pct(lose)})`);
console.log(`hit step: median ${hitStep[Math.floor(hitStep.length / 2)]}, quartiles ${hitStep[Math.floor(hitStep.length / 4)]}–${hitStep[Math.floor((hitStep.length * 3) / 4)]}`);
console.log(`hits by tier: ${JSON.stringify(Object.fromEntries([...tierHits].sort()))}`);
console.log(`umpire's calls shown: ${closeCount}`);
const wins = [...hitBy.values()].reduce((a, b) => a + b, 0);
console.log(`different winning methods: ${hitBy.size}; the most common wins ${(([...hitBy.values()].sort((a, b) => b - a)[0] / wins) * 100).toFixed(1)}% of the time`);
console.log(`top hitting methods: ${[...hitBy].sort((a, b) => b[1] - a[1]).slice(0, 15).map(([k, v]) => `${k}:${v}`).join(", ")}`);
