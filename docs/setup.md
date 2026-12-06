# Setup

## Run locally

Needs Node 22 or newer.

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # check that the production build passes
```

No API keys and no database. All the maths runs in the browser; the share card is drawn on the server.

## Deploy to Vercel (Hobby)

1. Push the folder to GitHub with GitHub Desktop. It follows `.gitignore`, so `data/`, `node_modules/` and `.next/` stay out.
2. In Vercel, choose **Add New → Project** and import the repo. The defaults are right: framework Next.js, no build settings to change.
3. No environment variables are needed. Share cards use Vercel's production URL automatically.
   - On a custom domain, set `NEXT_PUBLIC_SITE_URL=https://your-domain` so share links point there.
4. Deploy, then test one link in WhatsApp, e.g. `https://<your-site>/?q=Chennai`. The preview should show the card.

## Tuning the joke

- `LADDER` in `src/engine/run.ts` sets the order (today complex to simple: E, D, C, B, A). `PER_TIER` sets how many methods each tier gets per run; fewer methods means more "not Thala".
- A method can carry a `weight` (default 1). Lower it for methods that land on 7 too easily, so wins keep rotating. `scripts/simulate.ts` reports how many different methods win and the biggest single share; today 50 different winners, none above 6%.
- After any change, run `npx tsx scripts/simulate.ts`. Today it gives about **28% not Thala**, with the median hit around step 4 of 19, mostly from famous problems.
- To see one input's full working: `npx tsx scripts/simulate.ts "Virat Kohli"`.

## Adding a method

Add an entry to `METHODS` in `src/engine/methods.ts`:

```ts
{ id: "my-method", tier: "C", name: "What it does, in plain words", run: (c) =>
    ({ lines: ["the working, line by line"], value: 6.5 }) },
```

- Return `null` when the method doesn't fit the input (e.g. a log of 0).
- A method gets `{ N, d, words }`: the one number, its digits, and its English name. Work only from those.
- `value` must come from real maths on N. If it is exactly 7, the run ends there.
- Add a plain-English note for it in `src/engine/about.ts` (one or two sentences on the idea behind it).

## Memes

- Win memes are `public/memes/win-*.jpg`; not-Thala memes are `public/memes/lose-*.jpg`.
- To add one, drop in a JPG (≤ 900 px) with the next number and add its name to `WIN_MEMES` or `LOSE_MEMES` in `run.ts`.
- Raw originals live in `data/memes-raw/`, which is not committed.

## Dhoni photos

- `public/photos/dhoni-*.jpg` are 11 photos from Wikimedia Commons (CC BY, CC BY-SA). They show in a "file photo" inset during the run, and in about 40% of wins (`PHOTO_SHARE` in `run.ts`).
- Each one carries its credit (`src/engine/photos.ts`). The credit shows on screen, on the share card and on `/credits`. Keep the credits if you swap photos.
- Only add photos whose licence allows reuse, e.g. from Commons, and add the author and licence to `photos.ts`.
