import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDb } from "@/lib/db";
import PostForm from "@/components/admin/PostForm";
import { headingClass } from "@/components/admin/ui";
import { normalizePostContent } from "@/lib/html";

export const metadata: Metadata = { title: "Edit post" };

export default async function EditPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const postId = Number(id);
  if (!Number.isInteger(postId) || postId <= 0) notFound();

  const result = await getDb().execute({
    sql: "SELECT * FROM posts WHERE id = ? LIMIT 1",
    args: [postId],
  });
  const row = result.rows[0];
  if (!row) notFound();

  return (
    <div className="max-w-4xl">
      <Link
        href="/admin/journal"
        className="text-[11px] tracking-[0.16em] text-[#C7CCD6] uppercase hover:text-white"
      >
        ← Journal
      </Link>
      <h1 className={`${headingClass} mt-3`}>Edit post</h1>
      <PostForm
        mode="edit"
        post={{
          id: Number(row.id),
          slug: String(row.slug),
          title: String(row.title),
          excerpt: String(row.excerpt),
          cover: String(row.cover),
          coverAlt: String(row.cover_alt),
          category: String(row.category),
          date: String(row.date),
          readTime: String(row.read_time),
          content: normalizePostContent(String(row.content ?? "")),
        }}
      />
    </div>
  );
}
