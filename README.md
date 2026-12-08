# Ojol Tools

Dashboard for ride-hailing drivers in Indonesia: today's earnings, a per-shift profit
calculator, waiting-spot notes, and a community tips feed.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000. Production build: `npm run build && npm start`.

## Status

Prototype. All screens are client components. Earnings, waiting spots and community
tips come from seed data in `src/lib/store.ts`; state lives in memory, so edits reset on
reload. There is no backend, no auth and no live map — the route page is a curated list,
not a geolocation service. Numbers are formatted with `Intl.NumberFormat` for IDR.
