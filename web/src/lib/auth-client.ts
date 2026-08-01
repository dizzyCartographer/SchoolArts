import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";
import { API_BASE_URL } from "./config";

export const authClient = createAuthClient({
  baseURL: API_BASE_URL,
  plugins: [jwtClient()],
});

export async function signIn(email: string, password: string) {
  const result = await authClient.signIn.email({ email, password });
  if (result.error) {
    return {
      success: false as const,
      error: result.error.message ?? "Invalid email or password",
    };
  }
  return { success: true as const };
}

export async function signUp(email: string, password: string, name: string) {
  const result = await authClient.signUp.email({ email, password, name });
  if (result.error) {
    return {
      success: false as const,
      error: result.error.message ?? "Sign up failed",
    };
  }
  return { success: true as const };
}

export async function signOut() {
  await authClient.signOut();
}
