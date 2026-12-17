# kejafy-web

The Kejafy web app: public property marketplace plus customer, seller (agent/owner/developer) and admin dashboards.
It talks to [`../kejafy-api`](../kejafy-api) (Spring Boot) and shares its accounts with [`../kejafy-android`](../kejafy-android).

**Stack:** Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind CSS 4 · shadcn/ui · Lucide · Zustand · TanStack Query · React Hook Form + Zod · Leaflet/OpenStreetMap

## Run it

```bash
cp .env.example .env.local   # set NEXT_PUBLIC_GOOGLE_CLIENT_ID
npm install
npm run dev                  # http://localhost:3000
```

Other scripts: `npm run build` (production build), `npm start` (serve the build), `npm run lint`.

| Variable | Purpose |
| --- | --- |
| `KEJAFY_API_URL` | Server that `/api/v1/*` is forwarded to. Default: `https://kejafy.unclecanvas.com` |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Web Google OAuth client ID (required for sign-in, see [Auth](#auth)) |
| `NEXT_PUBLIC_SUPPORT_EMAIL` | Shown on the contact page and footer. Default: `support@kejafy.com` |

The web app talks to the same server as the Android app: `https://kejafy.unclecanvas.com`
(`KejafyNetworkClient.BASE_URL`). `next.config.ts` rewrites `/api/v1/*` to `KEJAFY_API_URL`
(default: that server), so the browser only ever calls its own origin. No CORS setup is needed, and the
API's session cookie is set on the web app's domain. To use a local API, set `KEJAFY_API_URL=http://localhost:8080`.

## Auth

Sign-in is **Google only** and works the same way as on mobile:

1. Google Identity Services shows the button (`components/forms/google-button.tsx`) and returns an ID token.
2. The token is posted to `POST /api/v1/auth/google`. The API checks it and starts a session (`JSESSIONID`).
3. Every request is sent with `credentials: "include"` (`services/api.ts`).

`NEXT_PUBLIC_GOOGLE_CLIENT_ID` must be the **web client ID the API checks tokens against** (the same value as
Android's `kejafy.googleServerClientId`). In Google Cloud Console, add `http://localhost:3000` and the production
origin to that client's *Authorized JavaScript origins*.

A user's role is fixed in the session at sign-in, so newly approved sellers have to sign out and back in.

Video uploads go straight to the storage bucket via presigned URLs (`services/uploads.ts`), so the bucket's
CORS rules must allow `PUT` from the web origin.

## Structure

```
app/
  (marketing)/   /  /properties  /properties/[id]  /properties/map  /sellers/[id]  /about  /how-it-works  /contact
  (auth)/        /login  /register  /forgot-password  /auth/callback  /auth/error
  (immersive)/   /reels            full-screen vertical video feed (no site header/footer)
  (customer)/    /dashboard/{saved-properties,enquiries,enquiries/[id],wallet,transactions,profile,become-agent}
  (agent)/       /agent/dashboard/{properties,properties/new,properties/[id],enquiries,enquiries/[id],billing,profile}
  (admin)/       /admin/dashboard
components/  ui/ (shadcn) · property/ · reels/ · navigation/ · dashboard/ · forms/
services/    api.ts (fetch wrapper) · auth · properties · enquiries · wallet · admin · uploads
hooks/ stores/ types/ lib/
```

The agent and admin dashboards live under `/agent/dashboard` and `/admin/dashboard`. Route groups don't add a URL
segment, so three `(group)/dashboard` folders would all resolve to `/dashboard` and clash.

## How the API maps to the UI

| UI | API |
| --- | --- |
| Explore / search / map | `GET /api/v1/feed`, `/feed/search`, `/feed/featured`, `/feed/{id}`. Guests get **locked** cards (no title, price or location). |
| Reels | The same feed, featured listings first, as a full-screen vertical video feed (`/reels?start={id}` opens on one listing). The homepage hero previews it. |
| Seller pages | `GET /feed/sellers/{id}`, `/feed/sellers/{id}/listings` |
| Questions & reports | `/listings/{id}/comments`, `POST /reports/listings/{id}`, `/reports/agents/{id}` |
| Saved properties | Like/unlike on the API, plus a local snapshot (Zustand). The API has no "my likes" list, so this matches Android. |
| Enquiries | Chat: `POST /listings/{id}/chat`, `/conversations`, `/conversations/{id}/messages` |
| Seller verification | `POST /agent-applications` with KYC uploads |
| Listing management | `/agent/listings/**`. Edits are allowed only in DRAFT/REJECTED; submitting needs at least one video. Seller standing: `/standing/me`. |
| Plan & featuring | `/subscriptions/me`, `/featured/packages`, M-Pesa STK push + status polling |
| Admin | Pending listings (approve/reject/verify), seller applications, reports, flagged listings |

## Not backed by the API yet

- **Wallet / transactions**: no endpoints exist. The pages show the planned layout and say clearly that the feature isn't
  live. `services/wallet.ts` is where to add the calls.
- **Contact form**: no support endpoint, so it opens the visitor's email app addressed to support.
- **Card payments (Stripe)**: the API supports them, but the web app offers M-Pesa only for now.
