// Typed entity calls over the PostgREST primitives. Embeds use PostgREST
// resource embedding (FK-based). Hooks that consume these live in hooks.ts.

import { insert, remove, select, selectOne, update } from "./pg";
import type {
  Artist,
  Booking,
  Person,
  Program,
  SeasonEvent,
  Settings,
  Task,
} from "./types";

// ------------------------------------------------------------------ people
export const listPeople = () =>
  select<Person>("people?select=*&order=name.asc");
export const createPerson = (p: Partial<Person>) =>
  insert<Person>("people", p);
export const updatePerson = (id: string, p: Partial<Person>) =>
  update<Person>("people", `id=eq.${id}`, p);
export const deletePerson = (id: string) => remove("people", `id=eq.${id}`);

// ------------------------------------------------------------------ artists
export const listArtists = () =>
  select<Artist>(
    "artists?select=*,programs(*),contact:people(*)&order=name.asc&programs.order=title.asc"
  );
export const createArtist = (a: Partial<Artist>) =>
  insert<Artist>("artists", a);
export const updateArtist = (id: string, a: Partial<Artist>) =>
  update<Artist>("artists", `id=eq.${id}`, a);
export const deleteArtist = (id: string) => remove("artists", `id=eq.${id}`);

export const createProgram = (p: Partial<Program>) =>
  insert<Program>("programs", p);
export const updateProgram = (id: string, p: Partial<Program>) =>
  update<Program>("programs", `id=eq.${id}`, p);
export const deleteProgram = (id: string) => remove("programs", `id=eq.${id}`);
export const listPrograms = () =>
  select<Program>("programs?select=*&order=title.asc");

// ------------------------------------------------------------------ bookings
const BOOKING_EMBED = "*,program:programs(*,artist:artists(*))";
export const listBookings = () =>
  select<Booking>(`bookings?select=${BOOKING_EMBED}&order=created_at.asc`);
export const getBooking = (id: string) =>
  selectOne<Booking>(`bookings?select=${BOOKING_EMBED}&id=eq.${id}`);
export const createBooking = (b: Partial<Booking>) =>
  insert<Booking>("bookings", b);
export const updateBooking = (id: string, b: Partial<Booking>) =>
  update<Booking>("bookings", `id=eq.${id}`, b);
export const deleteBooking = (id: string) => remove("bookings", `id=eq.${id}`);

// ------------------------------------------------------------------ tasks
const TASK_EMBED =
  "*,booking:bookings(id,title),season_event:season_events(id,title)";
export const listTasks = () =>
  select<Task>(
    `tasks?select=${TASK_EMBED}&order=due_date.asc.nullslast,created_at.asc`
  );
export const createTask = (t: Partial<Task>) => insert<Task>("tasks", t);
export const updateTask = (id: string, t: Partial<Task>) =>
  update<Task>("tasks", `id=eq.${id}`, t);
export const deleteTask = (id: string) => remove("tasks", `id=eq.${id}`);

// ------------------------------------------------------------------ season
export const listSeasonEvents = () =>
  select<SeasonEvent>("season_events?select=*&order=starts_at.asc.nullslast");
export const createSeasonEvent = (e: Partial<SeasonEvent>) =>
  insert<SeasonEvent>("season_events", e);
export const updateSeasonEvent = (id: string, e: Partial<SeasonEvent>) =>
  update<SeasonEvent>("season_events", `id=eq.${id}`, e);
export const deleteSeasonEvent = (id: string) =>
  remove("season_events", `id=eq.${id}`);

// ------------------------------------------------------------------ settings
export const getSettings = () =>
  selectOne<Settings>("settings?select=*&id=eq.true");
export const saveSettings = (s: Partial<Settings>) =>
  update<Settings>("settings", "id=eq.true", s);

// ------------------------------------------------------------------ membership
/** Empty result = signed in but not an allowed member (RLS hides everything). */
export const myMembership = () =>
  select<{ user_id: string }>("app_members?select=user_id");
