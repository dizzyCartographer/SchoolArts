// Better Auth handler for /api/auth/*
//
// Vercel doesn't support catch-all [...path] routing for non-Next.js
// frameworks; a rewrite in vercel.json sends all /api/auth/* here and Hono
// routes internally. Pattern proven in storm-tracker and relate-vite.

import { Hono } from "hono";
import { betterAuth } from "better-auth";
import { Pool } from "@neondatabase/serverless";
import { jwt } from "better-auth/plugins";

const pool = new Pool({
  connectionString: process.env.SCHOOLARTS_DATABASE_URL,
});

const auth = betterAuth({
  database: pool,
  // Our schema is snake_case; Better Auth defaults are camelCase.
  user: {
    modelName: "users",
    fields: {
      emailVerified: "email_verified",
      createdAt: "created_at",
      updatedAt: "updated_at",
    },
  },
  session: {
    modelName: "sessions",
    fields: {
      userId: "user_id",
      expiresAt: "expires_at",
      ipAddress: "ip_address",
      userAgent: "user_agent",
      createdAt: "created_at",
      updatedAt: "updated_at",
    },
  },
  account: {
    modelName: "accounts",
    fields: {
      userId: "user_id",
      accountId: "account_id",
      providerId: "provider_id",
      accessToken: "access_token",
      refreshToken: "refresh_token",
      idToken: "id_token",
      accessTokenExpiresAt: "access_token_expires_at",
      refreshTokenExpiresAt: "refresh_token_expires_at",
      createdAt: "created_at",
      updatedAt: "updated_at",
    },
  },
  verification: {
    modelName: "verifications",
    fields: {
      expiresAt: "expires_at",
      createdAt: "created_at",
      updatedAt: "updated_at",
    },
  },
  // users.id is UUID; Better Auth's default nanoid ids would violate it.
  advanced: { database: { generateId: "uuid" } },
  // Sign-up stays open: membership (allowed_emails → app_members) gates all
  // data via RLS, so a stray sign-up sees nothing.
  emailAndPassword: { enabled: true },
  secret: process.env.SCHOOLARTS_BETTER_AUTH_SECRET,
  baseURL:
    process.env.SCHOOLARTS_BETTER_AUTH_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined),
  trustedOrigins: (request) => {
    const origins: string[] = ["http://localhost:5173"];
    if (process.env.SCHOOLARTS_BETTER_AUTH_URL) {
      origins.push(process.env.SCHOOLARTS_BETTER_AUTH_URL);
    }
    const origin = request?.headers.get("origin");
    if (origin && /^https:\/\/schoolarts-.*\.vercel\.app$/.test(origin)) {
      origins.push(origin);
    }
    return origins;
  },
  plugins: [
    jwt({
      schema: {
        jwks: {
          fields: {
            publicKey: "public_key",
            privateKey: "private_key",
            createdAt: "created_at",
            expiresAt: "expires_at",
          },
        },
      },
      jwks: {
        keyPairConfig: { alg: "RS256" },
      },
      jwt: {
        issuer: process.env.SCHOOLARTS_BETTER_AUTH_URL,
        expirationTime: "15m",
        definePayload: (session) => ({
          ...session.user,
          role: "authenticated",
        }),
      },
    }),
  ],
});

const app = new Hono();

// Preflight support — storm-tracker lesson: Hono handled only POST/GET and
// cross-origin auth failed preflight during its staging rollback.
app.options("*", (c) => c.body(null, 204));

app.on(["POST", "GET"], "/api/auth/*", async (c) => {
  try {
    const response = await auth.handler(c.req.raw);
    if (response.status >= 500) {
      const body = await response.clone().text();
      console.error("AUTH_ERROR:", response.status, body);
      return c.json({ error: "auth error", status: response.status }, 500);
    }
    return response;
  } catch (err) {
    console.error("AUTH_THROW:", err instanceof Error ? err.stack : String(err));
    return c.json({ error: "auth error" }, 500);
  }
});

app.all("*", (c) => c.json({ error: "not found" }, 404));

export default {
  fetch: app.fetch,
};
