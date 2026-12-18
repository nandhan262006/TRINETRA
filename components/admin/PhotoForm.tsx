"use client";

import { useActionState, useEffect, useState } from "react";
import Image from "next/image";
import {
  createPhoto,
  updatePhoto,
  type ActionState,
} from "@/app/admin/actions";
import { CATEGORIES, type PhotoCategory } from "@/components/photo-categories";
import { buttonClass, inputClass, labelClass } from "./ui";

export type PhotoDraft = {
  id?: number;
  src: string;
  title: string;
  alt: string;
  category: PhotoCategory;
  width: number;
  height: number;
  sort: number;
  showInHero: boolean;
  showInHomePortfolio: boolean;
};

type Dims = { width: number; height: number } | null;

function readDimsFromUrl(url: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.decoding = "async";
    img.onload = () => {
      if (!img.naturalWidth || !img.naturalHeight) reject(new Error("Could not read image dimensions."));
      else resolve({ width: img.naturalWidth, height: img.naturalHeight });
    };
    img.onerror = () => reject(new Error("Could not read image dimensions."));
    img.src = url;
  });
}

export default function PhotoForm({
  photo,
  mode,
}: {
  photo?: PhotoDraft;
  mode: "create" | "edit";
}) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    mode === "create" ? createPhoto : updatePhoto,
    {},
  );
  const [src, setSrc] = useState(photo?.src ?? "");
  const [dims, setDims] = useState<Dims>(photo?.width && photo?.height ? { width: photo.width, height: photo.height } : null);
  const [dimError, setDimError] = useState<string | null>(null);

  useEffect(() => {
    const value = src.trim();
    if (!value) return;
    let cancelled = false;
    void readDimsFromUrl(value)
      .then((next) => {
        if (!cancelled) {
          setDims(next);
          setDimError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setDims(null);
          setDimError(err instanceof Error ? err.message : "Could not read image dimensions.");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [src]);

  return (
    <form action={formAction} className="grid gap-4 sm:grid-cols-6">
      {photo?.id ? <input type="hidden" name="id" value={photo.id} /> : null}
      <input type="hidden" name="width" value={dims?.width ?? ""} />
      <input type="hidden" name="height" value={dims?.height ?? ""} />

      {dims && src.trim() ? (
        <div className="sm:col-span-1">
          <Image
            src={src.trim()}
            alt={photo?.alt || "Preview"}
            width={dims.width}
            height={dims.height}
            className="h-auto w-28 rounded-lg border border-white/10 object-contain"
          />
        </div>
      ) : null}

      <div className="sm:col-span-3">
        <label className={labelClass}>Image URL / Src</label>
        <input
          name="src"
          value={src}
          onChange={(e) => setSrc(e.target.value)}
          required
          placeholder="/0a50f1c3-….webp or https://..."
          className={`${inputClass} mt-1.5`}
        />
        <p className="mt-2 text-[11px] tracking-[0.08em] text-[#C7CCD6]/80 uppercase">
          {dims ? `Detected size: ${dims.width} × ${dims.height}` : "Size will be detected automatically from image."}
        </p>
      </div>
      <div className="sm:col-span-2">
        <label className={labelClass}>Title</label>
        <input name="title" defaultValue={photo?.title} required className={`${inputClass} mt-1.5`} />
      </div>
      <div>
        <label className={labelClass}>Category</label>
        <select name="category" defaultValue={photo?.category} required className={`${inputClass} mt-1.5`}>
          {CATEGORIES.filter((c) => c.id !== "all").map((c) => (
            <option key={c.id} value={c.id} className="bg-[#000f23]">{c.label}</option>
          ))}
        </select>
      </div>
      <div className="sm:col-span-4">
        <label className={labelClass}>Alt text</label>
        <input name="alt" defaultValue={photo?.alt} required className={`${inputClass} mt-1.5`} />
      </div>
      <div className="sm:col-span-2">
        <label className={labelClass}>Sort</label>
        <input name="sort" type="number" defaultValue={photo?.sort ?? 0} className={`${inputClass} mt-1.5`} />
      </div>

      <div className="sm:col-span-6 flex flex-wrap items-center gap-6 pt-2">
        <label className="flex items-center gap-2.5 text-[12px] font-semibold tracking-[0.12em] text-[#E8EBF1] uppercase">
          <input type="checkbox" name="show_in_hero" defaultChecked={photo?.showInHero ?? false} className="h-4 w-4 accent-[#C7CCD6]" />
          Show in Hero
        </label>
        <label className="flex items-center gap-2.5 text-[12px] font-semibold tracking-[0.12em] text-[#E8EBF1] uppercase">
          <input type="checkbox" name="show_in_home_portfolio" defaultChecked={photo?.showInHomePortfolio ?? false} className="h-4 w-4 accent-[#C7CCD6]" />
          Show in Home Portfolio
        </label>
      </div>

      <div className="sm:col-span-6 flex items-center gap-4">
        <button type="submit" disabled={pending || !dims} className={buttonClass}>
          {pending ? "Saving…" : mode === "create" ? "Add photo" : "Save changes"}
        </button>
        {dimError ? <p className="text-sm text-red-400">{dimError}</p> : null}
        {state.error ? <p className="text-sm text-red-400">{state.error}</p> : null}
      </div>
    </form>
  );
}
