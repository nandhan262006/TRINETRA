import type { Metadata } from "next";
import Link from "next/link";
import { getDb } from "@/lib/db";
import { headingClass } from "@/components/admin/ui";
import { deletePost } from "@/app/admin/actions";
import ConfirmSubmitButton from "@/components/admin/ConfirmSubmitButton";

export const metadata: Metadata = { title: "Journal" };

export default async function AdminJournalPage() {
  const result = await getDb().execute("SELECT * FROM posts ORDER BY id DESC");
  return (
    <div className="max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-medium tracking-[0.32em] text-[#C7CCD6] uppercase">
            Content
          </p>
          <h1 className={`${headingClass} mt-2`}>Journal</h1>
        </div>
        <Link
          href="/admin/journal/new"
          className="inline-flex h-10 items-center rounded-full bg-[#C7CCD6] px-5 text-[12px] font-semibold tracking-[0.14em] text-[#000f23] uppercase transition-colors hover:bg-white"
        >
          New post
        </Link>
      </div>

      <div className="mt-8 space-y-3">
        {result.rows.map((row) => {
          const id = Number(row.id);
          return (
            <div
              key={id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-4"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">
                  {String(row.title)}
                </p>
                <p className="mt-0.5 text-[11px] tracking-[0.14em] text-[#C7CCD6] uppercase">
                  {String(row.category)} · {String(row.date)} · /journal/
                  {String(row.slug)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  href={`/admin/journal/${id}`}
                  className="inline-flex h-9 items-center rounded-full border border-[#C7CCD6]/40 px-4 text-[11px] font-semibold tracking-[0.12em] text-[#C7CCD6] uppercase transition-colors hover:border-white hover:text-white"
                >
                  Edit
                </Link>
                <form action={deletePost}>
                  <input type="hidden" name="id" value={id} />
                  <ConfirmSubmitButton
                    message="Delete this post? This cannot be undone."
                    className="inline-flex h-9 items-center rounded-full border border-red-400/30 px-4 text-[11px] font-semibold tracking-[0.12em] text-red-400 uppercase transition-colors hover:border-red-400"
                  >
                    Delete
                  </ConfirmSubmitButton>
                </form>
              </div>
            </div>
          );
        })}
        {result.rows.length === 0 ? (
          <p className="text-sm text-[#C7CCD6]">
            No posts yet — create the first one.
          </p>
        ) : null}
      </div>
    </div>
  );
}
