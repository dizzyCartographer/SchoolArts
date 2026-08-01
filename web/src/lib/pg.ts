// Thin PostgREST helpers over neonFetch. The database is the API — these are
// the only data-access primitives; typed entity calls live in lib/api.ts.

import { neonFetch } from "./neon";

async function parseError(res: Response): Promise<string> {
  try {
    const body = await res.json();
    return body.message || body.hint || JSON.stringify(body);
  } catch {
    return `${res.status} ${res.statusText}`;
  }
}

/** GET rows. `path` is a PostgREST query string starting with the table name. */
export async function select<T>(path: string): Promise<T[]> {
  const res = await neonFetch(`/${path}`);
  if (!res.ok) throw new Error(await parseError(res));
  return res.json();
}

export async function selectOne<T>(path: string): Promise<T | null> {
  const rows = await select<T>(path);
  return rows[0] ?? null;
}

/** INSERT rows, returning the created representation. */
export async function insert<T>(
  table: string,
  rows: object | object[]
): Promise<T[]> {
  const res = await neonFetch(`/${table}`, {
    method: "POST",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify(rows),
  });
  if (!res.ok) throw new Error(await parseError(res));
  return res.json();
}

/** PATCH rows matching the filter, e.g. update("tasks", "id=eq.123", {...}). */
export async function update<T>(
  table: string,
  filter: string,
  patch: object
): Promise<T[]> {
  const res = await neonFetch(`/${table}?${filter}`, {
    method: "PATCH",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify(patch),
  });
  if (!res.ok) throw new Error(await parseError(res));
  return res.json();
}

/** DELETE rows matching the filter query. */
export async function remove(table: string, filter: string): Promise<void> {
  const res = await neonFetch(`/${table}?${filter}`, { method: "DELETE" });
  if (!res.ok) throw new Error(await parseError(res));
}
