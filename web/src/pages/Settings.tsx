import { useEffect, useState } from "react";
import { useSettings, useSettingsMutation } from "@/lib/hooks";
import { select } from "@/lib/pg";
import { useQuery } from "@tanstack/react-query";
import {
  Badge,
  Button,
  Card,
  Field,
  Input,
  PageHeader,
  Spinner,
  TextArea,
} from "@/components/ui";

function Members() {
  const members = useQuery({
    queryKey: ["allowed_emails"],
    queryFn: () =>
      select<{ email: string; note: string | null }>(
        "allowed_emails?select=email,note&order=email.asc"
      ),
  });
  return (
    <Card>
      <div className="mb-2 text-xs font-bold tracking-widest text-stone-500 uppercase">
        Who can see this workspace
      </div>
      <div className="space-y-1 text-sm">
        {(members.data ?? []).map((m) => (
          <div key={m.email}>
            <Badge tone="violet">{m.email}</Badge>
            {m.note && <span className="ml-2 text-xs text-stone-500">{m.note}</span>}
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs text-stone-500">
        Anyone can create an account, but only these emails see data (enforced by
        the database). Adding someone = one row in <code>allowed_emails</code> —
        ask Claude in the SchoolArts repo.
      </p>
    </Card>
  );
}

export function Settings() {
  const settings = useSettings();
  const save = useSettingsMutation();
  const [form, setForm] = useState({
    school_year: "",
    budget: "",
    blackout_notes: "",
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (settings.data) {
      setForm({
        school_year: settings.data.school_year,
        budget: settings.data.budget?.toString() ?? "",
        blackout_notes: settings.data.blackout_notes ?? "",
      });
    }
  }, [settings.data]);

  if (settings.isLoading) return <Spinner />;

  return (
    <>
      <PageHeader title="Settings" sub="Season basics + who has access." />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <div className="grid gap-3">
            <Field label="School year">
              <Input
                value={form.school_year}
                onChange={(e) => {
                  setSaved(false);
                  setForm({ ...form, school_year: e.target.value });
                }}
              />
            </Field>
            <Field label="Cultural arts budget ($)">
              <Input
                type="number"
                value={form.budget}
                placeholder="e.g. 3000 — confirm with treasurer"
                onChange={(e) => {
                  setSaved(false);
                  setForm({ ...form, budget: e.target.value });
                }}
              />
            </Field>
            <Field label="Blackout dates / scheduling preferences">
              <TextArea
                value={form.blackout_notes}
                placeholder="Testing windows, breaks, assembly-free weeks…"
                onChange={(e) => {
                  setSaved(false);
                  setForm({ ...form, blackout_notes: e.target.value });
                }}
              />
            </Field>
            <div className="flex items-center gap-2">
              <Button
                onClick={() =>
                  void save
                    .mutateAsync({
                      school_year: form.school_year,
                      budget: form.budget ? Number(form.budget) : null,
                      blackout_notes: form.blackout_notes || null,
                    })
                    .then(() => setSaved(true))
                }
                disabled={save.isPending}
              >
                Save
              </Button>
              {saved && <Badge tone="green">saved</Badge>}
            </div>
          </div>
        </Card>
        <Members />
      </div>
    </>
  );
}
