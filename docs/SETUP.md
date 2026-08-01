# SchoolArts — Setup State & Runbook

Updated 2026-08-01. Phase 1 is built, deployed, and seeded. Three manual steps
remain (each was permission-gated for the agent), then the app is fully live.

## Already done

| Piece | State |
|---|---|
| Database | Neon project `relate-db` (`frosty-tree-84160653`) → database **`schoolarts`** (own schema, isolated from relate's). Migrated via dbmate + seeded. |
| Migrations | `db/migrations/20260801000000_initial_schema.sql` applied. `npm run db:migrate` / `db:seed` from repo root (`DATABASE_URL` in `.env`). |
| Access control | `allowed_emails` seeded with maria.yarley@gmail.com and saimalakhan@hotmail.com. Anyone can sign up; only allowlisted emails auto-join `app_members`, and RLS hides all data from non-members. |
| Vercel | Project **schoolarts** (team `team_Yptq2Wj6cp8oozwpyBCcQ2qh`), root `web/`, deployed to production. Stable alias: **https://schoolarts-maria.vercel.app** |
| Vercel env (production) | `SCHOOLARTS_DATABASE_URL` (pooled), `SCHOOLARTS_BETTER_AUTH_SECRET` (generated, never stored locally), `SCHOOLARTS_BETTER_AUTH_URL=https://schoolarts-maria.vercel.app`, `VITE_SCHOOLARTS_NEON_DATA_API_URL=https://ep-dry-darkness-ais5qtzf.apirest.c-4.us-east-1.aws.neon.tech/schoolarts/rest/v1` |

## Remaining manual steps

### 1. Push the repo to GitHub (backs up everything)

```bash
git push -u origin main
```

### 2. Turn off Vercel Deployment Protection (currently blocks ALL visitors)

Vercel enables SSO protection on new projects by default — right now the site
302s to a Vercel login. In the [Vercel dashboard](https://vercel.com): project
**schoolarts** → Settings → **Deployment Protection** → Vercel Authentication →
**Disabled** → Save. (The app has its own sign-in + database-level security.)

### 3. Register the app's JWKS with the Neon Data API

The Data API must trust tokens signed by this app. In the
[Neon console](https://console.neon.tech): project **relate-db** → branch
**main** → **Data API** tab → Authentication providers → add:

```
https://schoolarts-maria.vercel.app/api/auth/jwks
```

(Keep the existing relate provider; this is an additional entry. Do step 2
first — Neon has to be able to fetch that URL.)

## Verify (after steps 2–3)

```bash
curl -s https://schoolarts-maria.vercel.app/api/auth/jwks | head -c 100
```

Should print `{"keys":[{...` (first call also proves the function ↔ database
path works). Then open https://schoolarts-maria.vercel.app, **Create account**
with maria.yarley@gmail.com, and the seeded Today page should load — Aug 5
training + Aug 8 Expo up top.

## Local development

```bash
cd web
SCHOOLARTS_AUTH_PROXY_TARGET=https://schoolarts-maria.vercel.app npm run dev
```

`web/.env.local` already holds the Data API URL. (Note: like the prior
projects, local dev authenticates against the deployed auth function — set up a
staging deployment before doing anything risky locally.)

## Facts worth remembering

- better-auth is pinned to **1.6.3** — 1.6.25 has a client-plugin type
  regression (`jwtClient()` vs `createAuthClient` from `better-auth/react`).
- Adding a member later: `INSERT INTO allowed_emails (email, note) VALUES (...)`
  over the `DATABASE_URL` connection — membership backfills automatically via
  trigger, even if they signed up first.
- The Neon Data API base serves every database on the endpoint by path:
  `/{database}/rest/v1` — relate_v2 and schoolarts share the endpoint but not
  schemas, roles grants, or RLS state.
