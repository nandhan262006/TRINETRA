"use client";

import { useActionState, useState } from "react";
import {
  createPost,
  updatePost,
  type ActionState,
} from "@/app/admin/actions";
import { buttonClass, inputClass, labelClass } from "./ui";
import PostEditor from "./PostEditor";

export type PostDraft = {
  id?: number;
  slug: string;
  title: string;
  excerpt: string;
  cover: string;
  coverAlt: string;
  category: string;
  date: string;
  readTime: string;
  content: string;
};

export default function PostForm({
  post,
  mode,
}: {
  post?: PostDraft;
  mode: "create" | "edit";
}) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    mode === "create" ? createPost : updatePost,
    {},
  );
  const [content, setContent] = useState(post?.content ?? "<p></p>");

  return (
    <form action={formAction} className="mt-8 max-w-4xl space-y-5">
      {post?.id ? <input type="hidden" name="id" value={post.id} /> : null}
      <input type="hidden" name="content" value={content} />

      <div>
        <label htmlFor="title" className={labelClass}>
          Title
        </label>
        <input
          id="title"
          name="title"
          defaultValue={post?.title}
          required
          className={`${inputClass} mt-2`}
        />
      </div>

      <div>
        <label htmlFor="slug" className={labelClass}>
          Slug{" "}
          <span className="font-normal normal-case tracking-normal">
            (leave blank to generate from the title — only when creating)
          </span>
        </label>
        <input
          id="slug"
          name="slug"
          defaultValue={post?.slug}
          placeholder="golden-hour-wedding-timeline"
          className={`${inputClass} mt-2`}
        />
      </div>

      <div>
        <label htmlFor="excerpt" className={labelClass}>
          Excerpt
        </label>
        <textarea
          id="excerpt"
          name="excerpt"
          rows={3}
          defaultValue={post?.excerpt}
          required
          className={`${inputClass} mt-2`}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="cover" className={labelClass}>
            Cover image URL
          </label>
          <input
            id="cover"
            name="cover"
            defaultValue={post?.cover}
            placeholder="https://images.unsplash.com/…"
            className={`${inputClass} mt-2`}
          />
        </div>
        <div>
          <label htmlFor="coverAlt" className={labelClass}>
            Cover alt text
          </label>
          <input
            id="coverAlt"
            name="coverAlt"
            defaultValue={post?.coverAlt}
            className={`${inputClass} mt-2`}
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <div>
          <label htmlFor="category" className={labelClass}>
            Category
          </label>
          <input
            id="category"
            name="category"
            defaultValue={post?.category}
            placeholder="Weddings"
            className={`${inputClass} mt-2`}
          />
        </div>
        <div>
          <label htmlFor="date" className={labelClass}>
            Date
          </label>
          <input
            id="date"
            name="date"
            defaultValue={post?.date}
            placeholder="Sep 28, 2026"
            className={`${inputClass} mt-2`}
          />
        </div>
        <div>
          <label htmlFor="readTime" className={labelClass}>
            Read time
          </label>
          <input
            id="readTime"
            name="readTime"
            defaultValue={post?.readTime}
            placeholder="6 min read"
            className={`${inputClass} mt-2`}
          />
        </div>
      </div>

      <div>
        <label className={labelClass}>Content</label>
        <p className="mt-1 text-[12px] text-[#C7CCD6]/80">
          Write like a doc — use the toolbar for headings, font size, alignment, lists, links, and images.
        </p>
        <div className="mt-2">
          <PostEditor value={content} onChange={setContent} />
        </div>
      </div>

      {state.error ? (
        <p className="text-sm text-red-400">{state.error}</p>
      ) : null}

      <button type="submit" disabled={pending} className={buttonClass}>
        {pending ? "Saving…" : mode === "create" ? "Create post" : "Save changes"}
      </button>
    </form>
  );
}
