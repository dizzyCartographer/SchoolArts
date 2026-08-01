import { NavLink, Navigate, Outlet } from "react-router";
import { useAuth } from "@/lib/auth-context";
import { useMembership, useSettings } from "@/lib/hooks";
import { Button, Spinner, cls } from "./ui";

const NAV = [
  { to: "/", label: "Today", icon: "☀️" },
  { to: "/tasks", label: "Tasks", icon: "✅" },
  { to: "/bookings", label: "Bookings", icon: "🎭" },
  { to: "/artists", label: "Artists", icon: "🎨" },
  { to: "/people", label: "People", icon: "👥" },
  { to: "/season", label: "Season", icon: "🗓️" },
  { to: "/settings", label: "Settings", icon: "⚙️" },
];

function NotMember() {
  const { userEmail, signOut } = useAuth();
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <div className="text-4xl">🔒</div>
      <h1 className="text-xl font-bold">Almost there</h1>
      <p className="max-w-sm text-sm text-stone-500 dark:text-stone-400">
        You're signed in as <b>{userEmail}</b>, but that address isn't on the
        member list for this workspace. Ask Maria to add it, then sign in again.
      </p>
      <Button variant="ghost" onClick={() => void signOut()}>
        Sign out
      </Button>
    </div>
  );
}

export function Shell() {
  const { isLoading, isSignedIn, userName, signOut } = useAuth();
  const membership = useMembership(isSignedIn);
  const settings = useSettings();

  if (isLoading) return <Spinner label="Waking up…" />;
  if (!isSignedIn) return <Navigate to="/signin" replace />;
  if (membership.isLoading) return <Spinner label="Checking membership…" />;
  if (membership.isError || (membership.data && membership.data.length === 0)) {
    return <NotMember />;
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col md:flex-row">
      {/* Sidebar (desktop) / top bar (mobile) */}
      <aside className="shrink-0 border-b border-stone-200 bg-white/70 backdrop-blur md:min-h-screen md:w-52 md:border-r md:border-b-0 dark:border-stone-800 dark:bg-stone-900/60">
        <div className="flex items-center justify-between px-4 py-4 md:block">
          <div>
            <div className="text-lg font-black tracking-tight">
              🎨 SchoolArts
            </div>
            <div className="text-xs text-stone-500 dark:text-stone-400">
              FVMS Cultural Arts · {settings.data?.school_year ?? "2026-27"}
            </div>
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-2 pb-2 md:flex-col md:pb-4">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.to === "/"}
              className={({ isActive }) =>
                cls(
                  "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap",
                  isActive
                    ? "bg-violet-100 text-violet-900 dark:bg-violet-950 dark:text-violet-200"
                    : "text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800"
                )
              }
            >
              <span aria-hidden>{n.icon}</span>
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="hidden px-4 pb-4 md:block">
          <div className="mb-1 truncate text-xs text-stone-500">{userName}</div>
          <Button size="sm" variant="ghost" onClick={() => void signOut()}>
            Sign out
          </Button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-4 md:p-8">
        <Outlet />
      </main>
    </div>
  );
}
