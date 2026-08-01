-- migrate:up

-- ============================================================================
-- SchoolArts: Initial Schema
-- ============================================================================
-- See docs/ARCHITECTURE.md for rationale. Patterns adapted from relate-vite's
-- initial schema (Better Auth tables, RLS + grants) with one key difference:
-- this is a SHARED WORKSPACE. Domain tables carry no user_id; every policy
-- gates on is_member() — membership in app_members, granted automatically at
-- signup when the email is listed in allowed_emails.
--
-- External setup required (NOT in this migration):
--   1. Neon Data API → Authentication: add JWKS provider URL
--      = ${SCHOOLARTS_BETTER_AUTH_URL}/api/auth/jwks
--   2. Neon Data API → Exposed schemas: include "public"
-- ============================================================================

-- pg_session_jwt provides auth.user_id() — extracts user id from JWT sub claim
CREATE EXTENSION IF NOT EXISTS pg_session_jwt;

-- ----------------------------------------------------------------------------
-- Enums
-- ----------------------------------------------------------------------------

CREATE TYPE person_role AS ENUM (
  'PRINCIPAL', 'PTA_PRESIDENT', 'TREASURER', 'COCHAIR',
  'TEACHER', 'UAC_ADMIN', 'ARTIST_CONTACT', 'OTHER'
);

CREATE TYPE program_type AS ENUM (
  'PERFORMANCE', 'WORKSHOP_RESIDENCY', 'WRITER_RESIDENCY', 'ADAPTIVE_WORKSHOP'
);

CREATE TYPE booking_status AS ENUM (
  'IDEA', 'SHORTLISTED', 'INQUIRY_SENT', 'DATE_HELD', 'GRANT_APPLIED',
  'AWARDED', 'CONTRACT_OUT', 'SUBMITTED_TO_UAC', 'EXECUTED', 'SCHEDULED',
  'COMPLETED', 'PAID', 'CANCELLED'
);

CREATE TYPE task_status AS ENUM ('TODO', 'IN_PROGRESS', 'DONE');

CREATE TYPE season_event_kind AS ENUM (
  'TRAINING', 'EXPO', 'PERFORMANCE', 'MEETING', 'DEADLINE', 'OTHER'
);

-- ----------------------------------------------------------------------------
-- Better Auth tables (snake_case; field maps live in web/api/auth.ts)
-- ----------------------------------------------------------------------------

CREATE TABLE users (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email           TEXT UNIQUE NOT NULL,
  name            TEXT,
  email_verified  BOOLEAN NOT NULL DEFAULT FALSE,
  image           TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE sessions (
  id          TEXT PRIMARY KEY DEFAULT (gen_random_uuid()::text),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token       TEXT UNIQUE NOT NULL,
  expires_at  TIMESTAMPTZ NOT NULL,
  ip_address  TEXT,
  user_agent  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_sessions_user_id ON sessions(user_id);

CREATE TABLE accounts (
  id                       TEXT PRIMARY KEY DEFAULT (gen_random_uuid()::text),
  user_id                  UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  account_id               TEXT NOT NULL,
  provider_id              TEXT NOT NULL,
  access_token             TEXT,
  refresh_token            TEXT,
  id_token                 TEXT,
  access_token_expires_at  TIMESTAMPTZ,
  refresh_token_expires_at TIMESTAMPTZ,
  scope                    TEXT,
  password                 TEXT,
  created_at               TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at               TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_accounts_user_id ON accounts(user_id);

CREATE TABLE verifications (
  id          TEXT PRIMARY KEY DEFAULT (gen_random_uuid()::text),
  identifier  TEXT NOT NULL,
  value       TEXT NOT NULL,
  expires_at  TIMESTAMPTZ NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_verifications_identifier ON verifications(identifier);

CREATE TABLE jwks (
  id           TEXT PRIMARY KEY DEFAULT (gen_random_uuid()::text),
  public_key   TEXT NOT NULL,
  private_key  TEXT NOT NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at   TIMESTAMPTZ
);

-- ----------------------------------------------------------------------------
-- Membership (invite-only shared workspace)
-- ----------------------------------------------------------------------------

CREATE TABLE allowed_emails (
  email       TEXT PRIMARY KEY,
  note        TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE app_members (
  user_id     UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  email       TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Auto-grant membership at signup when the email is allowlisted…
CREATE OR REPLACE FUNCTION grant_membership_if_allowed()
RETURNS TRIGGER AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM allowed_emails a WHERE lower(a.email) = lower(NEW.email)) THEN
    INSERT INTO app_members (user_id, email) VALUES (NEW.id, NEW.email)
    ON CONFLICT (user_id) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trg_users_grant_membership
  AFTER INSERT ON users
  FOR EACH ROW EXECUTE FUNCTION grant_membership_if_allowed();

-- …and retroactively when an email is allowlisted after the user signed up.
CREATE OR REPLACE FUNCTION grant_membership_for_existing_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO app_members (user_id, email)
  SELECT u.id, u.email FROM users u WHERE lower(u.email) = lower(NEW.email)
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trg_allowed_emails_backfill
  AFTER INSERT ON allowed_emails
  FOR EACH ROW EXECUTE FUNCTION grant_membership_for_existing_user();

-- The single authorization primitive for every domain-table policy.
-- SECURITY DEFINER so the check itself isn't blocked by RLS on app_members.
CREATE OR REPLACE FUNCTION is_member()
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM app_members m WHERE m.user_id = auth.user_id()::uuid);
$$;

-- ----------------------------------------------------------------------------
-- Domain tables (shared workspace — no user_id columns)
-- ----------------------------------------------------------------------------

CREATE TABLE people (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name          TEXT NOT NULL,
  role          person_role NOT NULL DEFAULT 'OTHER',
  email         TEXT,
  phone         TEXT,
  organization  TEXT,
  notes         TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE artists (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name          TEXT NOT NULL,
  contact_id    UUID REFERENCES people(id) ON DELETE SET NULL,
  disciplines   TEXT,
  notes         TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE programs (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  artist_id      UUID NOT NULL REFERENCES artists(id) ON DELETE CASCADE,
  title          TEXT NOT NULL,
  program_type   program_type NOT NULL DEFAULT 'PERFORMANCE',
  grade_levels   TEXT,
  price_notes    TEXT,
  tech_needs     TEXT,
  directory_url  TEXT,
  notes          TEXT,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_programs_artist_id ON programs(artist_id);

CREATE TABLE bookings (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id         UUID REFERENCES programs(id) ON DELETE SET NULL,
  title              TEXT NOT NULL,
  status             booking_status NOT NULL DEFAULT 'IDEA',
  event_date         DATE,
  event_time         TEXT,
  location           TEXT,
  fee                NUMERIC(10,2),
  grant_amount       NUMERIC(10,2),
  grant_notes        TEXT,
  -- UAC rule: signed contract + payment due ≥ 2 weeks before the event.
  contract_due_date  DATE GENERATED ALWAYS AS (event_date - 14) STORED,
  notes              TEXT,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_bookings_program_id ON bookings(program_id);
CREATE INDEX idx_bookings_status ON bookings(status);

CREATE TABLE season_events (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title       TEXT NOT NULL,
  kind        season_event_kind NOT NULL DEFAULT 'OTHER',
  starts_at   TIMESTAMPTZ,
  ends_at     TIMESTAMPTZ,
  location    TEXT,
  url         TEXT,
  details     TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE tasks (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title            TEXT NOT NULL,
  details          TEXT,
  due_date         DATE,
  status           task_status NOT NULL DEFAULT 'TODO',
  completed_at     TIMESTAMPTZ,
  assignee         TEXT,
  booking_id       UUID REFERENCES bookings(id) ON DELETE SET NULL,
  season_event_id  UUID REFERENCES season_events(id) ON DELETE SET NULL,
  -- Everything needed to complete the task, rendered by the UI:
  -- { links: [{label,url}], checklist: [{text,done}],
  --   email: {to,cc,subject,body}, contact_ids: [uuid] }
  components       JSONB NOT NULL DEFAULT '{}',
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_tasks_booking_id ON tasks(booking_id);
CREATE INDEX idx_tasks_due_date ON tasks(due_date);
CREATE INDEX idx_tasks_status ON tasks(status);

CREATE TABLE comms (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source       TEXT NOT NULL DEFAULT 'email',
  sender       TEXT,
  received_at  TIMESTAMPTZ,
  subject      TEXT,
  body         TEXT,
  booking_id   UUID REFERENCES bookings(id) ON DELETE SET NULL,
  notes        TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE documents (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title       TEXT NOT NULL,
  url         TEXT,
  kind        TEXT,
  booking_id  UUID REFERENCES bookings(id) ON DELETE SET NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE settings (
  id              BOOLEAN PRIMARY KEY DEFAULT TRUE CHECK (id),
  school_year     TEXT NOT NULL DEFAULT '2026-27',
  budget          NUMERIC(10,2),
  blackout_notes  TEXT,
  preferences     JSONB NOT NULL DEFAULT '{}',
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- Write-time computation
-- ----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$
DECLARE
  t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'people','artists','programs','bookings','season_events','tasks',
    'comms','documents','settings'
  ] LOOP
    EXECUTE format(
      'CREATE TRIGGER trg_%s_updated_at BEFORE UPDATE ON %I
         FOR EACH ROW EXECUTE FUNCTION set_updated_at()', t, t);
  END LOOP;
END;
$$;

-- completed_at is transition-aware and overrides anything a client sends.
CREATE OR REPLACE FUNCTION set_task_completed_at()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    NEW.completed_at := CASE WHEN NEW.status = 'DONE' THEN NOW() ELSE NULL END;
  ELSE
    IF NEW.status = 'DONE' AND OLD.status IS DISTINCT FROM 'DONE' THEN
      NEW.completed_at := NOW();
    ELSIF NEW.status = 'DONE' THEN
      NEW.completed_at := OLD.completed_at;
    ELSE
      NEW.completed_at := NULL;
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_tasks_set_completed_at
  BEFORE INSERT OR UPDATE ON tasks
  FOR EACH ROW EXECUTE FUNCTION set_task_completed_at();

-- ----------------------------------------------------------------------------
-- Row-Level Security
-- ----------------------------------------------------------------------------

-- users: self-only (auth.user_id() returns TEXT; ids are UUID, hence casts)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
CREATE POLICY users_self_select ON users FOR SELECT USING (id = auth.user_id()::uuid);
CREATE POLICY users_self_update ON users FOR UPDATE USING (id = auth.user_id()::uuid);

ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY sessions_self_all ON sessions USING (user_id = auth.user_id()::uuid);

ALTER TABLE accounts ENABLE ROW LEVEL SECURITY;
CREATE POLICY accounts_self_all ON accounts USING (user_id = auth.user_id()::uuid);

-- verifications, jwks: deny all (Better Auth uses its own elevated connection)
ALTER TABLE verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE jwks ENABLE ROW LEVEL SECURITY;

-- membership tables: members can read; nobody writes through the Data API
ALTER TABLE allowed_emails ENABLE ROW LEVEL SECURITY;
CREATE POLICY allowed_emails_member_select ON allowed_emails FOR SELECT USING (is_member());
ALTER TABLE app_members ENABLE ROW LEVEL SECURITY;
CREATE POLICY app_members_self_or_member_select ON app_members
  FOR SELECT USING (user_id = auth.user_id()::uuid OR is_member());

-- domain tables: full access for members, nothing for anyone else
DO $$
DECLARE
  t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'people','artists','programs','bookings','season_events','tasks',
    'comms','documents','settings'
  ] LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format(
      'CREATE POLICY %I ON %I FOR SELECT USING (is_member())', t || '_member_select', t);
    EXECUTE format(
      'CREATE POLICY %I ON %I FOR INSERT WITH CHECK (is_member())', t || '_member_insert', t);
    EXECUTE format(
      'CREATE POLICY %I ON %I FOR UPDATE USING (is_member()) WITH CHECK (is_member())',
      t || '_member_update', t);
    EXECUTE format(
      'CREATE POLICY %I ON %I FOR DELETE USING (is_member())', t || '_member_delete', t);
  END LOOP;
END;
$$;

-- ----------------------------------------------------------------------------
-- GRANTs for Neon Data API roles (without these, everything 403s)
-- ----------------------------------------------------------------------------

GRANT USAGE ON SCHEMA public TO authenticated, anonymous, authenticator;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT USAGE ON SEQUENCES TO authenticated;

-- Auth internals must not be readable through the browser role: accounts holds
-- password hashes, sessions holds tokens. Better Auth uses its own connection.
REVOKE ALL ON users, sessions, accounts, verifications, jwks FROM authenticated;

-- The two reps. Adding a future member = INSERT here (owner connection).
INSERT INTO allowed_emails (email, note) VALUES
  ('maria.yarley@gmail.com', 'Maria — cultural arts co-chair'),
  ('saimalakhan@hotmail.com', 'Saima — cultural arts co-chair');

-- The settings singleton.
INSERT INTO settings (id) VALUES (TRUE);


-- migrate:down

DROP TABLE IF EXISTS documents, comms, tasks, season_events, bookings, programs,
  artists, people, app_members, allowed_emails CASCADE;
DROP TABLE IF EXISTS settings CASCADE;
DROP TABLE IF EXISTS jwks, verifications, accounts, sessions, users CASCADE;
DROP FUNCTION IF EXISTS is_member(), grant_membership_if_allowed(),
  grant_membership_for_existing_user(), set_updated_at(), set_task_completed_at() CASCADE;
DROP TYPE IF EXISTS person_role, program_type, booking_status, task_status,
  season_event_kind CASCADE;
