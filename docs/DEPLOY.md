# Deployment guide (free-tier friendly)

Recommended split: **Next.js on Vercel** + **NestJS API in one container** on **Render** (free web service) + **Supabase** Postgres.

## Architecture

```mermaid
flowchart LR
  User --> Vercel[Vercel Next.js]
  Vercel -->|HTTPS REST| Render[Render Web Service NestJS]
  Vercel -->|WebSocket| Render
  Render --> Supabase[(Supabase Postgres)]
  Render --> CoinGecko[CoinGecko API]
```

Redis is **not required**. Rate limiting and price caching use in-memory fallbacks inside the API process (fine for demo/low traffic).

## 1. Supabase

1. Create a project.
2. Run `database/schema.sql` then `database/seed.sql`.
3. Note `SUPABASE_URL` and **service role** key (Settings → API).

## 2. Backend on Render

1. New **Web Service** → connect repo.
2. **Root directory:** `backend`
3. **Build command:** `npm install && npm run build`
4. **Start command:** `npm run start:prod`
5. **Health check path:** `/api/health`
6. Set environment variables (names only — values from your secrets store):

| Variable | Purpose |
|----------|---------|
| `PORT` | Render sets this automatically; default `3001` locally |
| `NODE_ENV` | `production` |
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key |
| `JWT_SECRET` | Random string |
| `JWT_REFRESH_SECRET` | Random string |
| `JWT_EXPIRES_IN` | e.g. `15m` |
| `JWT_REFRESH_EXPIRES_IN` | e.g. `7d` |
| `FRONTEND_URL` | Your Vercel URL (e.g. `https://your-app.vercel.app`) |
| `COINGECKO_API_URL` | `https://api.coingecko.com/api/v3` |
| `TWO_FACTOR_APP_NAME` | Display name in authenticator apps |

Optional Redis vars (`REDIS_HOST`, etc.) are unused; leave empty.

7. Deploy and copy the service URL (e.g. `https://your-api.onrender.com`).

### Docker (alternative)

From repo root:

```bash
docker build -t crypto-platform-api ./backend
docker run -p 3001:3001 --env-file backend/.env crypto-platform-api
```

## 3. Frontend on Vercel

1. Import repo; set **Root Directory** to `frontend`.
2. Framework preset: Next.js.
3. Environment variables:

| Variable | Example |
|----------|---------|
| `NEXT_PUBLIC_API_URL` | `https://your-api.onrender.com/api` |
| `NEXT_PUBLIC_WS_URL` | `https://your-api.onrender.com` |

4. Deploy.

## 4. Optional: Vite landing (`ziton/`)

Deploy separately on Vercel/Netlify with root `ziton`, build `npm run build`, output `dist`. Point marketing CTAs to the Next.js app URL.

## 5. Smoke test

- `GET /api/health` → `{ "status": "ok" }`
- Login with demo users from `database/README.md`
- Open Trade page → prices load (CoinGecko or fallback)
- Admin → Pending → approve/reject demo withdrawal

## Known limits on free tiers

- Render free instances sleep when idle (cold start ~30s).
- CoinGecko free API rate limits; backend caches ~2 minutes and falls back to static prices if blocked.
- Socket.IO on Render works for demos; high-scale production would need a dedicated realtime layer (optional Redis adapter — not included in this demo path).
