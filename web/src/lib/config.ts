// Resolved at build time by Vite. Set in Vercel env vars per environment.
// Empty string = same origin: prod serves the SPA and auth function from one
// deployment, and local dev proxies /api/auth (see vite.config.ts).
export const API_BASE_URL = import.meta.env.VITE_SCHOOLARTS_BETTER_AUTH_URL ?? "";

export const NEON_DATA_API_URL =
  import.meta.env.VITE_SCHOOLARTS_NEON_DATA_API_URL ?? "";
