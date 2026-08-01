-- SchoolArts seed: 2026-27 season starter pack.
-- Sources: Maria's Obsidian FVMS PTA notes (2024-25 season), UAC season emails
-- (Jul 2026), unitedarts.org. Idempotent: fixed ids + ON CONFLICT DO NOTHING.
-- Run: npm run db:seed

BEGIN;

-- ---------------------------------------------------------------- people
INSERT INTO people (id, name, role, email, phone, organization, notes) VALUES
  ('a0000000-0000-4000-8000-000000000001', 'Maria Yarley', 'COCHAIR', 'maria.yarley@gmail.com', NULL, 'FVMS PTA',
   'Cultural arts co-chair / Cultural Arts Representative.'),
  ('a0000000-0000-4000-8000-000000000002', 'Saima Lakhan', 'COCHAIR', 'saimalakhan@hotmail.com', NULL, 'FVMS PTA',
   'Co-chair 2026-27. Out of the country until the third week of August 2026.'),
  ('a0000000-0000-4000-8000-000000000003', 'Julia Mastropaolo', 'UAC_ADMIN', 'jmastropaolo@unitedarts.org', NULL, 'United Arts Wake County',
   'Artists in Schools program admin. Sends season emails (trainings, Expo, grants).'),
  ('a0000000-0000-4000-8000-000000000004', 'FVMS PTA President', 'PTA_PRESIDENT', 'fvmsptsa@gmail.com', NULL, 'FVMS PTA',
   '2026-27 president (final year). Signs UAC contracts as PTA President. Fill in name.'),
  ('a0000000-0000-4000-8000-000000000005', 'Principal (Mr. Clark?)', 'PRINCIPAL', NULL, NULL, 'Fuquay-Varina Middle School',
   'From 2024 notes — verify current principal + email. Signs UAC contracts.'),
  ('a0000000-0000-4000-8000-000000000006', 'PTA Treasurer', 'TREASURER', NULL, NULL, 'FVMS PTA',
   'Fill in name/email — cuts checks to UAC with each contract.'),
  ('a0000000-0000-4000-8000-000000000007', 'Berk', 'ARTIST_CONTACT', 'oztmusic@gmail.com', NULL, 'Push Play Sing',
   'Offered free adaptive-music programming for 2026-27 (grant-funded).'),
  ('a0000000-0000-4000-8000-000000000008', 'Living Rhythms', 'ARTIST_CONTACT', 'livingrhythms@gmail.com', NULL, 'Tam Tam Mandingue W-S',
   'West African drum assemblies/workshops. Tech rider on file (Google Drive).')
ON CONFLICT (id) DO NOTHING;

-- ---------------------------------------------------------------- artists
INSERT INTO artists (id, name, contact_id, disciplines, notes) VALUES
  ('b0000000-0000-4000-8000-000000000001', 'Bright Star Touring Theatre', NULL, 'Theatre',
   '2024 Expo highlight. Many touring shows (FrankenSTEM was the October idea).'),
  ('b0000000-0000-4000-8000-000000000002', 'Transit A Cappella', NULL, 'Music / a cappella',
   'Booked April 2025 (8th grade). Strong pick for return.'),
  ('b0000000-0000-4000-8000-000000000003', 'Push Play Sing', 'a0000000-0000-4000-8000-000000000007', 'Adaptive music',
   'FREE — their own grant funding (ECS program). Aligns with IEPs. Highly recommended in 2024 notes.'),
  ('b0000000-0000-4000-8000-000000000004', 'Priya / Indigo Academy', NULL, 'Bollywood dance',
   'Performance or residency options; YouTube playlist of school workshops available.'),
  ('b0000000-0000-4000-8000-000000000005', 'Yasu Ishida', NULL, 'Origami / storytelling / theatre',
   'Magic storyteller. Non-permanent art installation possibility.'),
  ('b0000000-0000-4000-8000-000000000006', 'Living Rhythms', 'a0000000-0000-4000-8000-000000000008', 'West African drum & dance',
   'Tech specs: 2 mics, clean stage, 1hr setup access, someone to intro the show.'),
  ('b0000000-0000-4000-8000-000000000007', 'American Indian History through Pottery and Art', NULL, 'Visual arts / history',
   'Travels from Warren County ($0.54/mile).'),
  ('b0000000-0000-4000-8000-000000000008', 'Luke Vandergriff', NULL, 'Music',
   'From 2024 Expo notes.'),
  ('b0000000-0000-4000-8000-000000000009', 'Vault Theater', NULL, 'Theatre',
   'Residency coordinating with instructional time. 2024 note: logistics-heavy, lower interest.')
ON CONFLICT (id) DO NOTHING;

-- ---------------------------------------------------------------- programs
INSERT INTO programs (id, artist_id, title, program_type, price_notes, directory_url, notes) VALUES
  ('c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000001',
   'Touring show (assembly)', 'PERFORMANCE',
   '2024-25: $1,095 first show of day; $350 each additional back-to-back same location.', NULL, NULL),
  ('c0000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000002',
   'A Cappella Reinvents the Genres', 'PERFORMANCE',
   '2024-25: $1,250 one 50-min assembly; $1,850 two consecutive; $2,450 three.', NULL, NULL),
  ('c0000000-0000-4000-8000-000000000003', 'b0000000-0000-4000-8000-000000000003',
   'Adaptive Music Workshop (Push Play Sing)', 'ADAPTIVE_WORKSHOP',
   'FREE to school — grant-funded by ECS (normally ~$400/1-hr workshop).', NULL,
   'IEP-aligned; came to FVMS in 2024-25 and offered to return.'),
  ('c0000000-0000-4000-8000-000000000004', 'b0000000-0000-4000-8000-000000000004',
   'Bollywood Dance: A Multicultural Confluence', 'PERFORMANCE',
   '2024 notes: ~$500 for 3 performances with grant; ~$1k performance/residency.',
   'https://unitedarts.org/artist-directory/bollywood-dance-a-multicultural-confluence-workshop/', NULL),
  ('c0000000-0000-4000-8000-000000000005', 'b0000000-0000-4000-8000-000000000005',
   'Origami Residency (storytelling + theatre)', 'WORKSHOP_RESIDENCY',
   '2024-25: $995 with grant — all-day program, 4-5 classes.',
   'https://unitedarts.org/artist-directory/origami-residency/', NULL),
  ('c0000000-0000-4000-8000-000000000006', 'b0000000-0000-4000-8000-000000000006',
   'West African Drum Performance Assembly', 'PERFORMANCE',
   '$1,250 for: (A) up to two 45-60 min assemblies, or (B) one assembly + half-day hands-on drum/dance workshops (30 drums, up to three 40-60 min).',
   'https://unitedarts.org/artist-directory/living-rhythms-african-drum-performance-assembly/', NULL),
  ('c0000000-0000-4000-8000-000000000007', 'b0000000-0000-4000-8000-000000000007',
   'Pottery & Art Workshop', 'WORKSHOP_RESIDENCY',
   '2024 notes: $500 three presentations + $200 materials + travel $0.54/mi from Warren County (~$200 with grant).', NULL, NULL),
  ('c0000000-0000-4000-8000-000000000008', 'b0000000-0000-4000-8000-000000000008',
   'Performance', 'PERFORMANCE',
   '2024 notes: $600 one; $900 two back-to-back; $1,200 three same-day.', NULL, NULL),
  ('c0000000-0000-4000-8000-000000000009', 'b0000000-0000-4000-8000-000000000009',
   'Theater residency (instructional-time)', 'WORKSHOP_RESIDENCY',
   '2024 notes: $125/hr; eligible for $500 residency grant.', NULL, NULL)
ON CONFLICT (id) DO NOTHING;

-- ---------------------------------------------------------------- season events
INSERT INTO season_events (id, title, kind, starts_at, ends_at, location, url, details) VALUES
  ('d0000000-0000-4000-8000-000000000001',
   'UAC Virtual Training — Session III (LAST CHANCE, mandatory)', 'TRAINING',
   '2026-08-05 12:00:00-04', '2026-08-05 13:00:00-04', 'Zoom',
   'https://us02web.zoom.us/j/88095615386?pwd=kNg50CbaaebijLt6Kicj2HDbGdbOol.1',
   'One rep must attend a training AND the Expo for FVMS to stay grant-eligible. Rename in Zoom: "Fuquay Varina MS - Your Name". FVMS had not attended as of Jul 31.'),
  ('d0000000-0000-4000-8000-000000000002',
   'Teaching Artist Expo (mandatory)', 'EXPO',
   '2026-08-08 09:00:00-04', '2026-08-08 15:00:00-04',
   'Enloe High School, 128 Clarendon Crescent, Raleigh',
   'https://unitedarts.org/artists-in-schools-expo/',
   'Drop in any time 9-3. Sign in next to the school name (attendance drives grant eligibility). Guests and students welcome.'),
  ('d0000000-0000-4000-8000-000000000003',
   'Cultural Arts Week (proposed, mid-April pattern)', 'OTHER',
   '2027-04-12 08:00:00-04', '2027-04-16 15:00:00-04',
   'FVMS', NULL,
   '2024-25 pattern: one program per grade level during one April week (e.g. 6th drums / 7th origami / 8th a cappella).')
ON CONFLICT (id) DO NOTHING;

-- ---------------------------------------------------------------- bookings
INSERT INTO bookings (id, program_id, title, status, notes) VALUES
  ('e0000000-0000-4000-8000-000000000001', 'c0000000-0000-4000-8000-000000000003',
   'Push Play Sing — free adaptive music workshop', 'INQUIRY_SENT',
   'Berk offered a free 2026-27 program (Apr 27 email). Maria replied interested May 5. Their form + Letter of Intent have been waiting since the May 14 follow-up.')
ON CONFLICT (id) DO NOTHING;

-- ---------------------------------------------------------------- tasks
INSERT INTO tasks (id, title, details, due_date, status, assignee, booking_id, season_event_id, components) VALUES
  ('f0000000-0000-4000-8000-000000000001',
   'Attend UAC virtual training (last session!)',
   'Mandatory for grant eligibility (with the Expo). Saima is away, so this one is yours.',
   '2026-08-05', 'TODO', 'Maria', NULL, 'd0000000-0000-4000-8000-000000000001',
   '{"links":[{"label":"Zoom — Training Session III","url":"https://us02web.zoom.us/j/88095615386?pwd=kNg50CbaaebijLt6Kicj2HDbGdbOol.1"},{"label":"Artists in Schools home","url":"https://unitedarts.org/artists-in-schools-2/"}],
     "checklist":[{"text":"Join by 12:00 PM Wed Aug 5","done":false},{"text":"Rename in Zoom: Fuquay Varina MS - Maria Yarley","done":false},{"text":"Record 2026-27 grant amounts + application deadline","done":false},{"text":"Grab the 2026-27 Cultural Arts Rep Manual link","done":false}]}'),
  ('f0000000-0000-4000-8000-000000000002',
   'Attend Teaching Artist Expo',
   'Second mandatory event. Sign in next to FVMS. Good day to build the shortlist and collect dates/pricing.',
   '2026-08-08', 'TODO', 'Maria', NULL, 'd0000000-0000-4000-8000-000000000002',
   '{"links":[{"label":"Expo details","url":"https://unitedarts.org/artists-in-schools-expo/"},{"label":"Artist directory","url":"https://unitedarts.org/artist-directory/"}],
     "checklist":[{"text":"Sign in next to Fuquay-Varina MS","done":false},{"text":"Visit shortlist booths (drums, origami, Bollywood, a cappella, Bright Star)","done":false},{"text":"Collect 2026-27 pricing + availability windows","done":false},{"text":"Note 2-3 new artists worth considering","done":false}]}'),
  ('f0000000-0000-4000-8000-000000000003',
   'Reply to Push Play Sing — submit interest form',
   'Berk needs the form filled to send a Letter of Intent. Has been waiting since mid-May — quick win, it''s free programming.',
   '2026-08-04', 'TODO', 'Maria', 'e0000000-0000-4000-8000-000000000001', NULL,
   '{"contact_ids":["a0000000-0000-4000-8000-000000000007"],
     "email":{"to":"oztmusic@gmail.com","subject":"Re: Push Play Sing: Free Programming Opportunity","body":"Hi Berk,\n\nSo sorry for the slow reply — yes, FVMS would love to have Push Play Sing back this year. I''m filling out your form now; the link from your May email, correct? Once you have it, please send the Letter of Intent whenever it''s ready.\n\nThank you for your patience!\n\nMaria Yarley\nFVMS PTA Cultural Arts Rep"},
     "checklist":[{"text":"Find the form link in Berk''s May 5 email","done":false},{"text":"Submit the form","done":false},{"text":"Send the reply","done":false}]}'),
  ('f0000000-0000-4000-8000-000000000004',
   'Send Saima a kickoff recap',
   'She''s back the third week of August. Recap training + Expo takeaways, share this tool, and split the fall work.',
   '2026-08-17', 'TODO', 'Maria', NULL, NULL,
   '{"contact_ids":["a0000000-0000-4000-8000-000000000002"],
     "email":{"to":"saimalakhan@hotmail.com","subject":"Cultural Arts 2026-27 — where we are","body":"Hi Saima,\n\nWelcome back! Quick recap of where the cultural arts season stands:\n\n- Training + Expo: done (details below)\n- Grant application: [status]\n- Artist shortlist so far: [list]\n\nI set up a little site that tracks all of it — I''ll send you an invite so we can both work from the same list.\n\nMaria"}}'),
  ('f0000000-0000-4000-8000-000000000005',
   'Confirm 2026-27 cultural arts budget with treasurer',
   '2024-25 budget was ~$3,000 plus up to ~$1,800 in UAC grants. Need this year''s number before booking.',
   '2026-08-21', 'TODO', 'Maria', NULL, NULL,
   '{"contact_ids":["a0000000-0000-4000-8000-000000000006","a0000000-0000-4000-8000-000000000004"],
     "email":{"to":"fvmsptsa@gmail.com","subject":"Cultural arts budget for 2026-27?","body":"Hi!\n\nQuick one as I start booking Artists in Schools programs: what''s the cultural arts budget for this year? Last year I worked with about $3,000 plus the UAC grants.\n\nAlso — who should I coordinate with for the UAC contract checks this year (they''re due with each signed contract, 2 weeks before the event)?\n\nThanks!\nMaria"}}'),
  ('f0000000-0000-4000-8000-000000000006',
   'Collect program input from principal & teachers',
   'Get stakeholder input before locking the schedule.',
   '2026-09-04', 'TODO', NULL, NULL, NULL,
   '{"contact_ids":["a0000000-0000-4000-8000-000000000005"],
     "checklist":[{"text":"Verify current principal + best contact","done":false},{"text":"Principal: vision, values, desired input level","done":false},{"text":"Which teachers/arts teachers want input?","done":false},{"text":"SEL themes worth programming toward (2024: peer kindness & respect)","done":false},{"text":"Schedule constraints: ideal windows + blackout dates","done":false},{"text":"Spaces, capacity, volunteer recruiting norms","done":false}]}'),
  ('f0000000-0000-4000-8000-000000000007',
   'Build the 2026-27 artist shortlist',
   'Combine Expo finds with the returning favorites; one program per grade level for Cultural Arts Week + fall options if budget allows.',
   '2026-08-15', 'TODO', NULL, NULL, NULL,
   '{"links":[{"label":"Artist directory","url":"https://unitedarts.org/artist-directory/"}],
     "checklist":[{"text":"Mark SHORTLISTED on booking candidates in this app","done":false},{"text":"Rough budget check against fees","done":false}]}'),
  ('f0000000-0000-4000-8000-000000000008',
   'Grant application — watch for it to open, then apply',
   'The application goes live after UAC verifies training + Expo attendance. 2024-25 grants: up to 4 programs/~$1,800 (2 performances @$400, 1 workshop residency @$500, 1 writer residency @$500) — confirm this year''s numbers at training.',
   '2026-09-08', 'TODO', NULL, NULL, NULL,
   '{"links":[{"label":"Application instructions","url":"https://unitedarts.org/artists-in-schools/application-process/application-instructions/"},{"label":"Requirements of participation","url":"https://unitedarts.org/artists-in-schools/requirements-of-participation/"}]}')
ON CONFLICT (id) DO NOTHING;

-- ---------------------------------------------------------------- documents
INSERT INTO documents (id, title, url, kind) VALUES
  ('90000000-0000-4000-8000-000000000001', 'Artists in Schools Directory',
   'https://unitedarts.org/artist-directory/', 'reference'),
  ('90000000-0000-4000-8000-000000000002', 'Cultural Arts Rep Manual (2024-25 — replace with 2026-27 when posted)',
   'https://unitedarts.org/wp-content/uploads/2024/08/2024-25-Cultural-Arts-Representative-Mannual.pdf', 'manual'),
  ('90000000-0000-4000-8000-000000000003', 'Contracting rules (signatures + 2-week deadline)',
   'https://unitedarts.org/artists-in-schools/school-bookings/contracting/', 'reference'),
  ('90000000-0000-4000-8000-000000000004', 'Living Rhythms tech specs (Drive, shared by artist)',
   'https://drive.google.com/file/d/1dZzvqZWNVlzlNz6IWFb3CRpri9yZMK4K/view', 'tech-rider')
ON CONFLICT (id) DO NOTHING;

UPDATE settings SET school_year = '2026-27' WHERE id = TRUE;

COMMIT;
