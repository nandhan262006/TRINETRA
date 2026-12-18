"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";
import {
  createSession,
  destroySession,
  requireAdmin,
  verifyPassword,
} from "@/lib/auth";
import { PHOTO_CATEGORY_IDS } from "@/lib/content";
import { hasVisibleRichText, sanitizeRichHtml } from "@/lib/html";
import { getR2PublicUrl, r2KeyFromSrc, uploadToR2, deleteFromR2 } from "@/lib/r2";

export type ActionState = { error?: string };

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function dbErrorMessage(err: unknown): string {
  const msg = err instanceof Error ? err.message : "";
  if (msg.includes("UNIQUE constraint failed: posts.slug"))
    return "A post with this slug already exists.";
  if (msg.includes("UNIQUE constraint failed: photos.src"))
    return "A photo with this src already exists.";
  return msg || "Database error.";
}

function num(fd: FormData, key: string): number {
  const value = Number(String(fd.get(key) ?? "").trim());
  return Number.isFinite(value) ? value : 0;
}

function text(fd: FormData, key: string): string {
  return String(fd.get(key) ?? "").trim();
}

/* ---------------------------------- auth ---------------------------------- */

export async function login(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const password = text(formData, "password");
  if (!process.env.ADMIN_PASSWORD?.trim())
    return { error: "ADMIN_PASSWORD is not configured on the server." };
  if (!(await verifyPassword(password))) return { error: "Wrong password." };
  await createSession();
  redirect("/admin");
}

export async function logout(): Promise<void> {
  await destroySession();
  redirect("/admin/login");
}

/* ---------------------------------- posts --------------------------------- */

function postFields(formData: FormData) {
  const content = sanitizeRichHtml(String(formData.get("content") ?? ""));
  return {
    slug: slugify(text(formData, "slug")),
    title: text(formData, "title"),
    excerpt: text(formData, "excerpt"),
    cover: text(formData, "cover"),
    coverAlt: text(formData, "coverAlt"),
    category: text(formData, "category"),
    date: text(formData, "date"),
    readTime: text(formData, "readTime"),
    content,
  };
}

function validatePost(p: ReturnType<typeof postFields>, options?: { allowGeneratedSlug?: boolean }): string | null {
  if (!p.title) return "Title is required.";
  if (!options?.allowGeneratedSlug && !p.slug) return "Slug is required.";
  if (!p.excerpt) return "Excerpt is required.";
  if (!hasVisibleRichText(p.content)) return "Content is required.";
  return null;
}

export async function createPost(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const p = postFields(formData);
  const slug = p.slug || slugify(p.title);
  const invalid = validatePost({ ...p, slug }, { allowGeneratedSlug: true });
  if (invalid) return { error: invalid };
  if (!slug) return { error: "Could not build a slug from the title." };
  try {
    await getDb().execute({
      sql: `INSERT INTO posts (slug, title, excerpt, cover, cover_alt, category, date, read_time, content)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [slug, p.title, p.excerpt, p.cover, p.coverAlt, p.category, p.date, p.readTime, p.content],
    });
    updateTag("posts");
  } catch (err) {
    return { error: dbErrorMessage(err) };
  }
  redirect("/admin/journal");
}

export async function updatePost(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const id = num(formData, "id");
  if (!id) return { error: "Missing post id." };
  const p = postFields(formData);
  const invalid = validatePost(p);
  if (invalid) return { error: invalid };
  try {
    await getDb().execute({
      sql: `UPDATE posts SET slug = ?, title = ?, excerpt = ?, cover = ?, cover_alt = ?, category = ?, date = ?, read_time = ?, content = ?
            WHERE id = ?`,
      args: [p.slug, p.title, p.excerpt, p.cover, p.coverAlt, p.category, p.date, p.readTime, p.content, id],
    });
    updateTag("posts");
  } catch (err) {
    return { error: dbErrorMessage(err) };
  }
  redirect("/admin/journal");
}

export async function deletePost(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = num(formData, "id");
  if (id) {
    await getDb().execute({ sql: "DELETE FROM posts WHERE id = ?", args: [id] });
    updateTag("posts");
  }
  redirect("/admin/journal");
}

/* ---------------------------------- photos -------------------------------- */

function photoFields(formData: FormData) {
  return {
    src: text(formData, "src"),
    title: text(formData, "title"),
    alt: text(formData, "alt"),
    category: text(formData, "category"),
    width: num(formData, "width"),
    height: num(formData, "height"),
    sort: num(formData, "sort"),
    showInHero: formData.get("show_in_hero") === "on",
    showInHomePortfolio: formData.get("show_in_home_portfolio") === "on",
  };
}

function validatePhoto(p: ReturnType<typeof photoFields>): string | null {
  if (!p.src) return "Src is required (e.g. /filename.webp).";
  if (!p.title) return "Title is required.";
  if (!p.alt) return "Alt text is required.";
  if (!PHOTO_CATEGORY_IDS.includes(p.category as never))
    return `Category must be one of: ${PHOTO_CATEGORY_IDS.join(", ")}.`;
  if (!Number.isInteger(p.width) || !Number.isInteger(p.height) || p.width <= 0 || p.height <= 0)
    return "Could not detect image dimensions. Re-select the image and try again.";
  if (p.width > 12000 || p.height > 12000) return "Image dimensions are too large.";
  return null;
}

export async function createPhoto(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const p = photoFields(formData);
  const invalid = validatePhoto(p);
  if (invalid) return { error: invalid };
  try {
    await getDb().execute({
      sql: `INSERT INTO photos (src, title, alt, category, width, height, sort, show_in_hero, show_in_home_portfolio)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [p.src, p.title, p.alt, p.category, p.width, p.height, p.sort, p.showInHero ? 1 : 0, p.showInHomePortfolio ? 1 : 0],
    });
    updateTag("photos");
  } catch (err) {
    return { error: dbErrorMessage(err) };
  }
  redirect("/admin/portfolio");
}

export async function updatePhoto(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const id = num(formData, "id");
  if (!id) return { error: "Missing photo id." };
  const p = photoFields(formData);
  const invalid = validatePhoto(p);
  if (invalid) return { error: invalid };
  try {
    await getDb().execute({
      sql: `UPDATE photos SET src = ?, title = ?, alt = ?, category = ?, width = ?, height = ?, sort = ?, show_in_hero = ?, show_in_home_portfolio = ?
            WHERE id = ?`,
      args: [p.src, p.title, p.alt, p.category, p.width, p.height, p.sort, p.showInHero ? 1 : 0, p.showInHomePortfolio ? 1 : 0, id],
    });
    updateTag("photos");
  } catch (err) {
    return { error: dbErrorMessage(err) };
  }
  redirect("/admin/portfolio");
}

export async function deletePhoto(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = num(formData, "id");
  if (id) {
    const result = await getDb().execute({
      sql: "SELECT src FROM photos WHERE id = ?",
      args: [id],
    });
    const src = result.rows[0] ? String(result.rows[0].src ?? "") : "";
    const key = src ? r2KeyFromSrc(src) : null;
    if (key) await deleteFromR2(key);
    await getDb().execute({ sql: "DELETE FROM photos WHERE id = ?", args: [id] });
    updateTag("photos");
  }
  redirect("/admin/portfolio");
}

const ALLOWED_UPLOAD_TYPES = new Set([
  "image/webp",
  "image/jpeg",
  "image/png",
  "image/avif",
]);

export async function uploadPhoto(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0)
    return { error: "Choose an image file to upload." };
  if (!ALLOWED_UPLOAD_TYPES.has(file.type))
    return { error: "Only webp, jpeg, png or avif files are allowed." };
  if (file.size > 10 * 1024 * 1024)
    return { error: "File is larger than 10 MB." };

  const title = text(formData, "title");
  const alt = text(formData, "alt");
  const category = text(formData, "category");
  if (!title) return { error: "Title is required." };
  if (!alt) return { error: "Alt text is required." };
  if (!PHOTO_CATEGORY_IDS.includes(category as never))
    return { error: `Category must be one of: ${PHOTO_CATEGORY_IDS.join(", ")}.` };

  const publicUrl = getR2PublicUrl();
  if (!publicUrl)
    return {
      error:
        "R2_PUBLIC_URL is not set — enable r2.dev public access on the bucket and paste the URL into .env.local.",
    };

  const width = num(formData, "width");
  const height = num(formData, "height");
  if (!Number.isInteger(width) || !Number.isInteger(height) || width <= 0 || height <= 0)
    return { error: "Could not detect image dimensions. Re-select the image and try again." };
  if (width > 12000 || height > 12000) return { error: "Image dimensions are too large." };
  const showInHero = formData.get("show_in_hero") === "on";
  const showInHomePortfolio = formData.get("show_in_home_portfolio") === "on";

  const ext = file.name.includes(".")
    ? file.name.split(".").pop()!.toLowerCase().replace(/[^a-z0-9]/g, "")
    : "bin";
  const safeName = slugify(file.name.replace(/\.[^.]+$/, "")) || "photo";
  const key = `portfolio/${Date.now()}-${safeName}.${ext || "bin"}`;

  let uploadedKey: string | null = null;
  try {
    uploadedKey = await uploadToR2(key, file, file.type);
    await getDb().execute({
      sql: `INSERT INTO photos (src, title, alt, category, width, height, sort, show_in_hero, show_in_home_portfolio)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [`${publicUrl}/${key}`, title, alt, category, width, height, num(formData, "sort"), showInHero ? 1 : 0, showInHomePortfolio ? 1 : 0],
    });
    updateTag("photos");
  } catch (err) {
    if (uploadedKey) {
      try {
        await deleteFromR2(uploadedKey);
      } catch {
        // orphan cleanup best-effort; return original error
      }
    }
    return { error: dbErrorMessage(err) };
  }
  redirect("/admin/portfolio");
}

/* ------------------------------ testimonials ------------------------------ */

function testimonialFields(formData: FormData) {
  return {
    quote: text(formData, "quote"),
    name: text(formData, "name"),
    detail: text(formData, "detail"),
    sort: num(formData, "sort"),
  };
}

function validateTestimonial(t: ReturnType<typeof testimonialFields>): string | null {
  if (!t.quote) return "Quote is required.";
  if (!t.name) return "Name is required.";
  if (!t.detail) return "Detail is required.";
  return null;
}

export async function createTestimonial(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const t = testimonialFields(formData);
  const invalid = validateTestimonial(t);
  if (invalid) return { error: invalid };
  try {
    await getDb().execute({
      sql: `INSERT INTO testimonials (quote, name, detail, sort)
            VALUES (?, ?, ?, ?)`,
      args: [t.quote, t.name, t.detail, t.sort],
    });
    updateTag("testimonials");
  } catch (err) {
    return { error: dbErrorMessage(err) };
  }
  redirect("/admin/testimonials");
}

export async function updateTestimonial(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const id = num(formData, "id");
  if (!id) return { error: "Missing testimonial id." };
  const t = testimonialFields(formData);
  const invalid = validateTestimonial(t);
  if (invalid) return { error: invalid };
  try {
    await getDb().execute({
      sql: `UPDATE testimonials SET quote = ?, name = ?, detail = ?, sort = ?
            WHERE id = ?`,
      args: [t.quote, t.name, t.detail, t.sort, id],
    });
    updateTag("testimonials");
  } catch (err) {
    return { error: dbErrorMessage(err) };
  }
  redirect("/admin/testimonials");
}

export async function deleteTestimonial(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = num(formData, "id");
  if (id) {
    await getDb().execute({ sql: "DELETE FROM testimonials WHERE id = ?", args: [id] });
    updateTag("testimonials");
  }
  redirect("/admin/testimonials");
}
