# Insight Query
Explore structured datasets with whitelisted, read-only analytic queries.

## Run locally
Requires Node.js 22.13+ (24 recommended). The standalone HTTP service uses Node's SQLite and does not require npm dependencies.
1. Copy `.env.example` to `.env`.
2. Run `npm start`, then open http://127.0.0.1:3000.
3. Run `npm test` to exercise the domain and HTTP routes.
4. Optional React interface: run `npm install`, then `npm run ui` in another terminal. Vite proxies API requests to port 3000. `npm run build:ui` generates the separate frontend build.


Set `APP_API_KEY` for bearer authentication before sharing the service. It binds to localhost by default. Configure an OpenAI-compatible provider using the server-side AI variables only where applicable. No provider keys are embedded. Keep the SQLite file on a persistent volume; do not commit it.

## API
- `POST /api/import` — Import records. Example: `{"rows": [{"category": "Software", "amount": 120, "day": "2026-12-01"}, {"category": "Travel", "amount": 80, "day": "2026-12-02"}, {"category": "Software", "amount": 50, "day": "2026-12-03"}]}`
- `POST /api/query` — Ask data. Example: `{"question": "Total amount by category"}`
- `GET /api/records` — Data preview. Example: `{}`
- `GET /api/reports` — Report history. Example: `{}`

## Architecture
The domain module owns schema setup, input validation and workflows; the HTTP adapter handles JSON transport, authentication and safe errors. SQLite persists application state. The browser console exposes every documented workflow. Tests use isolated in-memory databases. Container configuration is included.

## Scope and deployment notes
Supports a deliberately bounded dataset schema and aggregation grammar, not arbitrary SQL or external databases. Model output is validated against an allowlist.
The standalone service is intended for local development and demonstration; public deployment requires TLS, individual authentication and authorization, monitoring, backups, rate limiting and environment-specific security review. Optional React/NestJS builds require package installation.

