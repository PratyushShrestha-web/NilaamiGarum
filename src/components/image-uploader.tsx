"use client";

import { useState } from "react";
import Image from "next/image";
import { X, Upload, Loader2 } from "lucide-react";

const MAX_IMAGES = 5;

export function ImageUploader({ onChange }: { onChange: (urls: string[]) => void }) {
  const [urls, setUrls] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setError(null);

    const remaining = MAX_IMAGES - urls.length;
    const toUpload = Array.from(files).slice(0, remaining);
    if (toUpload.length === 0) {
      setError(`You can only upload up to ${MAX_IMAGES} images.`);
      return;
    }

    setUploading(true);
    try {
      const uploaded: string[] = [];
      for (const file of toUpload) {
        const form = new FormData();
        form.append("file", file);
        const res = await fetch("/api/upload", { method: "POST", body: form });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Upload failed.");
        uploaded.push(data.url);
      }
      const next = [...urls, ...uploaded];
      setUrls(next);
      onChange(next);
    } catch (err: any) {
      setError(err.message ?? "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  function removeAt(i: number) {
    const next = urls.filter((_, idx) => idx !== i);
    setUrls(next);
    onChange(next);
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-5 gap-2">
        {urls.map((url, i) => (
          <div key={url} className="relative aspect-square overflow-hidden rounded-lg border border-ink-border">
            <Image src={url} alt="" fill sizes="120px" className="object-cover" />
            <button
              type="button"
              onClick={() => removeAt(i)}
              className="absolute right-1 top-1 rounded-full bg-ink-950/80 p-1 text-paper hover:bg-live"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ))}
        {urls.length < MAX_IMAGES && (
          <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-ink-border text-paper-dim hover:border-gavel/50 hover:text-gavel">
            {uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Upload className="h-5 w-5" />}
            <span className="text-[10px]">Add photo</span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              multiple
              className="hidden"
              onChange={(e) => handleFiles(e.target.files)}
              disabled={uploading}
            />
          </label>
        )}
      </div>
      <p className="text-xs text-paper-dim">{urls.length}/{MAX_IMAGES} images uploaded.</p>
      {error && <p className="text-xs text-live">{error}</p>}
    </div>
  );
}
