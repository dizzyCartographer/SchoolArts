import { useState } from "react";
import { Navigate, useNavigate } from "react-router";
import { useAuth } from "@/lib/auth-context";
import { Button, Card, Field, Input, cls } from "@/components/ui";

export function SignIn() {
  const { isSignedIn, isLoading, signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!isLoading && isSignedIn) return <Navigate to="/" replace />;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const r =
      mode === "signin"
        ? await signIn(email, password)
        : await signUp(email, password, name || email.split("@")[0]);
    setBusy(false);
    if (r.success) navigate("/", { replace: true });
    else setError(r.error);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-violet-100 via-stone-100 to-amber-100 p-4 dark:from-stone-950 dark:via-stone-950 dark:to-violet-950">
      <Card className="w-full max-w-sm">
        <div className="mb-5 text-center">
          <div className="text-3xl">🎨</div>
          <h1 className="mt-1 text-xl font-black tracking-tight">SchoolArts</h1>
          <p className="text-xs text-stone-500 dark:text-stone-400">
            FVMS Cultural Arts · Artists in Schools
          </p>
        </div>

        <div className="mb-4 grid grid-cols-2 rounded-lg bg-stone-100 p-1 text-sm font-medium dark:bg-stone-800">
          {(["signin", "signup"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={cls(
                "rounded-md py-1.5",
                mode === m
                  ? "bg-white shadow-sm dark:bg-stone-700"
                  : "text-stone-500"
              )}
            >
              {m === "signin" ? "Sign in" : "Create account"}
            </button>
          ))}
        </div>

        <form onSubmit={submit} className="space-y-3">
          {mode === "signup" && (
            <Field label="Name">
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            </Field>
          )}
          <Field label="Email">
            <Input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Field>
          <Field label="Password">
            <Input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </Field>
          {error && (
            <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">
              {error}
            </div>
          )}
          <Button className="w-full justify-center" disabled={busy}>
            {busy ? "…" : mode === "signin" ? "Sign in" : "Create account"}
          </Button>
        </form>

        <p className="mt-4 text-center text-xs text-stone-400">
          Access is invite-only — accounts work, but only member emails see data.
        </p>
      </Card>
    </div>
  );
}
