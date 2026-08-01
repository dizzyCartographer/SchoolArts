import { useMemo, useState } from "react";
import { Link } from "react-router";
import { dueChip, fmtDate, gmailCompose, todayISO } from "@/lib/format";
import { usePeople, useBookings, useTaskMutations } from "@/lib/hooks";
import type { Task, TaskComponents } from "@/lib/types";
import { Badge, Button, Field, Input, LinkOut, Select, TextArea, cls } from "./ui";

// ---------------------------------------------------------------- TaskForm

export function TaskForm({
  initial,
  bookingId,
  onDone,
}: {
  initial?: Task;
  bookingId?: string;
  onDone: () => void;
}) {
  const { create, patch } = useTaskMutations();
  const bookings = useBookings();
  const [title, setTitle] = useState(initial?.title ?? "");
  const [due, setDue] = useState(initial?.due_date ?? "");
  const [assignee, setAssignee] = useState(initial?.assignee ?? "");
  const [details, setDetails] = useState(initial?.details ?? "");
  const [linkedBooking, setLinkedBooking] = useState(
    initial?.booking_id ?? bookingId ?? ""
  );

  async function submit() {
    if (!title.trim()) return;
    const row = {
      title: title.trim(),
      due_date: due || null,
      assignee: assignee.trim() || null,
      details: details.trim() || null,
      booking_id: linkedBooking || null,
    };
    if (initial) await patch.mutateAsync({ id: initial.id, ...row });
    else await create.mutateAsync(row);
    onDone();
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Field label="Task" className="sm:col-span-2">
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What needs doing?"
          autoFocus
        />
      </Field>
      <Field label="Due">
        <Input type="date" value={due} onChange={(e) => setDue(e.target.value)} />
      </Field>
      <Field label="Assignee">
        <Input
          value={assignee}
          onChange={(e) => setAssignee(e.target.value)}
          placeholder="Maria / Saima"
        />
      </Field>
      <Field label="Booking" className="sm:col-span-2">
        <Select
          value={linkedBooking}
          onChange={(e) => setLinkedBooking(e.target.value)}
        >
          <option value="">— none —</option>
          {(bookings.data ?? []).map((b) => (
            <option key={b.id} value={b.id}>
              {b.title}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Details" className="sm:col-span-2">
        <TextArea value={details} onChange={(e) => setDetails(e.target.value)} />
      </Field>
      <div className="flex gap-2 sm:col-span-2">
        <Button onClick={() => void submit()} disabled={create.isPending || patch.isPending}>
          {initial ? "Save" : "Add task"}
        </Button>
        <Button variant="ghost" onClick={onDone}>
          Cancel
        </Button>
      </div>
    </div>
  );
}

// ------------------------------------------------------------- components

function Components({ task }: { task: Task }) {
  const c: TaskComponents = task.components ?? {};
  const people = usePeople();
  const { patch } = useTaskMutations();
  const contacts = (c.contact_ids ?? [])
    .map((id) => people.data?.find((p) => p.id === id))
    .filter(Boolean);

  function toggleChecklist(i: number) {
    const checklist = (c.checklist ?? []).map((item, j) =>
      j === i ? { ...item, done: !item.done } : item
    );
    void patch.mutateAsync({ id: task.id, components: { ...c, checklist } });
  }

  const hasAny =
    (c.links?.length ?? 0) > 0 ||
    (c.checklist?.length ?? 0) > 0 ||
    !!c.email ||
    contacts.length > 0;
  if (!hasAny) return null;

  return (
    <div className="mt-3 space-y-3 border-t border-stone-200 pt-3 dark:border-stone-800">
      {contacts.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {contacts.map((p) => (
            <span
              key={p!.id}
              className="rounded-full bg-stone-100 px-2.5 py-1 text-xs dark:bg-stone-800"
            >
              <b>{p!.name}</b>
              {p!.email && (
                <>
                  {" · "}
                  <a className="text-violet-700 dark:text-violet-400" href={`mailto:${p!.email}`}>
                    {p!.email}
                  </a>
                </>
              )}
            </span>
          ))}
        </div>
      )}

      {c.checklist && c.checklist.length > 0 && (
        <ul className="space-y-1">
          {c.checklist.map((item, i) => (
            <li key={i}>
              <label className="flex cursor-pointer items-start gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={item.done}
                  onChange={() => toggleChecklist(i)}
                  className="mt-0.5 accent-violet-600"
                />
                <span className={cls(item.done && "text-stone-400 line-through")}>
                  {item.text}
                </span>
              </label>
            </li>
          ))}
        </ul>
      )}

      {c.links && c.links.length > 0 && (
        <div className="flex flex-wrap gap-3 text-sm">
          {c.links.map((l) => (
            <LinkOut key={l.url} href={l.url}>
              {l.label}
            </LinkOut>
          ))}
        </div>
      )}

      {c.email && (
        <div className="rounded-lg bg-stone-50 p-3 text-sm dark:bg-stone-800/60">
          <div className="mb-1 text-xs text-stone-500">
            Draft ready → <b>{c.email.to}</b>
            {c.email.subject && <> · “{c.email.subject}”</>}
          </div>
          {c.email.body && (
            <pre className="mb-2 max-h-36 overflow-y-auto font-sans text-xs whitespace-pre-wrap text-stone-600 dark:text-stone-300">
              {c.email.body}
            </pre>
          )}
          <div className="flex gap-2">
            <Button
              size="sm"
              onClick={() => window.open(gmailCompose(c.email!), "_blank")}
            >
              ✉️ Open in Gmail
            </Button>
            {c.email.body && (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => void navigator.clipboard.writeText(c.email!.body!)}
              >
                Copy body
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- TaskCard

export function TaskCard({ task, showBooking = true }: { task: Task; showBooking?: boolean }) {
  const { patch, del } = useTaskMutations();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const done = task.status === "DONE";
  const chip = task.due_date && !done ? dueChip(task.due_date) : null;

  return (
    <div
      className={cls(
        "rounded-xl border bg-white p-3 shadow-sm transition-colors dark:bg-stone-900",
        chip?.tone === "danger"
          ? "border-red-300 dark:border-red-900"
          : "border-stone-200 dark:border-stone-800",
        done && "opacity-60"
      )}
    >
      <div className="flex items-start gap-3">
        <input
          type="checkbox"
          checked={done}
          onChange={() =>
            void patch.mutateAsync({
              id: task.id,
              status: done ? "TODO" : "DONE",
            })
          }
          className="mt-1 size-4 accent-violet-600"
          aria-label={done ? "Mark not done" : "Mark done"}
        />
        <button
          className="min-w-0 flex-1 cursor-pointer text-left"
          onClick={() => setOpen(!open)}
        >
          <div className={cls("text-sm font-semibold", done && "line-through")}>
            {task.title}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            {chip && (
              <Badge tone={chip.tone === "danger" ? "red" : chip.tone === "warn" ? "amber" : "stone"}>
                {chip.label}
              </Badge>
            )}
            {done && task.due_date && <Badge tone="green">done</Badge>}
            {task.assignee && <Badge tone="blue">{task.assignee}</Badge>}
            {showBooking && task.booking && (
              <Link
                to={`/bookings/${task.booking.id}`}
                className="text-xs font-medium text-violet-700 hover:underline dark:text-violet-400"
                onClick={(e) => e.stopPropagation()}
              >
                {task.booking.title}
              </Link>
            )}
          </div>
        </button>
        <span className="text-xs text-stone-400">{open ? "▾" : "▸"}</span>
      </div>

      {open && !editing && (
        <div className="mt-2 pl-7">
          {task.details && (
            <p className="text-sm whitespace-pre-wrap text-stone-600 dark:text-stone-300">
              {task.details}
            </p>
          )}
          <Components task={task} />
          <div className="mt-3 flex gap-2">
            <Button size="sm" variant="ghost" onClick={() => setEditing(true)}>
              Edit
            </Button>
            <Button
              size="sm"
              variant="danger"
              onClick={() => {
                if (confirm(`Delete task "${task.title}"?`))
                  void del.mutateAsync(task.id);
              }}
            >
              Delete
            </Button>
          </div>
        </div>
      )}

      {open && editing && (
        <div className="mt-3 pl-7">
          <TaskForm initial={task} onDone={() => setEditing(false)} />
        </div>
      )}
    </div>
  );
}

// ------------------------------------------------------------- grouping

export function groupTasks(tasks: Task[]) {
  const today = todayISO();
  const open = tasks.filter((t) => t.status !== "DONE");
  const done = tasks.filter((t) => t.status === "DONE");
  return {
    overdue: open.filter((t) => t.due_date && t.due_date < today),
    today: open.filter((t) => t.due_date === today),
    upcoming: open.filter((t) => t.due_date && t.due_date > today),
    unscheduled: open.filter((t) => !t.due_date),
    done,
  };
}

export function TaskGroup({
  title,
  tasks,
  tone,
  showBooking = true,
}: {
  title: string;
  tasks: Task[];
  tone?: "red" | "amber" | "stone";
  showBooking?: boolean;
}) {
  if (tasks.length === 0) return null;
  return (
    <section className="mb-6">
      <h2
        className={cls(
          "mb-2 text-xs font-bold tracking-widest uppercase",
          tone === "red"
            ? "text-red-600 dark:text-red-400"
            : tone === "amber"
              ? "text-amber-600 dark:text-amber-400"
              : "text-stone-500"
        )}
      >
        {title} · {tasks.length}
      </h2>
      <div className="space-y-2">
        {tasks.map((t) => (
          <TaskCard key={t.id} task={t} showBooking={showBooking} />
        ))}
      </div>
    </section>
  );
}

export function useGroupedTasks(tasks: Task[] | undefined) {
  return useMemo(() => groupTasks(tasks ?? []), [tasks]);
}

export { fmtDate };
