import { useState } from "react";
import { useSeasonEventMutations, useSeasonEvents } from "@/lib/hooks";
import { fmtTimeRange } from "@/lib/format";
import { EVENT_KINDS, type SeasonEvent, type SeasonEventKind } from "@/lib/types";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Field,
  Input,
  LinkOut,
  PageHeader,
  Select,
  Spinner,
  TextArea,
} from "@/components/ui";

const KIND_TONE: Record<SeasonEventKind, "red" | "amber" | "violet" | "blue" | "green" | "stone"> = {
  TRAINING: "red",
  EXPO: "red",
  PERFORMANCE: "violet",
  MEETING: "blue",
  DEADLINE: "amber",
  OTHER: "stone",
};

function toLocalInput(ts: string | null): string {
  if (!ts) return "";
  const d = new Date(ts);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function EventForm({
  initial,
  onDone,
}: {
  initial?: SeasonEvent;
  onDone: () => void;
}) {
  const { create, patch } = useSeasonEventMutations();
  const [form, setForm] = useState({
    title: initial?.title ?? "",
    kind: initial?.kind ?? ("OTHER" as SeasonEventKind),
    starts_at: toLocalInput(initial?.starts_at ?? null),
    ends_at: toLocalInput(initial?.ends_at ?? null),
    location: initial?.location ?? "",
    url: initial?.url ?? "",
    details: initial?.details ?? "",
  });
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm({ ...form, [k]: e.target.value });

  async function submit() {
    if (!form.title.trim()) return;
    const row = {
      title: form.title.trim(),
      kind: form.kind,
      starts_at: form.starts_at ? new Date(form.starts_at).toISOString() : null,
      ends_at: form.ends_at ? new Date(form.ends_at).toISOString() : null,
      location: form.location.trim() || null,
      url: form.url.trim() || null,
      details: form.details.trim() || null,
    };
    if (initial) await patch.mutateAsync({ id: initial.id, ...row });
    else await create.mutateAsync(row);
    onDone();
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Field label="Title" className="sm:col-span-2">
        <Input value={form.title} onChange={set("title")} autoFocus />
      </Field>
      <Field label="Kind">
        <Select value={form.kind} onChange={set("kind")}>
          {EVENT_KINDS.map((k) => (
            <option key={k.value} value={k.value}>
              {k.label}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Location">
        <Input value={form.location} onChange={set("location")} />
      </Field>
      <Field label="Starts">
        <Input type="datetime-local" value={form.starts_at} onChange={set("starts_at")} />
      </Field>
      <Field label="Ends">
        <Input type="datetime-local" value={form.ends_at} onChange={set("ends_at")} />
      </Field>
      <Field label="URL" className="sm:col-span-2">
        <Input value={form.url} onChange={set("url")} />
      </Field>
      <Field label="Details" className="sm:col-span-2">
        <TextArea value={form.details} onChange={set("details")} />
      </Field>
      <div className="flex gap-2 sm:col-span-2">
        <Button onClick={() => void submit()}>{initial ? "Save" : "Add event"}</Button>
        <Button variant="ghost" onClick={onDone}>
          Cancel
        </Button>
      </div>
    </div>
  );
}

function EventRow({ event }: { event: SeasonEvent }) {
  const { del } = useSeasonEventMutations();
  const [editing, setEditing] = useState(false);
  const past = event.ends_at
    ? new Date(event.ends_at).getTime() < Date.now()
    : event.starts_at
      ? new Date(event.starts_at).getTime() < Date.now() - 86_400_000
      : false;

  if (editing) {
    return (
      <Card>
        <EventForm initial={event} onDone={() => setEditing(false)} />
      </Card>
    );
  }

  return (
    <Card className={past ? "opacity-55" : undefined}>
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={KIND_TONE[event.kind]}>
          {EVENT_KINDS.find((k) => k.value === event.kind)?.label}
        </Badge>
        <span className="font-semibold">{event.title}</span>
        <div className="flex-1" />
        <Button size="sm" variant="ghost" onClick={() => setEditing(true)}>
          Edit
        </Button>
        <Button
          size="sm"
          variant="danger"
          onClick={() => {
            if (confirm(`Delete "${event.title}"?`)) void del.mutateAsync(event.id);
          }}
        >
          ✕
        </Button>
      </div>
      <div className="mt-1 text-sm text-stone-600 dark:text-stone-300">
        {fmtTimeRange(event.starts_at, event.ends_at)}
        {event.location && <> · {event.location}</>}
        {event.url && (
          <>
            {" · "}
            <LinkOut href={event.url}>link</LinkOut>
          </>
        )}
      </div>
      {event.details && (
        <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">{event.details}</p>
      )}
    </Card>
  );
}

export function Season() {
  const events = useSeasonEvents();
  const [adding, setAdding] = useState(false);

  return (
    <>
      <PageHeader
        title="Season"
        sub="Trainings, the Expo, performances, meetings, deadlines — the whole year at a glance."
        action={
          <Button onClick={() => setAdding(!adding)}>
            {adding ? "Close" : "+ New event"}
          </Button>
        }
      />
      {adding && (
        <Card className="mb-6">
          <EventForm onDone={() => setAdding(false)} />
        </Card>
      )}
      {events.isLoading ? (
        <Spinner />
      ) : (events.data ?? []).length === 0 ? (
        <EmptyState>No season events yet.</EmptyState>
      ) : (
        <div className="space-y-2">
          {(events.data ?? []).map((e) => (
            <EventRow key={e.id} event={e} />
          ))}
        </div>
      )}
    </>
  );
}
