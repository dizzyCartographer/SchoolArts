import { Link } from "react-router";
import { useSeasonEvents, useTasks, useBookings } from "@/lib/hooks";
import { fmtTimeRange } from "@/lib/format";
import { BOOKING_STATUSES } from "@/lib/types";
import { TaskGroup, useGroupedTasks } from "@/components/tasks";
import { Badge, Card, EmptyState, LinkOut, PageHeader, Spinner } from "@/components/ui";

const MANDATORY = new Set(["TRAINING", "EXPO"]);
const DAY_MS = 86_400_000;

function UrgentBanner() {
  const events = useSeasonEvents();
  const now = Date.now();
  const next = (events.data ?? [])
    .filter((e) => MANDATORY.has(e.kind) && e.starts_at)
    .filter((e) => {
      const t = new Date(e.starts_at!).getTime();
      return t > now - 6 * 3600_000 && t < now + 14 * DAY_MS;
    })
    .sort((a, b) => a.starts_at!.localeCompare(b.starts_at!));

  if (next.length === 0) return null;
  return (
    <div className="mb-6 space-y-2">
      {next.map((e) => {
        const days = Math.ceil((new Date(e.starts_at!).getTime() - now) / DAY_MS);
        return (
          <div
            key={e.id}
            className="rounded-xl border border-amber-300 bg-gradient-to-r from-amber-50 to-violet-50 p-4 shadow-sm dark:border-amber-700 dark:from-amber-950/40 dark:to-violet-950/40"
          >
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="red">
                {days <= 0 ? "TODAY" : days === 1 ? "TOMORROW" : `IN ${days} DAYS`}
              </Badge>
              <span className="font-bold">{e.title}</span>
            </div>
            <div className="mt-1 text-sm text-stone-600 dark:text-stone-300">
              {fmtTimeRange(e.starts_at, e.ends_at)}
              {e.location && <> · {e.location}</>}
              {e.url && (
                <>
                  {" · "}
                  <LinkOut href={e.url}>open</LinkOut>
                </>
              )}
            </div>
            {e.details && (
              <div className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                {e.details}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function Pipeline() {
  const bookings = useBookings();
  const counts = new Map<string, number>();
  for (const b of bookings.data ?? []) {
    counts.set(b.status, (counts.get(b.status) ?? 0) + 1);
  }
  if ((bookings.data ?? []).length === 0) return null;
  return (
    <Card className="mb-6">
      <div className="mb-2 text-xs font-bold tracking-widest text-stone-500 uppercase">
        Booking pipeline
      </div>
      <div className="flex flex-wrap gap-2">
        {BOOKING_STATUSES.filter((s) => counts.get(s.value)).map((s) => (
          <Link key={s.value} to="/bookings">
            <Badge tone={s.value === "CANCELLED" ? "stone" : "violet"}>
              {s.label}: {counts.get(s.value)}
            </Badge>
          </Link>
        ))}
      </div>
    </Card>
  );
}

function UpcomingEvents() {
  const events = useSeasonEvents();
  const upcoming = (events.data ?? [])
    .filter((e) => e.starts_at && new Date(e.starts_at).getTime() > Date.now() - 6 * 3600_000)
    .slice(0, 5);
  if (upcoming.length === 0) return null;
  return (
    <Card>
      <div className="mb-2 flex items-baseline justify-between">
        <div className="text-xs font-bold tracking-widest text-stone-500 uppercase">
          Coming up
        </div>
        <Link to="/season" className="text-xs font-medium text-violet-700 dark:text-violet-400">
          full season →
        </Link>
      </div>
      <ul className="space-y-2 text-sm">
        {upcoming.map((e) => (
          <li key={e.id} className="flex flex-wrap items-baseline gap-x-2">
            <span className="font-medium">{e.title}</span>
            <span className="text-xs text-stone-500">
              {fmtTimeRange(e.starts_at, e.ends_at)}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function Today() {
  const tasks = useTasks();
  const groups = useGroupedTasks(tasks.data);

  return (
    <>
      <PageHeader
        title="Today"
        sub="What needs attention, with everything you need to do it."
      />
      <UrgentBanner />
      {tasks.isLoading ? (
        <Spinner />
      ) : (
        <>
          <TaskGroup title="Overdue" tasks={groups.overdue} tone="red" />
          <TaskGroup title="Due today" tasks={groups.today} tone="red" />
          <TaskGroup
            title="Coming up"
            tasks={groups.upcoming.filter(
              (t) => t.due_date && new Date(t.due_date).getTime() < Date.now() + 14 * DAY_MS
            )}
            tone="amber"
          />
          {groups.overdue.length + groups.today.length === 0 &&
            groups.upcoming.length === 0 && (
              <EmptyState>
                Nothing due. Add tasks on the{" "}
                <Link to="/tasks" className="font-medium text-violet-700">
                  Tasks
                </Link>{" "}
                page.
              </EmptyState>
            )}
        </>
      )}
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <UpcomingEvents />
        <div>
          <Pipeline />
        </div>
      </div>
    </>
  );
}
