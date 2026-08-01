// Date/formatting helpers. All display in the school's timezone semantics —
// due_date is a plain DATE, season events are timestamptz rendered locally.

const DAY_MS = 86_400_000;

/** Today as YYYY-MM-DD in local time. */
export function todayISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Parse a YYYY-MM-DD date as local midnight (avoids UTC off-by-one). */
export function parseDate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function fmtDate(iso: string | null): string {
  if (!iso) return "";
  return parseDate(iso).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function fmtDateTime(ts: string | null): string {
  if (!ts) return "";
  return new Date(ts).toLocaleString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function fmtTimeRange(start: string | null, end: string | null): string {
  if (!start) return "";
  const s = new Date(start);
  const opts: Intl.DateTimeFormatOptions = { hour: "numeric", minute: "2-digit" };
  const day = s.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
  const t1 = s.toLocaleTimeString("en-US", opts);
  if (!end) return `${day}, ${t1}`;
  const e = new Date(end);
  const sameDay = s.toDateString() === e.toDateString();
  return sameDay
    ? `${day}, ${t1}–${e.toLocaleTimeString("en-US", opts)}`
    : `${day} ${t1} → ${e.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`;
}

/** Days from today to the given date (negative = past). */
export function daysUntil(iso: string): number {
  return Math.round(
    (parseDate(iso).getTime() - parseDate(todayISO()).getTime()) / DAY_MS
  );
}

/** Human chip for a due date: "Overdue 3d", "Today", "Tomorrow", "In 5d". */
export function dueChip(iso: string): { label: string; tone: "danger" | "warn" | "ok" } {
  const n = daysUntil(iso);
  if (n < 0) return { label: `Overdue ${-n}d`, tone: "danger" };
  if (n === 0) return { label: "Today", tone: "danger" };
  if (n === 1) return { label: "Tomorrow", tone: "warn" };
  if (n <= 7) return { label: `In ${n}d`, tone: "warn" };
  return { label: fmtDate(iso), tone: "ok" };
}

export function fmtMoney(n: number | null): string {
  if (n == null) return "";
  return n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
}

/** Gmail compose deep link — Maria reviews and hits send herself. */
export function gmailCompose(opts: {
  to?: string;
  cc?: string;
  subject?: string;
  body?: string;
}): string {
  const p = new URLSearchParams({ view: "cm", fs: "1" });
  if (opts.to) p.set("to", opts.to);
  if (opts.cc) p.set("cc", opts.cc);
  if (opts.subject) p.set("su", opts.subject);
  if (opts.body) p.set("body", opts.body);
  return `https://mail.google.com/mail/?${p.toString()}`;
}
