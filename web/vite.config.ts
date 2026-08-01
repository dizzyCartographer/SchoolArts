import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";

const dirname = import.meta.dirname;

// Local dev has no serverless runtime, so /api/auth/* proxies to the deployed
// Better Auth function. Point SCHOOLARTS_AUTH_PROXY_TARGET at a non-production
// deployment when one exists; cookie attributes are rewritten so the
// __Secure- session cookie works over http://localhost.
const AUTH_PROXY_TARGET = process.env.SCHOOLARTS_AUTH_PROXY_TARGET;

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(dirname, "./src"),
    },
  },
  server: {
    port: 5173,
    proxy: AUTH_PROXY_TARGET
      ? {
          "/api/auth": {
            target: AUTH_PROXY_TARGET,
            changeOrigin: true,
            configure: (proxy) => {
              proxy.on("proxyRes", (proxyRes) => {
                const cookies = proxyRes.headers["set-cookie"];
                if (cookies) {
                  proxyRes.headers["set-cookie"] = cookies.map((c) =>
                    c
                      .replace(/__Secure-/g, "")
                      .replace(/;\s*Secure/gi, "")
                      .replace(/;\s*SameSite=None/gi, "; SameSite=Lax")
                  );
                }
              });
            },
          },
        }
      : undefined,
  },
});
