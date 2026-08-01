import { useState } from "react";
import { usePeople, usePersonMutations } from "@/lib/hooks";
import { PERSON_ROLES, type Person, type PersonRole } from "@/lib/types";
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

const ROLE_TONE: Record<PersonRole, "violet" | "amber" | "green" | "blue" | "stone" | "red"> = {
  PRINCIPAL: "amber",
  PTA_PRESIDENT: "amber",
  TREASURER: "amber",
  COCHAIR: "violet",
  TEACHER: "blue",
  UAC_ADMIN: "green",
  ARTIST_CONTACT: "blue",
  OTHER: "stone",
};

function PersonForm({
  initial,
  onDone,
}: {
  initial?: Person;
  onDone: () => void;
}) {
  const { create, patch } = usePersonMutations();
  const [form, setForm] = useState({
    name: initial?.name ?? "",
    role: initial?.role ?? ("OTHER" as PersonRole),
    email: initial?.email ?? "",
    phone: initial?.phone ?? "",
    organization: initial?.organization ?? "",
    notes: initial?.notes ?? "",
  });
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm({ ...form, [k]: e.target.value });

  async function submit() {
    if (!form.name.trim()) return;
    const row = {
      name: form.name.trim(),
      role: form.role,
      email: form.email.trim() || null,
      phone: form.phone.trim() || null,
      organization: form.organization.trim() || null,
      notes: form.notes.trim() || null,
    };
    if (initial) await patch.mutateAsync({ id: initial.id, ...row });
    else await create.mutateAsync(row);
    onDone();
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Field label="Name">
        <Input value={form.name} onChange={set("name")} autoFocus />
      </Field>
      <Field label="Role">
        <Select value={form.role} onChange={set("role")}>
          {PERSON_ROLES.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Email">
        <Input type="email" value={form.email} onChange={set("email")} />
      </Field>
      <Field label="Phone">
        <Input value={form.phone} onChange={set("phone")} />
      </Field>
      <Field label="Organization" className="sm:col-span-2">
        <Input value={form.organization} onChange={set("organization")} />
      </Field>
      <Field label="Notes" className="sm:col-span-2">
        <TextArea value={form.notes} onChange={set("notes")} />
      </Field>
      <div className="flex gap-2 sm:col-span-2">
        <Button onClick={() => void submit()}>{initial ? "Save" : "Add person"}</Button>
        <Button variant="ghost" onClick={onDone}>
          Cancel
        </Button>
      </div>
    </div>
  );
}

function PersonRow({ person }: { person: Person }) {
  const { del } = usePersonMutations();
  const [editing, setEditing] = useState(false);

  if (editing) {
    return (
      <Card>
        <PersonForm initial={person} onDone={() => setEditing(false)} />
      </Card>
    );
  }

  return (
    <Card className="flex flex-wrap items-center gap-x-4 gap-y-1">
      <div className="min-w-40">
        <div className="font-semibold">{person.name}</div>
        {person.organization && (
          <div className="text-xs text-stone-500">{person.organization}</div>
        )}
      </div>
      <Badge tone={ROLE_TONE[person.role]}>
        {PERSON_ROLES.find((r) => r.value === person.role)?.label}
      </Badge>
      <div className="flex-1 text-sm text-stone-600 dark:text-stone-300">
        {person.email && (
          <a href={`mailto:${person.email}`} className="text-violet-700 dark:text-violet-400">
            {person.email}
          </a>
        )}
        {person.phone && <span className="ml-3">{person.phone}</span>}
        {person.notes && (
          <div className="text-xs text-stone-500">{person.notes}</div>
        )}
      </div>
      <div className="flex gap-1">
        <Button size="sm" variant="ghost" onClick={() => setEditing(true)}>
          Edit
        </Button>
        <Button
          size="sm"
          variant="danger"
          onClick={() => {
            if (confirm(`Delete ${person.name}?`)) void del.mutateAsync(person.id);
          }}
        >
          ✕
        </Button>
      </div>
    </Card>
  );
}

export function People() {
  const people = usePeople();
  const [adding, setAdding] = useState(false);

  return (
    <>
      <PageHeader
        title="People"
        sub="The whole cast: school, PTA, UAC, artist contacts."
        action={
          <Button onClick={() => setAdding(!adding)}>
            {adding ? "Close" : "+ New person"}
          </Button>
        }
      />
      {adding && (
        <Card className="mb-6">
          <PersonForm onDone={() => setAdding(false)} />
        </Card>
      )}
      {people.isLoading ? (
        <Spinner />
      ) : (people.data ?? []).length === 0 ? (
        <EmptyState>No people yet.</EmptyState>
      ) : (
        <div className="space-y-2">
          {(people.data ?? []).map((p) => (
            <PersonRow key={p.id} person={p} />
          ))}
        </div>
      )}
    </>
  );
}
