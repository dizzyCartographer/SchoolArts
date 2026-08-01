import { useState } from "react";
import { useArtistMutations, useArtists } from "@/lib/hooks";
import { PROGRAM_TYPES, type Artist, type ProgramType } from "@/lib/types";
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

function ProgramAdder({ artistId, onDone }: { artistId: string; onDone: () => void }) {
  const { createProgram } = useArtistMutations();
  const [title, setTitle] = useState("");
  const [type, setType] = useState<ProgramType>("PERFORMANCE");
  const [price, setPrice] = useState("");
  const [url, setUrl] = useState("");

  async function submit() {
    if (!title.trim()) return;
    await createProgram.mutateAsync({
      artist_id: artistId,
      title: title.trim(),
      program_type: type,
      price_notes: price.trim() || null,
      directory_url: url.trim() || null,
    });
    onDone();
  }

  return (
    <div className="mt-3 grid gap-2 rounded-lg bg-stone-50 p-3 sm:grid-cols-2 dark:bg-stone-800/60">
      <Field label="Program title" className="sm:col-span-2">
        <Input value={title} onChange={(e) => setTitle(e.target.value)} autoFocus />
      </Field>
      <Field label="Type">
        <Select value={type} onChange={(e) => setType(e.target.value as ProgramType)}>
          {PROGRAM_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Pricing notes">
        <Input value={price} onChange={(e) => setPrice(e.target.value)} />
      </Field>
      <Field label="Directory URL" className="sm:col-span-2">
        <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://unitedarts.org/artist-directory/…" />
      </Field>
      <div className="flex gap-2 sm:col-span-2">
        <Button size="sm" onClick={() => void submit()}>
          Add program
        </Button>
        <Button size="sm" variant="ghost" onClick={onDone}>
          Cancel
        </Button>
      </div>
    </div>
  );
}

function ArtistCard({ artist }: { artist: Artist }) {
  const { del, deleteProgram } = useArtistMutations();
  const [addingProgram, setAddingProgram] = useState(false);

  return (
    <Card>
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="font-bold">{artist.name}</div>
          {artist.disciplines && (
            <div className="text-xs text-stone-500">{artist.disciplines}</div>
          )}
        </div>
        <Button
          size="sm"
          variant="danger"
          onClick={() => {
            if (confirm(`Delete ${artist.name} and their programs?`))
              void del.mutateAsync(artist.id);
          }}
        >
          ✕
        </Button>
      </div>

      {artist.contact && (
        <div className="mt-2 text-xs text-stone-500">
          Contact: <b>{artist.contact.name}</b>
          {artist.contact.email && (
            <>
              {" · "}
              <a href={`mailto:${artist.contact.email}`} className="text-violet-700 dark:text-violet-400">
                {artist.contact.email}
              </a>
            </>
          )}
        </div>
      )}

      {artist.notes && (
        <p className="mt-2 text-sm text-stone-600 dark:text-stone-300">{artist.notes}</p>
      )}

      <div className="mt-3 space-y-2">
        {(artist.programs ?? []).map((p) => (
          <div
            key={p.id}
            className="rounded-lg border border-stone-200 p-2.5 text-sm dark:border-stone-800"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-medium">{p.title}</span>
              <span className="flex items-center gap-1">
                <Badge tone="violet">
                  {PROGRAM_TYPES.find((t) => t.value === p.program_type)?.label}
                </Badge>
                <button
                  className="px-1 text-stone-400 hover:text-red-600"
                  title="Delete program"
                  onClick={() => {
                    if (confirm(`Delete program "${p.title}"?`))
                      void deleteProgram.mutateAsync(p.id);
                  }}
                >
                  ✕
                </button>
              </span>
            </div>
            {p.price_notes && (
              <div className="mt-1 text-xs text-stone-500">{p.price_notes}</div>
            )}
            {p.directory_url && (
              <div className="mt-1 text-xs">
                <LinkOut href={p.directory_url}>directory page</LinkOut>
              </div>
            )}
          </div>
        ))}
      </div>

      {addingProgram ? (
        <ProgramAdder artistId={artist.id} onDone={() => setAddingProgram(false)} />
      ) : (
        <Button size="sm" variant="ghost" className="mt-2" onClick={() => setAddingProgram(true)}>
          + program
        </Button>
      )}
    </Card>
  );
}

export function Artists() {
  const artists = useArtists();
  const { create } = useArtistMutations();
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [disciplines, setDisciplines] = useState("");
  const [notes, setNotes] = useState("");

  async function submit() {
    if (!name.trim()) return;
    await create.mutateAsync({
      name: name.trim(),
      disciplines: disciplines.trim() || null,
      notes: notes.trim() || null,
    });
    setName("");
    setDisciplines("");
    setNotes("");
    setAdding(false);
  }

  return (
    <>
      <PageHeader
        title="Artists"
        sub="Your shortlist + everyone worth remembering, with pricing you already collected."
        action={
          <Button onClick={() => setAdding(!adding)}>
            {adding ? "Close" : "+ New artist"}
          </Button>
        }
      />
      {adding && (
        <Card className="mb-6">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Name">
              <Input value={name} onChange={(e) => setName(e.target.value)} autoFocus />
            </Field>
            <Field label="Disciplines">
              <Input
                value={disciplines}
                onChange={(e) => setDisciplines(e.target.value)}
                placeholder="e.g. Theatre, dance…"
              />
            </Field>
            <Field label="Notes" className="sm:col-span-2">
              <TextArea value={notes} onChange={(e) => setNotes(e.target.value)} />
            </Field>
            <div className="flex gap-2 sm:col-span-2">
              <Button onClick={() => void submit()}>Add artist</Button>
              <Button variant="ghost" onClick={() => setAdding(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </Card>
      )}
      {artists.isLoading ? (
        <Spinner />
      ) : (artists.data ?? []).length === 0 ? (
        <EmptyState>No artists yet.</EmptyState>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {(artists.data ?? []).map((a) => (
            <ArtistCard key={a.id} artist={a} />
          ))}
        </div>
      )}
    </>
  );
}
