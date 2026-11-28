# Pocketly — Frontend

Pocketly is an AI agent that runs a user's money plan. The user logs what happens (spending, income, receipts by scan) and tells Pocketly about their reality; the agent keeps the plan balanced — the daily allowance, savings deposits, wishlist verdicts — and reports every change it makes. The app is bilingual (Indonesian / English).

This repository is the frontend only: Next.js 16, React 19, TypeScript, Tailwind CSS 4, TanStack Query and Zustand. The backend (a separate team) owns the business logic; screens the backend doesn't serve yet run on dummy data.

## Getting started

Needs Node 22.12 or newer (`.nvmrc` pins 24, the current LTS).

```bash
cp .env.example .env.local   # then pick a NEXT_PUBLIC_API_MOCKING mode
npm install
npm run dev                  # http://localhost:3000
```

`NEXT_PUBLIC_API_MOCKING` decides where data comes from:

| Mode       | Sign-in      | Everything else |
| ---------- | ------------ | --------------- |
| `enabled`  | dummy        | dummy           |
| `data`     | real backend | dummy           |
| `disabled` | real backend | real backend    |

In dummy mode any email and password sign in (the password `salah` fails), `?status=safe|warning|stop` previews a state on Beranda, Rencana and Asisten, and `pocketlyMock.reset()` in the browser console starts the data over.

## Scripts

| Command            | What it does                            |
| ------------------ | --------------------------------------- |
| `npm run dev`      | Development server                      |
| `npm run build`    | Production build                        |
| `npm run lint`     | ESLint                                  |
| `npm run format`   | Prettier (`format:check` to only check) |
| `npm test`         | Unit and component tests (Vitest)       |
| `npm run test:e2e` | End-to-end tests (Playwright, dummy)    |

A pre-commit hook runs ESLint and Prettier on staged files.

## Where to read next

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — folder layout, coding standards, patterns, internationalization
- [`docs/decisions/`](docs/decisions/) — decisions taken (or still open) and why, one file each
