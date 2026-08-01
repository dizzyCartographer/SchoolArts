# SchoolArts — Claude Context

Authenticated web tool that runs the UAC Artists in Schools program for the FVMS PTA
cultural arts reps (Maria + co-chair). Season tasks, bookings, contacts, deadlines —
everything needed to complete a task lives on the task.

## Source of truth

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — framework decision record, stack, domain model, phases
- [db/migrations/](db/migrations/) — schema is source of truth (dbmate format)

**The database is the API.** Reads/writes go browser → Neon Data API (PostgREST) with a
Better Auth JWT; Postgres RLS authorizes. Vercel serverless functions exist only for
server-secret work (Better Auth now; reminders/ICS/AI parse in later phases).

## Conventions

- **Shared workspace, not per-user silos**: domain tables have no `user_id`. RLS policies
  gate every table on `is_member()` (membership in `app_members`, auto-granted on signup
  when the email is in `allowed_emails`).
- snake_case tables/columns; `uuid` ids via `gen_random_uuid()`.
- Write-time computation in Postgres (triggers/generated columns), e.g. `tasks.completed_at`,
  `bookings.contract_due_date` (event_date − 14 days, the UAC deadline).
- Server secrets are `SCHOOLARTS_*`; browser vars are `VITE_SCHOOLARTS_*`.
- Data fetching through TanStack Query hooks in `web/src/lib/hooks.ts` — no ad-hoc
  `useEffect` fetching in pages.
- Dates/times are America/New_York; `season_events` store timestamptz.

## Workflow

- `npm run db:migrate` / `db:seed` from repo root (dbmate + node, DATABASE_URL in `.env`).
- `cd web && npm run dev` — local dev proxies `/api/auth` to the deployed function
  (`SCHOOLARTS_AUTH_PROXY_TARGET`); data reads hit Neon Data API directly.
- `cd web && npm run build` must pass (tsc + vite) before any commit claiming "done".
- Deploys: Vercel project `schoolarts`, root `web/`. Git remote is the backup — push.

## Out of scope (architecturally)

- Next.js / server actions / SSR (see ARCHITECTURE.md — decided, don't revisit)
- Prisma at runtime (bypasses RLS)
- Custom GET endpoints (every read goes through Neon Data API)
- The app never emails third parties on its own — it drafts (Gmail compose links) and,
  in Phase 2, sends reminders to the reps only.
