// TanStack Query hooks — the only data-fetching pattern pages may use.
// (Deliberate upgrade over storm-tracker/relate-vite's manual useEffect state.)

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import * as api from "./api";
import type {
  Artist,
  Booking,
  Person,
  Program,
  SeasonEvent,
  Settings,
  Task,
} from "./types";

const STALE = 30_000;

function useInvalidate(...keys: string[]) {
  const qc = useQueryClient();
  return () => keys.forEach((k) => void qc.invalidateQueries({ queryKey: [k] }));
}

// ------------------------------------------------------------------ queries
export const usePeople = () =>
  useQuery({ queryKey: ["people"], queryFn: api.listPeople, staleTime: STALE });

export const useArtists = () =>
  useQuery({ queryKey: ["artists"], queryFn: api.listArtists, staleTime: STALE });

export const useBookings = () =>
  useQuery({ queryKey: ["bookings"], queryFn: api.listBookings, staleTime: STALE });

export const useBooking = (id: string) =>
  useQuery({
    queryKey: ["bookings", id],
    queryFn: () => api.getBooking(id),
    staleTime: STALE,
  });

export const useTasks = () =>
  useQuery({ queryKey: ["tasks"], queryFn: api.listTasks, staleTime: STALE });

export const useSeasonEvents = () =>
  useQuery({
    queryKey: ["season_events"],
    queryFn: api.listSeasonEvents,
    staleTime: STALE,
  });

export const useSettings = () =>
  useQuery({ queryKey: ["settings"], queryFn: api.getSettings, staleTime: STALE });

export const useMembership = (enabled: boolean) =>
  useQuery({
    queryKey: ["membership"],
    queryFn: api.myMembership,
    enabled,
    staleTime: Infinity,
    retry: 1,
  });

// ---------------------------------------------------------------- mutations
export function useTaskMutations() {
  const invalidate = useInvalidate("tasks");
  const create = useMutation({
    mutationFn: (t: Partial<Task>) => api.createTask(t),
    onSuccess: invalidate,
  });
  const patch = useMutation({
    mutationFn: ({ id, ...t }: Partial<Task> & { id: string }) =>
      api.updateTask(id, t),
    onSuccess: invalidate,
  });
  const del = useMutation({
    mutationFn: (id: string) => api.deleteTask(id),
    onSuccess: invalidate,
  });
  return { create, patch, del };
}

export function usePersonMutations() {
  const invalidate = useInvalidate("people", "artists");
  const create = useMutation({
    mutationFn: (p: Partial<Person>) => api.createPerson(p),
    onSuccess: invalidate,
  });
  const patch = useMutation({
    mutationFn: ({ id, ...p }: Partial<Person> & { id: string }) =>
      api.updatePerson(id, p),
    onSuccess: invalidate,
  });
  const del = useMutation({
    mutationFn: (id: string) => api.deletePerson(id),
    onSuccess: invalidate,
  });
  return { create, patch, del };
}

export function useArtistMutations() {
  const invalidate = useInvalidate("artists", "bookings");
  const create = useMutation({
    mutationFn: (a: Partial<Artist>) => api.createArtist(a),
    onSuccess: invalidate,
  });
  const patch = useMutation({
    mutationFn: ({ id, ...a }: Partial<Artist> & { id: string }) =>
      api.updateArtist(id, a),
    onSuccess: invalidate,
  });
  const del = useMutation({
    mutationFn: (id: string) => api.deleteArtist(id),
    onSuccess: invalidate,
  });
  const createProgram = useMutation({
    mutationFn: (p: Partial<Program>) => api.createProgram(p),
    onSuccess: invalidate,
  });
  const deleteProgram = useMutation({
    mutationFn: (id: string) => api.deleteProgram(id),
    onSuccess: invalidate,
  });
  return { create, patch, del, createProgram, deleteProgram };
}

export function useBookingMutations() {
  const invalidate = useInvalidate("bookings", "tasks");
  const create = useMutation({
    mutationFn: (b: Partial<Booking>) => api.createBooking(b),
    onSuccess: invalidate,
  });
  const patch = useMutation({
    mutationFn: ({ id, ...b }: Partial<Booking> & { id: string }) =>
      api.updateBooking(id, b),
    onSuccess: invalidate,
  });
  const del = useMutation({
    mutationFn: (id: string) => api.deleteBooking(id),
    onSuccess: invalidate,
  });
  return { create, patch, del };
}

export function useSeasonEventMutations() {
  const invalidate = useInvalidate("season_events", "tasks");
  const create = useMutation({
    mutationFn: (e: Partial<SeasonEvent>) => api.createSeasonEvent(e),
    onSuccess: invalidate,
  });
  const patch = useMutation({
    mutationFn: ({ id, ...e }: Partial<SeasonEvent> & { id: string }) =>
      api.updateSeasonEvent(id, e),
    onSuccess: invalidate,
  });
  const del = useMutation({
    mutationFn: (id: string) => api.deleteSeasonEvent(id),
    onSuccess: invalidate,
  });
  return { create, patch, del };
}

export function useSettingsMutation() {
  const invalidate = useInvalidate("settings");
  return useMutation({
    mutationFn: (s: Partial<Settings>) => api.saveSettings(s),
    onSuccess: invalidate,
  });
}
