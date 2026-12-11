# Kisan Care deployment

The repository contains two deployables: the TanStack Start frontend and the
Express API in `backend/`. Deploy them separately, then point the frontend at
the public API URL.

## Frontend

From `KC/kc/Frontend/kisan care main`:

```sh
npm ci
npm run build
```

The frontend is configured for Vercel with Nitro. In Vercel, set the Root
Directory to `KC/kc/Frontend/kisan care main` and use the TanStack Start
framework preset. The `vercel.json` in that directory pins the framework
when Vercel cannot detect it automatically. The production env file sets
`VITE_API_BASE` to `https://kisancareletest.onrender.com`. Vite embeds this
value at build time; rebuild and redeploy the frontend after changing it.
Override `VITE_API_BASE` in the hosting build environment if the API origin
changes. Leave it unset only when the frontend and API share the same origin
and `/api` is routed to the API.

## API

Deploy `backend/` as a Node.js service with Node 20 or newer:

```sh
npm ci
npm start
```

Configure these service variables before starting:

| Variable | Required | Notes |
| --- | --- | --- |
| `NODE_ENV` | Yes | Set to `production`. |
| `PORT` | Hosting dependent | The service reads the provider's port. |
| `DB_MODE` | Yes | Set to `postgres` for production. |
| `DATABASE_URL` | Yes | Neon/Postgres connection string with TLS. |
| `JWT_SECRET` | Yes | Use a random secret of at least 32 characters; keep it stable across restarts. |
| `CORS_ORIGIN` | Yes | Comma-separated exact frontend origins, including scheme. Wildcards are rejected in production. |
| `TRUST_PROXY_HOPS` | Optional | Set only when another feature needs Express proxy-aware scheme/IP values and the exact trusted hop count is known. Render rate-limit keys use Cloudflare's `CF-Connecting-IP` header; do not replace it with an untrusted `X-Forwarded-For` value. |
| `GEMINI_API_KEY` | Feature dependent | Needed for AI chat and crop diagnosis. |
| `DATA_GOV_API_KEY` | Optional | Enables mandi price synchronization. |

`/api/health` reports database connectivity. The API creates/repairs its
tables idempotently when requests arrive; run `npm run setup-db` as a release
step if you want schema setup to be checked before traffic is switched.

## Features and launch checks

The Kisan Store route is an explicit preview page and has no order/catalog API
yet. Mandi reference prices are seeded sample values unless a data.gov.in key
is configured and a successful sync completes. AI endpoints require Gemini
credentials. Configure a durable Postgres database; SQLite is for local/demo
use only.

The rate-limit counters are in memory. They reset on process restart and are
not shared across API replicas, so keep one API instance or configure a shared
rate-limit store before horizontal scaling. Logout and password changes
increment a version in the account row so old JWTs are rejected after restarts.

## Privacy, community and launch readiness

Community posts and replies are public. The app asks users to acknowledge this
before posting, hides village-level post locations, and offers an email link to
report a post. The operator still needs a process to read and act on complaints.
Get Indian legal advice on whether the community is an intermediary and what
operator identity, grievance contact, notices and response process must be
published. Only a support email is currently supplied; no legal operator name
or business address has been supplied, so this repository does not claim full
legal compliance.

The Farm Loans and Kisan Store features do not accept applications, take orders
or connect users with banks or sellers. Complete a legal and operational review
before enabling any commerce or financial application flow.
