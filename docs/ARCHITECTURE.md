# SchoolArts — Architecture Decision Record

Status: **proposed** (written 2026-08-01, before any code — per the rule in
`storm-tracker/docs/context/application-architecture-standards.md`: "Pick the framework last, not first.")

SchoolArts is an authenticated web tool that runs the UAC Artists in Schools program for the
FVMS PTA cultural arts reps (Maria + optionally co-chair Saima): it turns program knowledge,
contacts, and communications into a season schedule of tasks where every task carries
everything needed to complete it — recipients, drafted emails, documents, deadlines,
calendar events, and reminders.

## 1. The framework gate (triple-check)

### Check 1 — the 8-question standard from storm-tracker

| Question | Answer | Consequence |
|---|---|---|
| Public or SEO-dependent pages? | No — private tool, 1–2 users | SSR frameworks (Next.js/Remix) eliminated |
| Every page behind auth? | Yes | It's a SPA |
| Authorization model? | Postgres RLS (shared-workspace membership) | No ORM at runtime (Prisma bypasses RLS); PostgREST via Neon Data API |
| Server-side compute needed? | Auth, reminder cron, ICS feed, LLM parse — nothing per-page | A handful of serverless functions, not a server framework |
| Native mobile later? | Not planned; responsive SPA + PWA covers phones | If it ever happens, Better Auth `expo()` + PostgREST already support it (proven in storm-tracker) |
| Realtime/collab? | No — 2 users, low write volume | No websockets infra |
| SEO/SSG content? | No | — |
| Heavy client interactivity? | Moderate (dashboards, pipeline board, forms) | React SPA is the fit |

### Check 2 — the lived evidence (git history, verified 2026-08-01)

- **storm-tracker**: Next.js scaffold 2026-03-23 (`99b29a4`) → ST-060 Vite rewrite approved 04-14
  (`8d2023e`: "fixing the old Next.js architecture is wasteful") → cutover 04-15 (`e7dbd56`) →
  Next.js deleted 04-27 (`2362290`). Recorded reason: every page behind auth, no SEO, SSR
  unnecessary, Prisma bypasses RLS. The conversion's expensive part was auth routing on Vercel
  (~15 commits) — solved once, and the solution (`web/api/auth.ts` + Hono + `vercel.json`
  rewrites) is lift-ready.
- **RELATE**: Next.js from 2026-02-09; rebuilt fresh as `relate-vite` on 2026-04-29 on "the
  storm-tracker stack" (its `docs/data-access-decisions.md`). Primary trigger was sharing a data
  layer with a native Expo app — impossible with server actions/RSC; secondary was recurring
  RSC-boundary and build-time-DB failures (`2c3484e`, `9b9bcb1`, `eb6346f`).

Same conclusion twice, independently. SchoolArts starts where those two ended.

### Check 3 — deployment & maintenance reality

- Vercel (existing account/org, two prior projects) — static SPA + functions, zero servers.
- Neon Postgres (existing account, Data API pattern known) — free tier is ample.
- Cost ≈ $0/mo (Vercel Hobby + Neon free + Resend free tier for reminder emails).
- Maintenance profile suits a busy solo dev: no framework upgrades on a server runtime,
  migrations are plain SQL (dbmate), authorization lives in the schema.

**Verdict: Vite + React SPA. Next.js is rejected for this app** (it would be right for a
public, SEO-dependent, server-rendered site — which this is not).

## 2. Stack

| Layer | Choice | Notes |
|---|---|---|
| Build | Vite 8 + TypeScript | `create-vite react-ts` |
| UI | React 19, react-router 7, Tailwind v4 (`@tailwindcss/vite`) | |
| Data fetching | **TanStack Query** | Deliberate upgrade — both prior apps flagged manual `useState`/`useEffect` fetch state as their weak spot |
| Auth | Better Auth on Hono in `web/api/auth.ts` (Vercel function) | Lift from storm-tracker; email/password, **invite-only** (no public signup); RS256 JWT 15m with `role: "authenticated"` |
| Data access | Browser → Neon Data API (PostgREST), JWT bearer | Lift `getJwt`/`neonFetch` incl. JWKS retry from `storm-tracker/web/src/lib/api.ts` |
| Authorization | Postgres RLS — **shared workspace**: policies check membership (`app_members`), not per-row `user_id` | Key difference from both prior apps, which were per-user silos |
| Migrations | dbmate, plain SQL in `db/migrations/` | relate-vite pattern; RLS DO-block loop adapted to membership policies |
| Files | `@vercel/blob` (manual, contracts, tech riders, W-9s) | Already used in storm-tracker |
| Email out | Resend via a Vercel function; Vercel Cron (daily) for reminders | Reminders to Maria/Saima only — the app never emails third parties itself |
| Email drafts | Gmail compose deep-links (`to`,`su`,`body` prefilled) | Human reviews and sends; no Google OAuth needed |
| Calendar | ICS feed function (tokened URL) that Google Calendar subscribes to | Events carry a deep link back into the tool; no Calendar OAuth. Google refresh lag (hours) is fine because urgency is covered by reminder emails |
| Contract prefill | Client-side `pdf-lib` over UAC's template PDFs (4 types) | Templates uploaded when UAC releases them |
| Comms parsing (later) | `@ai-sdk/anthropic` in a function — paste email/text → proposed task/schedule updates for review | Lift pattern from `storm-tracker/web/api/parse-journal.ts` |

Carry-forward fixes from the prior repos: every `VITE_` var documented in `.env.example`; git
remote + CI (typecheck at minimum) at scaffold time; Hono handles `OPTIONS`; local dev auth
points at a non-production deployment; no debug catch-all routes left in.

## 3. Domain model (first cut)

- **people** — name, role (principal | pta_president | treasurer | cochair | teacher | uac_admin | artist_contact | other), email, phone, notes
- **artists** — name, directory URL, disciplines, linked contact
- **programs** — artist, title, type (performance | workshop_residency | writer_residency | adaptive), pricing notes, grade levels, tech/space needs
- **bookings** — program, status pipeline (idea → shortlisted → inquiry_sent → date_held → grant_applied → awarded → contract_out → signatures (artist/principal/PTA president) → submitted_to_uac → executed → scheduled → completed → paid), event date(s)/times/location, fee, grant type/amount
- **tasks** — title, due date, status, assignee, optional booking, and its *components*: resolved contacts, doc links, generated email draft, checklist
- **task_templates** — fire on booking status change or date offset (e.g. `event_date − 14d`: "signed contract + check to UAC — grant forfeited if late")
- **season_events** — trainings, Expo, Cultural Arts Week, PTA meetings
- **comms** — pasted emails/texts linked to bookings/tasks (+ parse results later)
- **documents** — blob refs (manual, contracts, riders)
- **settings** — budget, blackout dates, scheduling preferences, school year

Season arc encoded as seed templates: Aug training + Expo (mandatory for grant eligibility) →
stakeholder input + shortlist → grant application → artist date-holds → contracts (3 signatures,
payment to UAC ≥ 2 weeks pre-event) → pre-event logistics (tech rider, spaces, volunteers, AV)
→ event day → thank-yous, treasurer reconciliation, UAC wrap-up.

## 4. Build phases

1. **Core (ship first, before the Aug 8 Expo if possible)** — scaffold + deploy + auth (2 seeded
   accounts) + people/artists/programs/bookings/tasks CRUD + Today dashboard + seeded 2026-27
   season checklist and artist shortlist. Usable at the Expo for capturing artists/quotes.
2. **Engine** — task templates w/ computed deadlines, Gmail-compose drafts, daily reminder
   email (cron), ICS calendar feed.
3. **Contracts** — PDF prefill (4 UAC types), cover-email drafts, signature-chase checklist,
   treasurer payment task with 2-week deadline math.
4. **Comms inbox** — paste email/text → LLM-proposed updates (reviewed, never auto-applied);
   artist-directory page importer.
5. **Share** — Saima's account live, assignee views, mobile/PWA polish.
