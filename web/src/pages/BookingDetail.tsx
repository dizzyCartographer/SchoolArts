import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useBooking, useBookingMutations, useTasks } from "@/lib/hooks";
import { fmtDate, fmtMoney } from "@/lib/format";
import { BOOKING_STATUSES, type Booking, type BookingStatus } from "@/lib/types";
import { TaskCard, TaskForm } from "@/components/tasks";
import {
  Badge,
  Button,
  Card,
  Field,
  Input,
  LinkOut,
  PageHeader,
  Select,
  Spinner,
  TextArea,
} from "@/components/ui";

function EditForm({ booking }: { booking: Booking }) {
  const { patch, del } = useBookingMutations();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: booking.title,
    status: booking.status,
    event_date: booking.event_date ?? "",
    event_time: booking.event_time ?? "",
    location: booking.location ?? "",
    fee: booking.fee?.toString() ?? "",
    grant_amount: booking.grant_amount?.toString() ?? "",
    grant_notes: booking.grant_notes ?? "",
    notes: booking.notes ?? "",
  });
  const [saved, setSaved] = useState(false);
  useEffect(() => setSaved(false), [form]);

  async function save() {
    await patch.mutateAsync({
      id: booking.id,
      title: form.title,
      status: form.status as BookingStatus,
      event_date: form.event_date || null,
      event_time: form.event_time || null,
      location: form.location || null,
      fee: form.fee ? Number(form.fee) : null,
      grant_amount: form.grant_amount ? Number(form.grant_amount) : null,
      grant_notes: form.grant_notes || null,
      notes: form.notes || null,
    });
    setSaved(true);
  }

  const set = (k: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm({ ...form, [k]: e.target.value });

  return (
    <Card>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Title" className="sm:col-span-2">
          <Input value={form.title} onChange={set("title")} />
        </Field>
        <Field label="Status">
          <Select value={form.status} onChange={set("status")}>
            {BOOKING_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Event date">
          <Input type="date" value={form.event_date} onChange={set("event_date")} />
        </Field>
        <Field label="Time(s)">
          <Input
            value={form.event_time}
            onChange={set("event_time")}
            placeholder='e.g. "9:00 + 10:15 assemblies"'
          />
        </Field>
        <Field label="Location">
          <Input value={form.location} onChange={set("location")} />
        </Field>
        <Field label="Fee ($)">
          <Input type="number" value={form.fee} onChange={set("fee")} />
        </Field>
        <Field label="Grant amount ($)">
          <Input type="number" value={form.grant_amount} onChange={set("grant_amount")} />
        </Field>
        <Field label="Grant notes" className="sm:col-span-2">
          <Input
            value={form.grant_notes}
            onChange={set("grant_notes")}
            placeholder='e.g. "Performance grant, applied 9/15"'
          />
        </Field>
        <Field label="Notes" className="sm:col-span-2">
          <TextArea value={form.notes} onChange={set("notes")} rows={4} />
        </Field>
      </div>
      <div className="mt-4 flex items-center gap-2">
        <Button onClick={() => void save()} disabled={patch.isPending}>
          Save
        </Button>
        {saved && <Badge tone="green">saved</Badge>}
        <div className="flex-1" />
        <Button
          variant="danger"
          onClick={() => {
            if (confirm(`Delete booking "${booking.title}"?`)) {
              void del.mutateAsync(booking.id).then(() => navigate("/bookings"));
            }
          }}
        >
          Delete
        </Button>
      </div>
    </Card>
  );
}

export function BookingDetail() {
  const { id } = useParams<{ id: string }>();
  const booking = useBooking(id!);
  const tasks = useTasks();
  const [addingTask, setAddingTask] = useState(false);

  if (booking.isLoading) return <Spinner />;
  const b = booking.data;
  if (!b) {
    return (
      <div>
        Booking not found. <Link to="/bookings">Back</Link>
      </div>
    );
  }

  const linkedTasks = (tasks.data ?? []).filter((t) => t.booking_id === b.id);
  const contractRelevant =
    b.contract_due_date &&
    !["EXECUTED", "SCHEDULED", "COMPLETED", "PAID", "CANCELLED"].includes(b.status);

  return (
    <>
      <PageHeader
        title={b.title}
        sub={b.program?.artist?.name}
        action={<Link to="/bookings" className="text-sm text-violet-700 dark:text-violet-400">← all bookings</Link>}
      />

      {contractRelevant && (
        <div className="mb-4 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm dark:border-amber-800 dark:bg-amber-950/40">
          ⚠️ <b>Contract + payment due to UAC by {fmtDate(b.contract_due_date)}</b>{" "}
          (2 weeks before the event) — signatures needed: artist, principal, PTA
          president. Late = grant forfeited.
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-4">
          <EditForm booking={b} />
          {b.program && (
            <Card>
              <div className="mb-1 text-xs font-bold tracking-widest text-stone-500 uppercase">
                Program
              </div>
              <div className="text-sm font-semibold">{b.program.title}</div>
              {b.program.price_notes && (
                <p className="mt-1 text-sm text-stone-600 dark:text-stone-300">
                  {b.program.price_notes}
                </p>
              )}
              {b.program.tech_needs && (
                <p className="mt-1 text-sm text-stone-500">Tech: {b.program.tech_needs}</p>
              )}
              {b.program.directory_url && (
                <div className="mt-2 text-sm">
                  <LinkOut href={b.program.directory_url}>UAC directory page</LinkOut>
                </div>
              )}
            </Card>
          )}
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-xs font-bold tracking-widest text-stone-500 uppercase">
              Tasks for this booking · {linkedTasks.length}
            </h2>
            <Button size="sm" variant="ghost" onClick={() => setAddingTask(!addingTask)}>
              {addingTask ? "Close" : "+ Task"}
            </Button>
          </div>
          {addingTask && (
            <Card className="mb-3">
              <TaskForm bookingId={b.id} onDone={() => setAddingTask(false)} />
            </Card>
          )}
          <div className="space-y-2">
            {linkedTasks.map((t) => (
              <TaskCard key={t.id} task={t} showBooking={false} />
            ))}
            {linkedTasks.length === 0 && !addingTask && (
              <p className="text-sm text-stone-500">
                No tasks yet — fee so far {fmtMoney(b.fee)}.
              </p>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
