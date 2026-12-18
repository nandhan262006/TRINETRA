"use client";

import { useActionState } from "react";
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
  return (
    <form action={formAction} className="grid gap-4 sm:grid-cols-6">
      {photo?.id ? <input type="hidden" name="id" value={photo.id} /> : null}

      {photo ? (
        <div className="sm:col-span-1">
          <Image
            src={photo.src}
            alt={photo.alt}
            width={photo.width}
            height={photo.height}
            className="h-24 w-24 rounded-lg border border-white/10 object-cover"
          />
        </div>
      ) : null}

      <div className="sm:col-span-2">
        <label className={labelClass}>Src</label>
        <input
          name="src"
          defaultValue={photo?.src}
          required
          placeholder="/0a50f1c3-….webp"
          className={`${inputClass} mt-1.5`}
        />
      </div>
      <div className="sm:col-span-2">
        <label className={labelClass}>Title</label>
        <input
          name="title"
          defaultValue={photo?.title}
          required
          className={`${inputClass} mt-1.5`}
        />
      </div>
      <div>
        <label className={labelClass}>Category</label>
        <select
          name="category"
          defaultValue={photo?.category}
          required
          className={`${inputClass} mt-1.5`}
        >
          {CATEGORIES.filter((c) => c.id !== "all").map((c) => (
            <option key={c.id} value={c.id} className="bg-[#000f23]">
              {c.label}
            </option>
          ))}
        </select>
      </div>
      <div className="sm:col-span-3">
        <label className={labelClass}>Alt text</label>
        <input
          name="alt"
          defaultValue={photo?.alt}
          required
          className={`${inputClass} mt-1.5`}
        />
      </div>
      <div>
        <label className={labelClass}>Width</label>
        <input
          name="width"
          type="number"
          defaultValue={photo?.width}
          required
          className={`${inputClass} mt-1.5`}
        />
      </div>
      <div>
        <label className={labelClass}>Height</label>
        <input
          name="height"
          type="number"
          defaultValue={photo?.height}
          required
          className={`${inputClass} mt-1.5`}
        />
      </div>
      <div>
        <label className={labelClass}>Sort</label>
        <input
          name="sort"
          type="number"
          defaultValue={photo?.sort ?? 0}
          className={`${inputClass} mt-1.5`}
        />
      </div>

      <div className="sm:col-span-3 flex flex-wrap items-center gap-6 pt-2">
        <label className="flex items-center gap-2.5 text-[12px] font-semibold tracking-[0.12em] text-[#E8EBF1] uppercase">
          <input
            type="checkbox"
            name="show_in_hero"
            defaultChecked={photo?.showInHero ?? false}
            className="h-4 w-4 accent-[#C7CCD6]"
          />
          Show in Hero
        </label>
        <label className="flex items-center gap-2.5 text-[12px] font-semibold tracking-[0.12em] text-[#E8EBF1] uppercase">
          <input
            type="checkbox"
            name="show_in_home_portfolio"
            defaultChecked={photo?.showInHomePortfolio ?? false}
            className="h-4 w-4 accent-[#C7CCD6]"
          />
          Show in Home Portfolio
        </label>
      </div>

      <div className="sm:col-span-6 flex items-center gap-4">
        <button type="submit" disabled={pending} className={buttonClass}>
          {pending
            ? "Saving…"
            : mode === "create"
              ? "Add photo"
              : "Save changes"}
        </button>
        {state.error ? (
          <p className="text-sm text-red-400">{state.error}</p>
        ) : null}
      </div>
    </form>
  );
}
