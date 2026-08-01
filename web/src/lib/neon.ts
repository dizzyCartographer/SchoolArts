import { signOut } from "./auth-client";
import { API_BASE_URL, NEON_DATA_API_URL } from "./config";

/**
 * Get a JWT for Neon Data API requests (Better Auth jwt() plugin /token
 * endpoint, exchanged from the session cookie).
 */
async function getJwt(): Promise<string | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/auth/token`, {
      credentials: "include",
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.token ?? null;
  } catch {
    return null;
  }
}

/**
 * Authenticated fetch against Neon Data API. JWT in Authorization header,
 * RLS enforced server-side. Retries Neon's intermittent JWKS cache misses
 * (~30% rate without retry, measured in storm-tracker).
 */
export async function neonFetch(
  path: string,
  options: RequestInit = {}
): Promise<Response> {
  const jwt = await getJwt();
  if (!jwt) {
    await signOut();
    throw new Error("No JWT available");
  }

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${jwt}`,
    ...(options.headers as Record<string, string>),
  };

  const url = `${NEON_DATA_API_URL}${path}`;

  let res: Response = null!;
  for (let attempt = 0; attempt < 3; attempt++) {
    res = await fetch(url, { ...options, headers });
    if (res.status !== 400) break;
    const body = await res.clone().text();
    if (!body.includes("jwk not found")) break;
  }

  if (res.status === 401) {
    await signOut();
  }

  return res;
}
