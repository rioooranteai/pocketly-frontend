# Pocketly Frontend - Architecture & Development Guide

**Last Updated:** 2026-09-24

## 📋 Project Overview

**Pocketly** is an AI-powered personal finance tracker application that helps users:

- 📸 Automatically extract expenses from receipt images using AI vision
- 📝 Manually log financial transactions
- 🧭 Let an AI agent keep the money plan balanced and report every change
- 💬 Chat with an AI assistant for financial insights (RAG + NL2SQL)
- 🔍 Get automatic spending pattern analysis and recommendations

**Tech Stack:**

- **Framework**: Next.js 16.3.5 (App Router, React 19)
- **UI**: shadcn/ui + Tailwind CSS 4
- **State Management**: TanStack Query + Zustand
- **Language**: TypeScript strict mode
- **Linting**: ESLint 9
- **Backend**: Go (Gin + GORM + SQLite)

---

## 🏗️ Folder Structure

```
src/
├── app/                          # Next.js App Router (routing only)
│   ├── layout.tsx                # Root layout with providers
│   ├── page.tsx                  # Redirects to /login
│   ├── globals.css               # Design tokens + global styles
│   ├── providers.tsx             # QueryClientProvider (getQueryClient)
│   ├── (auth)/                   # Public pages: login, register
│   │   └── layout.tsx
│   └── (app)/                    # Protected pages (AuthGuard + Sidebar)
│       ├── layout.tsx
│       ├── dashboard/page.tsx
│       ├── plan/                 # Rencana, composed from five features:
│       │   ├── page.tsx          # plan-page (fetches GET /plan once) →
│       │   └── allocation-tab.tsx # sections in money-map order
│       └── transactions/         # Dompet: wallet-view + wallet-income-panel
│
├── components/
│   ├── ui/                       # Base UI primitives (shadcn/ui style)
│   │   ├── button.tsx            # Variants: default, primary, destructive, …
│   │   ├── input.tsx, password-input.tsx, field-error.tsx
│   │   ├── label.tsx
│   │   ├── dialog.tsx
│   │   └── sheet.tsx             # Side panel (Radix Dialog docked to an edge)
│   └── shared/                   # App-wide composite components, by role
│       ├── layout/               # The app frame around protected pages
│       │   ├── mobile-nav.tsx    # Top bar + sidebar drawer below lg
│       │   ├── top-bar.tsx       # Page header: search + signed-in user
│       │   ├── top-bar-user.tsx  # Avatar, name, email (same on every page)
│       │   ├── use-transaction-search.ts # Search that opens Dompet's list
│       │   └── sidebar/
│       │       ├── sidebar.tsx   # Shell — variant: rail (desktop) | drawer
│       │       ├── sidebar-nav.tsx # NAV_ITEMS (max. 4) + the nav list
│       │       ├── sidebar-nav-item.tsx
│       │       ├── sidebar-collapse-toggle.tsx
│       │       ├── sidebar-avatar.tsx
│       │       ├── buy-action.tsx # "Mau beli sesuatu?" (global action)
│       │       ├── account-menu.tsx # Gear button (rail) + popup state
│       │       └── account-menu-panel.tsx # Profil · Bahasa · Keluar
│       ├── providers/            # Wrappers that gate/feed their children
│       │   ├── auth-guard.tsx    # Protected pages: token or → /login
│       │   ├── i18n-provider.tsx # IntlProvider for the saved language
│       │   └── api-mocking.tsx   # Starts MSW in dummy-data mode (dev)
│       ├── feedback/             # Full-screen states and confirmations
│       │   ├── status-screen.tsx # Base layout of the two below
│       │   ├── not-found-screen.tsx
│       │   ├── route-error.tsx   # error.tsx boundaries
│       │   ├── section-error.tsx # A page's data failed: message + retry
│       │   └── confirm-dialog.tsx
│       ├── plan/                 # Shared by Rencana's section features:
│       │                         # form-parts, plan-section, form-dialog,
│       │                         # why-button
│       ├── detail/meta-item.tsx  # A fact in a detail sheet (income, purchase)
│       └── i18n/
│           ├── language-switcher.tsx # Segmented ID | EN toggle
│           └── document-title.tsx    # Translated <title> per page
│
├── features/                     # Feature-based organization
│   ├── auth/
│   │   ├── components/           # Login/Register forms, auth visual panel
│   │   ├── hooks/                # use-auth-mutations (useLogin, useRegister)
│   │   └── api.ts
│   ├── transactions/
│   │   ├── components/           # View, toolbar, grouped list, detail
│   │   │                         # sheet, add modal + steps, fields form
│   │   ├── hooks/                # use-transactions, use-transaction-mutations,
│   │   │                         # use-transaction-list-params (URL state),
│   │   │                         # use-receipt-file, use-cooldown
│   │   ├── api.ts
│   │   ├── list-utils.ts         # Month filter, search, day groups, URL params
│   │   ├── query-keys.ts         # transactionKeys factory
│   │   ├── schemas.ts            # zod form validation
│   │   ├── types.ts              # Form-side types
│   │   └── utils.ts              # Form <-> API payload mapping
│   ├── home/                     # Beranda (served at /dashboard)
│   │   ├── components/           # home-view (layout), skeleton, error,
│   │   │   │                     # then one folder per section:
│   │   │   ├── allowance/        # Banner: verdict, reason, progress pill
│   │   │   ├── categories/       # Top 3 categories this month
│   │   │   ├── balance/          # "Update catatan" reminder + previews
│   │   │   ├── passes/           # Pattern + wishlist ("wallet pass" cards)
│   │   │   └── health/           # Score ring, figures, upcoming bills
│   │   ├── hooks/                # use-home (?status= preview in mock mode)
│   │   ├── api.ts                # GET /home (proposed; mock mode only)
│   │   ├── query-keys.ts         # homeKeys factory
│   │   ├── status.ts             # Status colours + level → band guard
│   │   └── utils.ts              # Percent, dates, ring, greeting
│   ├── plan/                     # Rencana's frame: GET /plan (use-plan),
│   │                             # header, money map (money-map/), the
│   │                             # agent's rebalance card, skeleton, error
│   ├── income/                   # Recurring income + Dompet's income tab
│   ├── bills/                    # Bills & debts: list, form, rows, /bills
│   ├── savings/                  # Funds, deposits, use-savings-form
│   ├── wishlist/                 # Wishlist cards, form, photo field
│   │                             # (each: components/, hooks/, api.ts —
│   │                             # proposed endpoints, mock only)
│   ├── assistant/                # Asisten's chat (POST /assistant/chat)
│   └── agent/                    # Agent reports: the modal (app shell) and
│                                 # the history (beside Asisten's chat)
│
├── lib/                          # Utilities & configuration
│   ├── api-client.ts             # HTTP client, ApiError, getErrorMessage,
│   │                             # configureApiClient (session injected)
│   ├── categories.ts             # Icon/color per category + translated label
│   ├── i18n/
│   │   ├── config.ts             # LOCALES, DEFAULT_LOCALE ("id"), Intl tags
│   │   ├── messages/id.ts        # Reference catalog (typed, ICU syntax)
│   │   ├── messages/en.ts        # Must match id.ts key for key
│   │   ├── translator.ts         # MESSAGES + getTranslator (non-React code)
│   │   └── testing.tsx           # renderWithIntl for component tests
│   ├── query-client.ts           # getQueryClient (per-request on server)
│   ├── plan-query.ts             # planKeys, useInvalidatePlan,
│   │                             # usePlanPreview — the plan's cache, shared
│   │                             # by every feature that changes it
│   ├── status-style.ts           # Aman/Waspada/Stop colours (shared)
│   ├── utils.ts                  # cn, format*, toDateInputValue
│   └── constants.ts              # Routes, storage keys, validation
│
├── mocks/                        # Dummy API (MSW) for dev without backend
│   ├── handlers/                 # One file per domain + shared helpers;
│   │                             # index.ts composes `handlers`
│   ├── plan/, assistant/         # Larger mocks, split by part
│   ├── calendar.ts               # The shared dummy calendar (payday …)
│   ├── seed.ts, db.ts            # Seed data + sessionStorage-backed store
│   ├── home.ts, bills.ts, agent.ts, balance.ts
│   └── browser.ts
│
├── types/
│   ├── api/                      # Backend DTOs, one file per domain;
│   │                             # import from "@/types/api" (index.ts)
│   └── use-intl.d.ts             # Types translation keys + ICU arguments
│
└── stores/                       # Zustand stores (client state)
    ├── auth.ts                   # Token + user (persisted: pocketly_auth),
    │                             # endSession, clearUserData (chat, drafts,
    │                             # queries: nothing outlives a session)
    ├── assistant.ts              # Asisten's conversation (sessionStorage)
    ├── drafts.ts                 # Unsaved form input (sessionStorage)
    ├── locale-store.ts           # UI language (persisted: pocketly_locale)
    ├── api-client-session.ts     # Token, 401 handling, locale for apiClient
    └── ui-store.ts               # Sidebar collapse (persisted: pocketly_ui)
```

---

## 🔌 Key Integrations & APIs

### Backend Endpoints (v1 API)

**Base URL**: `http://localhost:8080/api/v1`

#### Auth

```
POST   /register                  # Register new user
POST   /login                     # Login user → returns {name, email, token}
```

#### Transactions

```
POST   /transactions              # Create transaction
GET    /transactions              # List all user transactions
GET    /transactions/:id          # Get single transaction
PUT    /transactions/:id          # Update transaction
DELETE /transactions/:id          # Delete transaction
POST   /transactions/scan         # Upload receipt image → AI extracts items
```

#### Data Models

> Source of truth: the backend's `docs/api-contract.md`. `src/types/api/`
> mirrors it (one file per domain); when they disagree, the contract wins.

```typescript
AuthResponse {            // /register, /login — NOT wrapped in `data`
  name: string
  email: string
  token: string           // JWT, valid 12 hours, no refresh
}

Transaction {             // wrapped as {data} or {message, data}
  id: string (UUID)
  description: string
  category: Category      // server-assigned, never sent by the FE
  total_amount: number    // server-computed, never sent by the FE
  date: string            // full RFC 3339 with offset; bare dates rejected
  items: TransactionItem[]
}

TransactionItem {         // no id
  name: string
  quantity: number        // integer >= 0
  price: number           // >= 0
}

Category = "food" | "transportation" | "shopping" | "bills"
         | "entertainment" | "health" | "others" | "uncategorized"
```

Errors are `{ "error": string }` (unknown routes: plain-text 404). DELETE
answers 204 with no body. Receipt uploads are capped at 5MB and rate-limited
(429 + `Retry-After`).

**Auth Flow:**

- Response: `{name, email, token}`
- Token held in the Zustand auth store, persisted to localStorage (key: `pocketly_auth`)
- Sent via `Authorization: Bearer <token>` header
- No refresh token — on a 401 `apiClient` calls `endSession()` (clears the session + query cache) and AuthGuard sends the user to /login. Logout calls the same `endSession()`.
- `apiClient` gets the token and 401 handling via `configureApiClient(apiClientSession)` in `app/providers.tsx`

---

## 🎨 Architecture Patterns

### 1. **Feature-Based Organization**

- Each feature lives in its own folder: `features/[feature-name]/`
- Contains: components, hooks, API calls, and feature-specific types
- Prevents mixing concerns and makes code discovery easy

### 1b. **Layer Boundaries** (enforced by ESLint `no-restricted-imports`)

```
app → features → components → stores → lib / types
```

- A layer only imports the layers below it
- Features never import each other — code two features share (e.g.
  `lib/categories.ts`) moves down to `lib/` or `components/`
- `lib/` knows nothing about stores; what it needs from them (the auth
  session for `apiClient`) is injected from `app/providers.tsx`
- Only a feature's `api.ts` imports `@/lib/api-client` (plus the wiring
  in `app/providers.tsx` and `stores/api-client-session.ts`); everything
  else calls the API through a hook, and takes `ApiError` /
  `getErrorMessage` from `@/lib/api-errors`
- The dummy API (`src/mocks/`) sits beside `lib/`: it may only import
  `lib/` and `types/`, and only `components/shared/providers/api-mocking.tsx`
  loads it
- A page that needs several features is composed in `app/`
- Tests are exempt, so they can wire real pieces together

### 2. **Server vs Client Components**

- **Default to Server Components** (faster, safer)
- Add `"use client"` only when you need interactivity
- Place `"use client"` as deep in tree as possible (leaf components)

### 3. **API Queries & Mutations**

- Use **TanStack Query** for server state (fetching, caching, syncing)
- Create `hooks/` in each feature folder for queries/mutations
- One file per resource or concern, named `use-*.ts` (e.g.
  `use-transactions.ts` for the query, `use-transaction-mutations.ts` for
  the writes); import it by its full path — no `hooks/index.ts` barrels
- Hook files carry no `"use client"`: the directive marks a component
  boundary, and only client components call hooks
- Feature APIs pass only the path after the version prefix
  (`apiClient.get("/transactions")`); `API_BASE_URL` already ends in
  `/api/v1`
- Build query keys with a per-feature factory (`query-keys.ts`), never
  inline arrays. The plan's keys live in `lib/plan-query.ts` instead:
  income, bills, savings and the wishlist all write to it
- Pass TanStack Query's `signal` through so requests cancel on unmount
- Example:
  ```tsx
  export function useTransactions() {
    return useQuery({
      queryKey: transactionKeys.lists(),
      queryFn: ({ signal }) => transactionsApi.list(signal),
    });
  }
  ```
- Show API errors with `getErrorMessage(error, fallback)` from `@/lib/api-errors`

### 4. **State Management**

- **TanStack Query**: Server state (data from API, caching, refetch)
- **Zustand**: Client state (UI state, auth, preferences)
- **useState**: Local component state only
- **URL (`searchParams`)**: view state worth sharing or restoring with
  Back — list filters, month, page (see `use-transaction-list-params.ts`).
  Write it with `window.history.pushState/replaceState`, which Next.js
  syncs with `useSearchParams` without a server round-trip

---

## 🚀 Development Tips

- Always start features in `features/` folder
- Use path aliases (@/lib, @/components, @/features)
- Keep page components thin — compose from feature components
- Use `cn()` for Tailwind class merging
- Derive types from backend models in `types/api/` (one file per domain)
- Keep components under ~200 lines. When one grows past that, split it
  by job: form state and its derived values → `hooks/use-*-form.ts`;
  a dialog and its form → `*-dialog.tsx` + `*-form.tsx`; a view's parts
  → a folder named after it (e.g. `plan/components/money-map/`). The original
  file stays the composer, at the same path, so imports don't change
- The frontend shows; the backend decides. Mocks serve static dummy
  data, not business rules (allowance math, verdicts, balancing). A
  form that shows what a change would do asks the backend
  (`POST /plan/preview` through `usePlanPreview`, given the feature's own
  `api.preview`) instead of working it out

### Tests, by layer

| Layer                 | What is tested                                                                                                          | Where                                                        |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| `lib/`, feature utils | Pure rules (dates, percent, pagination)                                                                                 | `*.test.ts` beside the file                                  |
| Mocks                 | The dummy API keeps the contract (`docs/api-contract.md`)                                                               | `mocks/handlers.test.ts`                                     |
| Components / views    | What the user sees and can do, against the real MSW handlers; `next/navigation` mocked                                  | `*.test.tsx` beside the component (page composers in `app/`) |
| E2E                   | Whole flows in `next dev` + dummy data: sign-in, Dompet, the agent's report → discuss → new report, Rencana's rebalance | `e2e/*.spec.ts` (`logIn` in `e2e/helpers.ts`)                |

Run before a push: `npx tsc --noEmit`, `npm run lint`, `npm test`,
`npm run build`, `npm run test:e2e` (no CI on this project).

### Mode data dummy (tanpa backend)

Set `NEXT_PUBLIC_API_MOCKING=enabled` di `.env.local`, lalu `npm run dev`.
MSW mencegat request di level network, jadi kode aplikasi tidak berubah.
Hanya aktif di development; badge "Mode data dummy" tampil di bawah layar.

- Login: email/password apa saja. Password `salah` → error login.
- Register dengan email `sudah@…` → error "Email sudah terdaftar".
- Scan: upload gambar apa saja (±2,5 detik). Nama file berisi `gagal` → error scan.
- Data tersimpan di sessionStorage; `pocketlyMock.reset()` di console lalu reload untuk data awal.

---

## 🌐 Internationalization (ID / EN)

The UI is fully bilingual — Indonesian (default) and English — switched
with the ID | EN toggle in the sidebar's account menu and on the auth pages.

- **Library:** `use-intl` (the core of next-intl), client-side. URLs are the
  same in every language; the choice lives in localStorage
  (`pocketly_locale`, via `stores/locale-store.ts`)
- **Catalogs:** `lib/i18n/messages/id.ts` is the reference; `en.ts` is
  typed to have exactly the same keys. `types/use-intl.d.ts` makes unknown
  keys and missing ICU arguments compile errors
- **Never hardcode UI text** — add the key to both catalogs, then:
  - components: `const t = useTranslations("namespace")`
  - code outside React (API errors): `getTranslator(locale)`
  - zod schemas: factories taking `useTranslations("validation")`
    (`createLoginSchema(t)`), so messages follow the language
- **ICU:** plurals `{count, plural, one {# item} other {# items}}`; numbers
  `{n, number}`; rich text `<strong>…</strong>` with `t.rich`
- **Formatting:** `formatCurrency(amount, locale)` etc. take the locale from
  `useLocale()` — always rupiah, number style per language. "Today" /
  "yesterday" and weekday names come from `Intl`, not the catalogs
- **Tab titles:** render `<DocumentTitle page="…" />`; pages don't set a
  metadata title (the server can't know the saved language)
- **Known trade-off:** the server renders Indonesian, so an English user
  briefly sees Indonesian on server-rendered pages (auth, 404) until the
  app loads. App pages render nothing before hydration, so no flash there
- **Tests:** render components with `renderWithIntl(ui, { locale })`

---

## 🎨 Design System

**Theme:** Light main app + fixed dark collapsible sidebar (not a light/dark toggle — sidebar is always dark by design).

**Reference mockups:** Coral financial dashboard (main palette) + Zarss/Dappr style dark sidebar (structure/layout).

### Color Tokens (defined in `src/app/globals.css`)

| Purpose                            | Tailwind class                | Value                  |
| ---------------------------------- | ----------------------------- | ---------------------- |
| App background                     | `bg-background`               | `#F2EFEA`              |
| Card surface                       | `bg-card`                     | `#FFFFFF`              |
| Brand/primary (CTA, active states) | `bg-primary` / `text-primary` | `#E8684A`              |
| Muted text                         | `text-muted-foreground`       | `#8C8985`              |
| Border                             | `border-border`               | `#E7E3DF`              |
| Sidebar background                 | `bg-sidebar`                  | `#1C1C1E` (fixed dark) |
| Sidebar text                       | `text-sidebar-foreground`     | `#9C9C9C`              |
| Sidebar active item                | `bg-sidebar-accent`           | `#2A2A2C`              |
| **Income (positive)**              | `text-income` / `bg-income`   | `#22A06B`              |
| **Expense/warning (negative)**     | `text-expense` / `bg-expense` | `#E5484D`              |

**Semantic finance rule:** Always use `income`/`expense` tokens (not `primary`) for money direction indicators — e.g. `+Rp50.000` in green, `-Rp50.000` in red. `primary` (coral) is reserved for brand/CTA/neutral UI, not for signaling good/bad.

### Charts

Plain SVG, no chart library (the money map, the income trend, rings and
bars). Rules: one series = one colour (`primary`); the status colours are
for status only. Text never takes the series colour. Runtime widths
(progress bars) use SVG `width` attributes, not inline styles.

### Border Radius

Base `--radius: 1.25rem` (20px) — generous rounding, no sharp 90° corners anywhere. Use `rounded-lg`/`rounded-xl` on cards, `rounded-2xl`/`rounded-3xl` on outer containers/hero sections.

### Sidebar

- Fixed dark theme regardless of app color mode
- Collapsible: icon+label ↔ icon-only
- Active nav item: coral left-indicator or `bg-sidebar-accent` background
- Build with shadcn/ui's `Sidebar` component pattern (uses these same `--sidebar-*` tokens automatically)
