"use client";

import { useActionState } from "react";
import {
  createTestimonial,
  updateTestimonial,
  type ActionState,
} from "@/app/admin/actions";
import { buttonClass, inputClass, labelClass } from "./ui";

export type TestimonialDraft = {
  id?: number;
  quote: string;
  name: string;
  detail: string;
  sort: number;
};

export default function TestimonialForm({
  testimonial,
  mode,
}: {
  testimonial?: TestimonialDraft;
  mode: "create" | "edit";
}) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    mode === "create" ? createTestimonial : updateTestimonial,
    {},
  );
  return (
    <form action={formAction} className="grid gap-4 sm:grid-cols-6">
      {testimonial?.id ? (
        <input type="hidden" name="id" value={testimonial.id} />
      ) : null}
      <div className="sm:col-span-3">
        <label className={labelClass}>Quote</label>
        <textarea
          name="quote"
          rows={3}
          defaultValue={testimonial?.quote}
          required
          className={`${inputClass} mt-1.5`}
        />
      </div>
      <div className="sm:col-span-2">
        <label className={labelClass}>Name</label>
        <input
          name="name"
          defaultValue={testimonial?.name}
          required
          className={`${inputClass} mt-1.5`}
        />
      </div>
      <div>
        <label className={labelClass}>Detail</label>
        <input
          name="detail"
          defaultValue={testimonial?.detail}
          placeholder="Maternity shoot · Nellore"
          required
          className={`${inputClass} mt-1.5`}
        />
      </div>
      <div>
        <label className={labelClass}>Sort</label>
        <input
          name="sort"
          type="number"
          defaultValue={testimonial?.sort ?? 0}
          className={`${inputClass} mt-1.5`}
        />
      </div>
      <div className="sm:col-span-6 flex items-center gap-4">
        <button type="submit" disabled={pending} className={buttonClass}>
          {pending
            ? "Saving…"
            : mode === "create"
              ? "Add testimonial"
              : "Save changes"}
        </button>
        {state.error ? (
          <p className="text-sm text-red-400">{state.error}</p>
        ) : null}
      </div>
    </form>
  );
}
