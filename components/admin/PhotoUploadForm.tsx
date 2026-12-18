"use client";

import { useActionState } from "react";
import { uploadPhoto, type ActionState } from "@/app/admin/actions";
import { CATEGORIES } from "@/components/photo-categories";
import { buttonClass, inputClass, labelClass } from "./ui";

export default function PhotoUploadForm() {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    uploadPhoto,
    {},
  );
  return (
    <form action={formAction} className="grid gap-4 sm:grid-cols-6">
      <div className="sm:col-span-2">
        <label className={labelClass}>Image file (webp/jpeg/png/avif, ≤10 MB)</label>
        <input
          name="file"
          type="file"
          accept="image/webp,image/jpeg,image/png,image/avif"
          required
          className={`${inputClass} mt-1.5 file:mr-3 file:rounded-full file:border-0 file:bg-[#C7CCD6] file:px-3 file:py-1 file:text-[11px] file:font-semibold file:uppercase file:text-[#000f23]`}
        />
      </div>
      <div className="sm:col-span-2">
        <label className={labelClass}>Title</label>
        <input
          name="title"
          required
          placeholder="Moon Bump"
          className={`${inputClass} mt-1.5`}
        />
      </div>
      <div>
        <label className={labelClass}>Category</label>
        <select
          name="category"
          required
          defaultValue=""
          className={`${inputClass} mt-1.5`}
        >
          <option value="" disabled className="bg-[#000f23]">
            Select…
          </option>
          {CATEGORIES.filter((c) => c.id !== "all").map((c) => (
            <option key={c.id} value={c.id} className="bg-[#000f23]">
              {c.label}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className={labelClass}>Sort</label>
        <input
          name="sort"
          type="number"
          defaultValue={0}
          className={`${inputClass} mt-1.5`}
        />
      </div>
      <div className="sm:col-span-3">
        <label className={labelClass}>Alt text</label>
        <input
          name="alt"
          required
          placeholder="Maternity portrait in orange gown before the moon"
          className={`${inputClass} mt-1.5`}
        />
      </div>
      <div className="sm:col-span-1">
        <label className={labelClass}>Width</label>
        <input
          name="width"
          type="number"
          required
          placeholder="1024"
          className={`${inputClass} mt-1.5`}
        />
      </div>
      <div className="sm:col-span-1">
        <label className={labelClass}>Height</label>
        <input
          name="height"
          type="number"
          required
          placeholder="1536"
          className={`${inputClass} mt-1.5`}
        />
      </div>
      <div className="flex flex-wrap items-center gap-6 sm:col-span-4">
        <label className="flex items-center gap-2.5 text-[12px] font-semibold tracking-[0.12em] text-[#E8EBF1] uppercase">
          <input
            type="checkbox"
            name="show_in_hero"
            className="h-4 w-4 accent-[#C7CCD6]"
          />
          Show in Hero
        </label>
        <label className="flex items-center gap-2.5 text-[12px] font-semibold tracking-[0.12em] text-[#E8EBF1] uppercase">
          <input
            type="checkbox"
            name="show_in_home_portfolio"
            className="h-4 w-4 accent-[#C7CCD6]"
          />
          Show in Home Portfolio
        </label>
      </div>

      <div className="flex items-center gap-4 sm:col-span-6">
        <button type="submit" disabled={pending} className={buttonClass}>
          {pending ? "Uploading…" : "Upload to R2"}
        </button>
        {state.error ? (
          <p className="text-sm text-red-400">{state.error}</p>
        ) : null}
      </div>
    </form>
  );
}
