"use client";

import { useActionState, useState } from "react";
import { uploadPhoto, type ActionState } from "@/app/admin/actions";
import { CATEGORIES } from "@/components/photo-categories";
import { buttonClass, inputClass, labelClass } from "./ui";

type Dims = { width: number; height: number } | null;

async function readImageDims(file: File): Promise<{ width: number; height: number }> {
  const url = URL.createObjectURL(file);
  try {
    const img = new window.Image();
    img.decoding = "async";
    const dims = await new Promise<{ width: number; height: number }>((resolve, reject) => {
      img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
      img.onerror = () => reject(new Error("Could not read image dimensions."));
      img.src = url;
    });
    if (!dims.width || !dims.height) throw new Error("Could not read image dimensions.");
    return dims;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export default function PhotoUploadForm() {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(uploadPhoto, {});
  const [dims, setDims] = useState<Dims>(null);
  const [dimError, setDimError] = useState<string | null>(null);

  return (
    <form action={formAction} className="grid gap-4 sm:grid-cols-6">
      <div className="sm:col-span-3">
        <label className={labelClass}>Image file (webp/jpeg/png/avif, ≤10 MB)</label>
        <input
          name="file"
          type="file"
          accept="image/webp,image/jpeg,image/png,image/avif"
          required
          onChange={async (e) => {
            const file = e.currentTarget.files?.[0];
            setDimError(null);
            setDims(null);
            if (!file) return;
            try {
              setDims(await readImageDims(file));
            } catch (err) {
              setDimError(err instanceof Error ? err.message : "Could not read image dimensions.");
            }
          }}
          className={`${inputClass} mt-1.5 file:mr-3 file:rounded-full file:border-0 file:bg-[#C7CCD6] file:px-3 file:py-1 file:text-[11px] file:font-semibold file:uppercase file:text-[#000f23]`}
        />
        <p className="mt-2 text-[11px] tracking-[0.08em] text-[#C7CCD6]/80 uppercase">
          {dims ? `Detected size: ${dims.width} × ${dims.height}` : "Size will be detected automatically."}
        </p>
      </div>
      <div className="sm:col-span-2">
        <label className={labelClass}>Title</label>
        <input name="title" required placeholder="Moon Bump" className={`${inputClass} mt-1.5`} />
      </div>
      <div>
        <label className={labelClass}>Category</label>
        <select name="category" required defaultValue="" className={`${inputClass} mt-1.5`}>
          <option value="" disabled className="bg-[#000f23]">Select…</option>
          {CATEGORIES.filter((c) => c.id !== "all").map((c) => (
            <option key={c.id} value={c.id} className="bg-[#000f23]">{c.label}</option>
          ))}
        </select>
      </div>
      <div className="sm:col-span-4">
        <label className={labelClass}>Alt text</label>
        <input
          name="alt"
          required
          placeholder="Maternity portrait in orange gown before the moon"
          className={`${inputClass} mt-1.5`}
        />
      </div>
      <div className="sm:col-span-2">
        <label className={labelClass}>Sort</label>
        <input name="sort" type="number" defaultValue={0} className={`${inputClass} mt-1.5`} />
      </div>

      <input type="hidden" name="width" value={dims?.width ?? ""} />
      <input type="hidden" name="height" value={dims?.height ?? ""} />

      <div className="flex flex-wrap items-center gap-6 sm:col-span-6">
        <label className="flex items-center gap-2.5 text-[12px] font-semibold tracking-[0.12em] text-[#E8EBF1] uppercase">
          <input type="checkbox" name="show_in_hero" className="h-4 w-4 accent-[#C7CCD6]" />
          Show in Hero
        </label>
        <label className="flex items-center gap-2.5 text-[12px] font-semibold tracking-[0.12em] text-[#E8EBF1] uppercase">
          <input type="checkbox" name="show_in_home_portfolio" className="h-4 w-4 accent-[#C7CCD6]" />
          Show in Home Portfolio
        </label>
      </div>

      <div className="flex items-center gap-4 sm:col-span-6">
        <button type="submit" disabled={pending || !dims} className={buttonClass}>
          {pending ? "Uploading…" : "Upload to R2"}
        </button>
        {dimError ? <p className="text-sm text-red-400">{dimError}</p> : null}
        {state.error ? <p className="text-sm text-red-400">{state.error}</p> : null}
      </div>
    </form>
  );
}
