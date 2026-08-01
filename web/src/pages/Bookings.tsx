import { useState } from "react";
import { Link } from "react-router";
import { useArtists, useBookingMutations, useBookings } from "@/lib/hooks";
import { dueChip, fmtDate, fmtMoney } from "@/lib/format";
import { BOOKING_STATUSES, type BookingStatus } from "@/lib/types";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Field,
  Input,
  PageHeader,
  Select,
  Spinner,
  TextArea,
} from "@/components/ui";

const STATUS_TONE: Record<string, "stone" | "violet" | "amber" | "green" | "red" | "blue"> = {
  IDEA: "stone",
  SHORTLISTED: "blue",
  INQUIRY_SENT: "amber",
  DATE_HELD: "amber",
  GRANT_APPLIED: "amber",
  AWARDED: "violet",
  CONTRACT_OUT: "violet",
  SUBMITTED_TO_UAC: "violet",
  EXECUTED: "green",
  SCHEDULED: "green",
  COMPLETED: "green",
  PAID: "green",
  CANCELLED: "red",
};

export function statusBadge(status: BookingStatus) {
  const label = BOOKING_STATUSES.find((s) => s.value === status)?.label ?? status;
  return <Badge tone={STATUS_TONE[status] ?? "stone"}>{label}</Badge>;
}

function NewBookingForm({ onDone }: { onDone: () => void }) {
  const artists = useArtists();
  const { create } = useBookingMutations();
  const [title, setTitle] = useState("");
  const [programId, setProgramId] = useState("");
  const [status, setStatus] = useState<BookingStatus>("IDEA");
  const [eventDate, setEventDate] = useState("");
  const [fee, setFee] = useState("");
  const [notes, setNotes] = useState("");

  const programs = (artists.data ?? []).flatMap((a) =>
    (a.programs ?? []).map((p) => ({ ...p, artistName: a.name }))
  );

  async function submit() {
    if (!title.trim()) return;
    await create.mutateAsync({
      title: title.trim(),
      program_id: programId || null,
      status,
      event_date: eventDate || null,
      fee: fee ? Number(fee) : null,
      notes: notes.trim() || null,
    });
    onDone();
  }

  return (
    <Card className="mb-6">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Title" className="sm:col-span-2">
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder='e.g. "Living Rhythms — 6th grade assembly"'
            autoFocus
          />
        </Field>
        <Field label="Program">
          <Select value={programId} onChange={(e) => setProgramId(e.target.value)}>
            <option value="">— none yet —</option>
            {programs.map((p) => (
              <option key={p.id} value={p.id}>
                {p.artistName} — {p.title}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Status">
          <Select
            value={status}
            onChange={(e) => setStatus(e.target.value as BookingStatus)}
          >
            {BOOKING_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Event date">
          <Input
            type="date"
            value={eventDate}
            onChange={(e) => setEventDate(e.target.value)}
          />
        </Field>
        <Field label="Fee ($)">
          <Input
            type="number"
            value={fee}
            onChange={(e) => setFee(e.target.value)}
          />
        </Field>
        <Field label="Notes" className="sm:col-span-2">
          <TextArea value={notes} onChange={(e) => setNotes(e.target.value)} />
        </Field>
        <div className="flex gap-2 sm:col-span-2">
          <Button onClick={() => void submit()} disabled={create.isPending}>
            Add booking
          </Button>
          <Button variant="ghost" onClick={onDone}>
            Cancel
          </Button>
        </div>
      </div>
    </Card>
  );
}

export function Bookings() {
  const bookings = useBookings();
  const [adding, setAdding] = useState(false);

  const order = BOOKING_STATUSES.map((s) => s.value);
  const sorted = [...(bookings.data ?? [])].sort(
    (a, b) => order.indexOf(a.status) - order.indexOf(b.status)
  );

  return (
    <>
      <PageHeader
        title="Bookings"
        sub="Idea → grant → contract → show → paid. Contracts + payment are due to UAC 2 weeks before the event."
        action={
          <Button onClick={() => setAdding(!adding)}>
            {adding ? "Close" : "+ New booking"}
          </Button>
        }
      />
      {adding && <NewBookingForm onDone={() => setAdding(false)} />}
      {bookings.isLoading ? (
        <Spinner />
      ) : sorted.length === 0 ? (
        <EmptyState>
          No bookings yet. Shortlist artists at the Expo, then add them here.
        </EmptyState>
      ) : (
        <div className="space-y-2">
          {sorted.map((b) => {
            const contractChip =
              b.contract_due_date &&
              !["EXECUTED", "SCHEDULED", "COMPLETED", "PAID", "CANCELLED"].includes(b.status)
                ? dueChip(b.contract_due_date)
                : null;
            return (
              <Link
                key={b.id}
                to={`/bookings/${b.id}`}
                className="block rounded-xl border border-stone-200 bg-white p-4 shadow-sm transition-colors hover:border-violet-300 dark:border-stone-800 dark:bg-stone-900 dark:hover:border-violet-700"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold">{b.title}</span>
                  {statusBadge(b.status)}
                  {contractChip && (
                    <Badge tone={contractChip.tone === "danger" ? "red" : "amber"}>
                      contract {contractChip.label.toLowerCase()}
                    </Badge>
                  )}
                </div>
                <div className="mt-1 text-sm text-stone-500 dark:text-stone-400">
                  {b.program?.artist?.name && <>{b.program.artist.name} · </>}
                  {b.event_date ? `Event ${fmtDate(b.event_date)}` : "No date yet"}
                  {b.fee != null && <> · {fmtMoney(b.fee)}</>}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}
