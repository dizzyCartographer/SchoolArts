# SchoolArts

One place to run the [UAC Artists in Schools](https://unitedarts.org/artists-in-schools-2/)
program at Fuquay-Varina Middle School: season tasks with everything needed to finish them,
artist/booking pipeline, team contacts, deadlines, and (soon) reminders, calendar feed,
drafted emails, and prefilled contracts.

- **Stack:** Vite + React SPA · Better Auth (one Vercel function) · Neon Postgres via
  Data API (PostgREST) with row-level security · dbmate migrations. Rationale and the
  framework decision record: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
- **App code:** [`web/`](web/) · **Schema:** [`db/migrations/`](db/migrations/) ·
  **Seeds:** [`db/seed.sql`](db/seed.sql)

## Development

```bash
# root: database
npm install
npm run db:migrate && npm run db:seed   # needs DATABASE_URL in .env

# app
cd web && npm install
SCHOOLARTS_AUTH_PROXY_TARGET=https://schoolarts-maria.vercel.app npm run dev
```

Access is invite-only: signing up works for anyone, but data is visible only to emails
present in the `allowed_emails` table (row-level security enforces this in Postgres).
