import type { Metadata } from "next";
import { getTestimonials } from "@/lib/content";
import TestimonialForm from "@/components/admin/TestimonialForm";
import { deleteTestimonial } from "@/app/admin/actions";
import ConfirmSubmitButton from "@/components/admin/ConfirmSubmitButton";
import { headingClass } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Testimonials" };

export default async function AdminTestimonialsPage() {
  const testimonials = await getTestimonials();
  return (
    <div className="max-w-4xl">
      <p className="text-[11px] font-medium tracking-[0.32em] text-[#C7CCD6] uppercase">
        Content
      </p>
      <h1 className={`${headingClass} mt-2`}>Testimonials</h1>

      <section className="mt-8 rounded-2xl border border-white/10 bg-white/[0.04] p-6">
        <h2 className="font-serif text-xl text-white">Add a testimonial</h2>
        <div className="mt-5">
          <TestimonialForm mode="create" />
        </div>
      </section>

      <h2 className="mt-12 text-[11px] font-semibold tracking-[0.28em] text-[#C7CCD6] uppercase">
        All testimonials ({testimonials.length})
      </h2>
      <div className="mt-4 space-y-3">
        {testimonials.map((t) => (
          <details
            key={t.id}
            className="rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-4"
          >
            <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-3">
              <span className="text-sm font-semibold text-white">{t.name}</span>
              <span className="max-w-md truncate text-[12px] text-[#C7CCD6]/80">
                “{t.quote}”
              </span>
            </summary>
            <div className="mt-5 border-t border-white/10 pt-5">
              <TestimonialForm
                mode="edit"
                testimonial={{
                  id: t.id,
                  quote: t.quote,
                  name: t.name,
                  detail: t.detail,
                  sort: t.sort,
                }}
              />
            </div>
            <form action={deleteTestimonial} className="mt-4">
              <input type="hidden" name="id" value={t.id} />
              <ConfirmSubmitButton
                message="Delete this testimonial? This cannot be undone."
                className="inline-flex h-9 items-center rounded-full border border-red-400/30 px-4 text-[11px] font-semibold tracking-[0.12em] text-red-400 uppercase transition-colors hover:border-red-400"
              >
                Delete testimonial
              </ConfirmSubmitButton>
            </form>
          </details>
        ))}
      </div>
    </div>
  );
}
