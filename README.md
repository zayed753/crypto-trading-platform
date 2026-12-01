# Crypto Trading Platform

Portfolio-ready demo: NestJS API, Next.js client dashboard, optional Vite marketing site (`ziton/`), Supabase Postgres, live CoinGecko prices, Socket.IO chat, and staff CRM.

## Tech stack

| Layer | Stack |
|-------|--------|
| Backend | NestJS 10, JWT, Supabase JS client, Socket.IO |
| Frontend | Next.js 14, Tailwind, Zustand, TanStack Query |
| Database | PostgreSQL (Supabase) — `database/schema.sql` + `seed.sql` |
| Cache / Redis | **Optional — not required** (in-memory rate limit + price cache) |

## Quick start (local)

### Prerequisites

- Node.js 18+
- Supabase project (or Postgres) with schema + seed applied

### Install

```bash
npm install
```

### Environment

Copy examples and fill values locally (never commit secrets):

- `backend/.env` from `backend/.env.example`
- `frontend/.env.local` from `frontend/.env.example`

### Database

See [database/README.md](./database/README.md). Run `schema.sql` then `seed.sql`.

**Demo logins**

| Role | Email | Password |
|------|-------|----------|
| Super Admin | `admin@cryptoplatform.com` | `Admin123!` |
| Client | `demo@cryptotrade.demo` | `Demo123!` |
| Employee (CRM) | `employee@cryptotrade.demo` | `Demo123!` |
| Agent | `agent@cryptotrade.demo` | `Demo123!` |

### Run

```bash
npm run dev
```

- Frontend: http://localhost:3000  
- API: http://localhost:3001/api  
- Swagger: http://localhost:3001/api/docs  

### Build

```bash
npm run build
cd ziton && npm install && npm run build
```

## Deploy

Free-tier path (Vercel + Render + Supabase): **[docs/DEPLOY.md](./docs/DEPLOY.md)**

## Project layout

```
backend/          NestJS API (+ Dockerfile)
frontend/         Next.js app (Vercel)
database/         Consolidated schema + seed
ziton/            Vite marketing landing
docs/DEPLOY.md    Deployment steps
```

## Features

- Auth (JWT, optional 2FA), role-based access (5 roles)
- Wallet deposits/withdrawals with admin approval
- Spot & futures trading with USDT margin
- Investment plans
- Live prices (CoinGecko + fallback)
- Client chat + staff inbox
- Employee CRM (clients, funds, trades on behalf)
- Affiliate referrals & commissions

## Environment variables (names only)

**Backend:** `PORT`, `NODE_ENV`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `JWT_EXPIRES_IN`, `JWT_REFRESH_EXPIRES_IN`, `FRONTEND_URL`, `COINGECKO_API_URL`, `TWO_FACTOR_APP_NAME`, optional unused `REDIS_*`

**Frontend:** `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_WS_URL`
