"use client";

/* eslint-disable @next/next/no-img-element -- local object-URL previews */
import { useEffect, useMemo, useRef } from "react";
import { CheckCircle2, ImagePlus, Loader2, X } from "lucide-react";
import { cn } from "@/lib/utils";

/** File picker with preview. Returns the chosen File; uploading is the caller's job. */
export function FileDrop({
  label,
  description,
  accept = "image/jpeg,image/png,image/webp",
  file,
  onChange,
  uploading,
  done,
  error,
}: {
  label: string;
  description?: string;
  accept?: string;
  file: File | null;
  onChange: (file: File | null) => void;
  uploading?: boolean;
  done?: boolean;
  error?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const preview = useMemo(
    () => (file && file.type.startsWith("image/") ? URL.createObjectURL(file) : null),
    [file],
  );
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  return (
    <div className="space-y-1.5">
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && inputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const f = e.dataTransfer.files?.[0];
          if (f) onChange(f);
        }}
        className={cn(
          "relative flex min-h-36 cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-2xl border-2 border-dashed bg-white p-4 text-center transition-colors hover:border-forest/50",
          error ? "border-destructive/60" : "border-border",
        )}
      >
        {preview ? (
          <img src={preview} alt="" className="absolute inset-0 size-full object-cover" />
        ) : file ? (
          <p className="text-sm font-medium">{file.name}</p>
        ) : (
          <>
            <ImagePlus className="size-6 text-forest-ink" />
            <p className="text-sm font-medium">{label}</p>
            {description && <p className="text-xs text-muted-foreground">{description}</p>}
          </>
        )}
        {(uploading || done) && (
          <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-white/90 px-2 py-1 text-xs font-medium">
            {uploading ? <Loader2 className="size-3.5 animate-spin" /> : <CheckCircle2 className="size-3.5 text-success" />}
            {uploading ? "Uploading" : "Uploaded"}
          </span>
        )}
        {file && !uploading && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChange(null);
            }}
            className="absolute top-2 right-2 flex size-7 items-center justify-center rounded-full bg-white/90 text-foreground"
            aria-label="Remove file"
          >
            <X className="size-4" />
          </button>
        )}
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="hidden"
          onChange={(e) => onChange(e.target.files?.[0] ?? null)}
        />
      </div>
      {file && <p className="truncate text-xs text-muted-foreground">{label}: {file.name}</p>}
      {error && <p className="text-xs font-medium text-destructive">{error}</p>}
    </div>
  );
}
