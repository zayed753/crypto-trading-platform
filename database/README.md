# Database setup

## Quick start (Supabase or PostgreSQL)

1. Create a project on [Supabase](https://supabase.com) (free tier is enough for demos).
2. Open **SQL Editor** and run, in order:
   - `schema.sql` — creates all tables and indexes
   - `seed.sql` — demo users, wallets, trades, chat, and CRM sample data
3. Copy **Project URL** and **service role key** into `backend/.env` (see root README).

## Demo accounts

| Role | Email | Password |
|------|-------|----------|
| Super Admin | `admin@cryptoplatform.com` | `Admin123!` |
| Demo Client | `demo@cryptotrade.demo` | `Demo123!` |
| CRM Employee | `employee@cryptotrade.demo` | `Demo123!` |
| Agent | `agent@cryptotrade.demo` | `Demo123!` |

Change these passwords before any public deployment.

## Migrations folder

The files under `migrations/` are historical incremental scripts. For new environments, use **`schema.sql` + `seed.sql` only**. Re-running old migrations on a fresh database is not required.

## Notes

- The NestJS API uses the **Supabase service role key**, which bypasses Row Level Security.
- Trades lock **USDT** margin; the demo client seed includes USDT balance for live trading demos.
