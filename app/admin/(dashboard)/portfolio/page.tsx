import type { Metadata } from "next";
import { getPhotos } from "@/lib/content";
import { getR2PublicUrl } from "@/lib/r2";
import PhotoForm from "@/components/admin/PhotoForm";
import PhotoUploadForm from "@/components/admin/PhotoUploadForm";
import { deletePhoto } from "@/app/admin/actions";
import ConfirmSubmitButton from "@/components/admin/ConfirmSubmitButton";
import { headingClass } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Portfolio" };

export default async function AdminPortfolioPage() {
  const photos = await getPhotos();
  const publicUrl = getR2PublicUrl();
  return (
    <div className="max-w-5xl">
      <p className="text-[11px] font-medium tracking-[0.32em] text-[#C7CCD6] uppercase">
        Content
      </p>
      <h1 className={`${headingClass} mt-2`}>Portfolio</h1>

      <section className="mt-8 rounded-2xl border border-white/10 bg-white/[0.04] p-6">
        <h2 className="font-serif text-xl text-white">Upload a photo</h2>
        <p className="mt-1 text-[12px] text-[#C7CCD6]/80">
          Goes straight to Cloudflare R2 (bucket “trinetra”) and appears on the
          public portfolio after the list refreshes.
          {publicUrl ? "" : " R2_PUBLIC_URL is not configured yet — see .env.local."}
        </p>
        <div className="mt-5">
          <PhotoUploadForm />
        </div>
      </section>

      <h2 className="mt-12 text-[11px] font-semibold tracking-[0.28em] text-[#C7CCD6] uppercase">
        All photos ({photos.length})
      </h2>
      <div className="mt-4 space-y-3">
        {photos.map((p) => (
          <details
            key={p.id}
            className="rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-4"
          >
            <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-3">
              <span className="text-sm font-semibold text-white">
                {p.title}{" "}
                <span className="ml-2 text-[11px] font-normal tracking-[0.14em] text-[#C7CCD6] uppercase">
                  {p.category} · #{p.sort}
                </span>
                {p.showInHero ? (
                  <span className="ml-2 rounded-full border border-[#C7CCD6]/40 px-2 py-0.5 text-[10px] tracking-[0.12em] text-[#C7CCD6] uppercase">
                    Hero
                  </span>
                ) : null}
                {p.showInHomePortfolio ? (
                  <span className="ml-2 rounded-full border border-[#C7CCD6]/40 px-2 py-0.5 text-[10px] tracking-[0.12em] text-[#C7CCD6] uppercase">
                    Home
                  </span>
                ) : null}
              </span>
              <span className="text-[11px] text-[#C7CCD6]/70">{p.src}</span>
            </summary>
            <div className="mt-5 border-t border-white/10 pt-5">
              <PhotoForm
                mode="edit"
                photo={{
                  id: p.id,
                  src: p.src,
                  title: p.title,
                  alt: p.alt,
                  category: p.category,
                  width: p.width,
                  height: p.height,
                  sort: p.sort,
                  showInHero: p.showInHero,
                  showInHomePortfolio: p.showInHomePortfolio,
                }}
              />
            </div>
            <form action={deletePhoto} className="mt-4">
              <input type="hidden" name="id" value={p.id} />
              <ConfirmSubmitButton
                message="Delete this photo? This cannot be undone."
                className="inline-flex h-9 items-center rounded-full border border-red-400/30 px-4 text-[11px] font-semibold tracking-[0.12em] text-red-400 uppercase transition-colors hover:border-red-400"
              >
                Delete photo
              </ConfirmSubmitButton>
            </form>
          </details>
        ))}
      </div>
    </div>
  );
}
