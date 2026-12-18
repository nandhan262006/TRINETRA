import type { Metadata } from "next";
import Link from "next/link";
import PostForm from "@/components/admin/PostForm";
import { headingClass } from "@/components/admin/ui";

export const metadata: Metadata = { title: "New post" };

export default function NewPostPage() {
  return (
    <div className="max-w-4xl">
      <Link
        href="/admin/journal"
        className="text-[11px] tracking-[0.16em] text-[#C7CCD6] uppercase hover:text-white"
      >
        ← Journal
      </Link>
      <h1 className={`${headingClass} mt-3`}>New post</h1>
      <PostForm mode="create" />
    </div>
  );
}
