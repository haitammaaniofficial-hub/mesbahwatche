"use client";

import { ImagePlus, X } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { toast } from "sonner";
import { Spinner } from "@/components/ui/spinner";
import { api } from "@/lib/api/client";
import { errorMessage } from "@/lib/api/errors";

const API_PUBLIC = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000").replace(/\/$/, "");

export function storageUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  return /^https?:\/\//.test(path) ? path : `${API_PUBLIC}/storage/${path}`;
}

/** Uploads one image to the API and returns its storage path. */
export function ImageUpload({ value, onChange, folder, label = "Image" }: { value: string | null | undefined; onChange: (path: string | null) => void; folder: string; label?: string }) {
  const [busy, setBusy] = useState(false);
  const url = storageUrl(value);

  return (
    <div className="flex items-center gap-4">
      <div className="relative size-24 shrink-0 overflow-hidden border border-border bg-surface-2">
        {url ? <Image src={url} alt="" fill sizes="96px" className="object-cover" /> : <ImagePlus className="absolute inset-0 m-auto size-6 text-subtle" strokeWidth={1.25} />}
        {busy && <span className="absolute inset-0 flex items-center justify-center bg-surface/70"><Spinner /></span>}
      </div>
      <div className="flex flex-col gap-2 text-sm">
        <label className="cursor-pointer underline underline-offset-4">
          {value ? "Remplacer" : "Téléverser"} {label.toLowerCase()}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file) return;
              setBusy(true);
              try {
                const form = new FormData();
                form.append("file", file);
                form.append("folder", folder);
                const res = await api.post<{ path: string }>("/admin/uploads", form);
                onChange(res.path);
              } catch (error) {
                toast.error(errorMessage(error));
              } finally {
                setBusy(false);
              }
            }}
          />
        </label>
        {value && (
          <button type="button" onClick={() => onChange(null)} className="flex items-center gap-1 text-xs text-danger">
            <X className="size-3" /> Retirer
          </button>
        )}
        <span className="text-xs text-subtle">JPG, PNG ou WebP · 5 Mo max.</span>
      </div>
    </div>
  );
}
