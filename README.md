# Ojol Tools

The weekly setoran slip for ride-hailing drivers: one sheet with the week's takings and a
LUNAS stamp, a profit calculator, and a paper board of waiting spots and driver notes.

![The setoran slip at 1440 px](public/readme/hero.png)

## What is on the pages

- **Setoran** — the week's slip: trips, average per trip, today's takings, the total, a
  LUNAS stamp, a signature line and the counterfoil copy. A tally column beside it splits
  earnings, tips and running costs into the money actually kept.
- **Hitung** — trips, average fare, fuel and rental; the sheet shows gross, what is left
  after fuel, net per trip and the final figure, with a MINUS stamp when costs win.
- **Rute** — three busy corridors, six waiting spots with rating and peak hours, six driver
  notes, and a safety note.
- **Catatan** — a form that posts straight to the board, with required fields, then the ten
  most recent notes.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000. Production build: `npm run build && npm start`.

## Status

Prototype. Every screen is a client component and reads seed data from `src/lib/store.ts`.
State lives in memory, so a reload returns to the seed: there is no backend, no auth and no
live map — the route page is a curated list, not a geolocation service. Money is formatted
with `Intl.NumberFormat` for IDR.

## Type and colour

JetBrains Mono carries headings and body; Special Elite is used only inside the stamps. The
palette is pink carbon paper, black ink and stamp violet, all defined as OKLCH tokens in
`src/app/globals.css` — no colour literals in components.
