# Kisan Care

Kisan Care is a farmer support application with a TanStack Start frontend and
an Express API. The API uses Neon PostgreSQL for production data, Open-Meteo
for weather, and Gemini for AI chat and crop diagnosis.

## Project layout

- `KC/kc/Frontend/kisan care main/` — web application
- `backend/` — REST API, database setup, and API checks
- [`DEPLOYMENT.md`](DEPLOYMENT.md) — separate frontend and API deployment
  instructions, required environment variables, and launch notes

## Run locally

Use Node.js 20 or newer. Install dependencies in each app directory:

```sh
cd backend
npm ci
```

Create `backend/.env` from `backend/.env.example`, then set a Neon connection
string, a long random JWT secret, and any provider keys you want to use. Keep
`.env` files and real credentials out of Git.

Initialize the database and start the API:

```sh
npm run setup-db
npm start
```

In a second terminal:

```sh
cd "KC/kc/Frontend/kisan care main"
npm ci
npm run dev
```

For a separately hosted frontend, set `VITE_API_BASE` to the API origin at
build time. Set the API's `CORS_ORIGIN` to the exact deployed frontend origin.

## Deployment

Deploy the frontend and API as separate services unless the hosting platform
routes both through one origin. Configure production secrets in the hosting
provider, not in source files. See [`DEPLOYMENT.md`](DEPLOYMENT.md) for the
required Neon, JWT, CORS, proxy, build, and feature configuration.

## Current feature notes

- The Kisan Store and loan information are previews; ordering, loan applications,
  catalog and bank integrations are not implemented.
- Soil records are saved to the API. Their score is a broad rule-based indicator,
  not an official Soil Health Card or fertilizer prescription. Kisan Care does
  not list, certify or book lab assistants.
- Mandi prices are reference data until a live data.gov.in feed is configured
  and successfully synchronized.
- Community posts and comments are public. Users are shown a disclosure before
  posting; account deletion removes the user's posts and replies.
- API rate limits use per-process memory. Use a shared store before running
  multiple API replicas. Logout and password-change revocation use the
  account's database token version.
