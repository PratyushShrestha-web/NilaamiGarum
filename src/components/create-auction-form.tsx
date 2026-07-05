"use client";

import { useActionState, useState } from "react";
import { createAuction, type CreateAuctionState } from "@/lib/actions/auction.actions";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ImageUploader } from "@/components/image-uploader";
import { DURATION_OPTIONS } from "@/lib/utils";

const CONDITIONS = [
  { value: "NEW", label: "New" },
  { value: "LIKE_NEW", label: "Like new" },
  { value: "GOOD", label: "Good" },
  { value: "FAIR", label: "Fair" },
  { value: "FOR_PARTS", label: "For parts" },
];

export function CreateAuctionForm({ categories }: { categories: { id: string; name: string }[] }) {
  const [state, formAction, isPending] = useActionState<CreateAuctionState, FormData>(
    createAuction,
    undefined
  );
  const [imageUrls, setImageUrls] = useState<string[]>([]);

  return (
    <form action={formAction} className="space-y-6">
      <input type="hidden" name="imageUrls" value={JSON.stringify(imageUrls)} />

      <Field label="Photos (up to 5)">
        <ImageUploader onChange={setImageUrls} />
      </Field>

      <Field label="Title">
        <Input name="title" required minLength={3} maxLength={120} placeholder="Air Jordan 1 Retro High 'Chicago'" />
      </Field>

      <Field label="Description">
        <textarea
          name="description"
          required
          minLength={10}
          maxLength={4000}
          rows={5}
          placeholder="Condition details, flaws, what's included..."
          className="w-full rounded-xl border border-ink-border bg-ink-800 p-4 text-sm text-paper placeholder:text-paper-dim/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gavel/60"
        />
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Category">
          <select
            name="categoryId"
            required
            className="h-11 w-full rounded-xl border border-ink-border bg-ink-800 px-4 text-sm text-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gavel/60"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </Field>

        <Field label="Condition">
          <select
            name="condition"
            required
            className="h-11 w-full rounded-xl border border-ink-border bg-ink-800 px-4 text-sm text-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gavel/60"
          >
            {CONDITIONS.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Starting price (fake $)">
          <Input name="startingPrice" type="number" required min={1} max={1000000} defaultValue={20} />
        </Field>

        <Field label="Auction duration">
          <select
            name="durationHours"
            required
            className="h-11 w-full rounded-xl border border-ink-border bg-ink-800 px-4 text-sm text-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gavel/60"
          >
            {DURATION_OPTIONS.map((d) => (
              <option key={d.hours} value={d.hours}>{d.label}</option>
            ))}
          </select>
        </Field>
      </div>

      {state?.error && <p className="text-sm text-live">{state.error}</p>}

      <Button type="submit" size="lg" disabled={isPending || imageUrls.length === 0} className="w-full">
        {isPending ? "Publishing…" : "Publish auction"}
      </Button>
      {imageUrls.length === 0 && (
        <p className="text-center text-xs text-paper-dim">Add at least one photo to publish.</p>
      )}
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-medium uppercase tracking-wide text-paper-dim">{label}</span>
      {children}
    </label>
  );
}
