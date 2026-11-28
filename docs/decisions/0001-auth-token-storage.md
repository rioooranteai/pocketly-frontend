# 0001 — Where the auth token lives, and how strict the CSP is

- **Status:** Proposed — to decide with the backend team
- **Date:** 2026-11-28
- **Decides:** how the browser holds the session, and whether scripts may run inline

## Context

How it works today:

- `POST /login` and `POST /register` return `{ name, email, token }` in the body.
- The token is kept in `localStorage` (Zustand `persist`, key `pocketly_auth` — `src/stores/auth.ts`) and sent as `Authorization: Bearer <token>` by `src/lib/api-client.ts`.
- A second cookie, `pocketly_session=1` (no token in it, readable by JavaScript), only tells the Next.js proxy (`src/proxy.ts`) whether to send a visitor to `/login` or `/dashboard`. `AuthGuard` is the real check on the client; a 401 on an authenticated request ends the session (`endSession`).
- The backend is a different origin (`NEXT_PUBLIC_API_BASE_URL`, e.g. `:8080`), called directly from the browser.
- The CSP (`next.config.ts`) is static so pages stay prerendered: `script-src 'self' 'unsafe-inline'`, because Next.js's inline bootstrap needs it without nonces.

**The risk.** Anything in `localStorage` is readable by any script on the page. If an XSS ever lands, the token can be read and used elsewhere until it expires. `'unsafe-inline'` means the CSP does not stop an injected inline script, which is the usual way an XSS runs.

What already lowers it: React escapes rendered text, the code has no `dangerouslySetInnerHTML`, `innerHTML` or `eval`, `object-src 'none'` and `frame-ancestors 'none'` are set, and receipts and photos stay `blob:`/`data:` images.

## Options

### A. The backend sets the token as an httpOnly cookie

The token never reaches JavaScript.

- **Backend:** `Set-Cookie: <name>=<token>; HttpOnly; Secure; SameSite=Lax; Path=/` on login/register; clear it on logout; read it instead of the `Authorization` header. CORS must allow credentials (`Access-Control-Allow-Credentials: true` and the app's exact origin, no `*`). Cookie auth needs CSRF protection: `SameSite=Lax` blocks most of it; for the writes, also check a custom header or a CSRF token.
- **Frontend:** `apiClient` sends `credentials: "include"` and stops setting `Authorization`; `stores/auth.ts` keeps only the profile (`name`, `email`), not the token; logout calls a new `POST /logout`. Only the adapter layer changes — features and components don't.
- **Domains:** this only works cleanly when the app and the API share a site (e.g. `app.pocketly.id` and `api.pocketly.id`). Across unrelated domains the cookie would need `SameSite=None`, which browsers increasingly block for third parties. Local dev (`localhost:3000` ↔ `localhost:8080`) is same-site, so it works there.
- **The proxy** still can't read the API's cookie (it belongs to the API's host), so `pocketly_session` stays as the redirect hint.

### B. Keep the token in the browser, make the CSP strict with a nonce

- **Frontend only:** the proxy creates a nonce per request and sends `script-src 'self' 'nonce-…' 'strict-dynamic'`; `'unsafe-inline'` goes.
- **Cost:** a nonce must be new on every response, so pages can no longer be prerendered — every page is rendered per request. The token stays readable by JavaScript; B makes an XSS much harder to run, but doesn't protect the token if one runs anyway.

### C. Keep things as they are

Reasonable for a portfolio project with no real users or money: the mitigations above stand, and nothing on the backend changes. Shorten the token's lifetime on the backend to bound the damage.

(A backend-for-frontend — Next.js route handlers holding the token in the app's own cookie — would also hide it, but it puts server logic in this repository, which is frontend only.)

## Recommendation

- **While Pocketly is a portfolio project: C**, with a short token lifetime on the backend.
- **Before real users: A.** It removes the token from JavaScript altogether, the backend change is small, and the frontend change stays inside the adapter layer (`api-client`, `stores/auth`). Add B afterwards only if per-request rendering is acceptable.

## To agree with the backend

1. Will the app and the API share a site (same parent domain) in production?
2. Can login/register set an httpOnly cookie, and can CORS allow credentials for the app's origin?
3. Which CSRF check: a custom header (e.g. `X-Requested-With`) or a token?
4. How long does a token live today?
