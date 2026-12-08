# Daily Challenge

One fun, slightly useful challenge every day: learn five words in a new language, fold a paper crane, find three constellations.

## What it does

- A new challenge each day, picked from the categories you choose, avoiding repeats.
- **I did it!** marks it done; you can then take a bonus challenge or undo.
- **Skip** swaps it for another one (3 skips a day). Skipping doesn't break your streak.
- Streak = days in a row with at least one challenge done. Today's streak stays alive until midnight.
- History tab shows past days, totals, best streak and a per-category breakdown.
- Everything is saved in your browser (no account needed yet).

## Live app

https://zhoheb.github.io/daily-challenge/ (on your phone, use Share > Add to Home Screen on iPhone or Install app on Android).

Every push to `main` runs the tests, builds, and deploys to GitHub Pages (`.github/workflows/deploy.yml`).

## Run it

```bash
npm install
npm run dev     # local dev server
npm test        # game logic tests
npm run build   # production build in dist/
```

## Editing challenges

All challenges live in `src/data/challenges.json`. Each one has an `id` (never reuse or change it once people have used the app, since history refers to it), `category`, `title`, `how`, `why`, `minutes` and `difficulty` (1 to 3).

## Code map

- `src/lib/game.ts`: picking, done, skip, bonus, streaks (pure functions, tested in `game.test.ts`)
- `src/lib/storage.ts`: saving to localStorage
- `src/components/`: the Today, History and Categories screens

Stack: React + TypeScript + Vite. Built to become an installable PWA, and later a mobile app with Capacitor.
