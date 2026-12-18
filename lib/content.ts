import { cacheTag } from "next/cache";
import { getDb } from "./db";
import { normalizePostContent } from "./html";

export type PhotoCategory = "maternity" | "newborn" | "wedding" | "portraits";

export type Post = {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  cover: string;
  coverAlt: string;
  category: string;
  date: string;
  readTime: string;
  /** Rich HTML body. Legacy posts may be stored as a JSON string[]; normalizePostContent() handles both. */
  content: string;
};

export type Photo = {
  id: number;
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

export type Testimonial = {
  id: number;
  quote: string;
  name: string;
  detail: string;
  sort: number;
};

export const PHOTO_CATEGORIES: { id: PhotoCategory | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "wedding", label: "Wedding" },
  { id: "maternity", label: "Maternity" },
  { id: "newborn", label: "Newborn" },
  { id: "portraits", label: "Portraits" },
];

export const PHOTO_CATEGORY_IDS: PhotoCategory[] = ["maternity", "newborn", "wedding", "portraits"];

type Row = Record<string, unknown>;

function str(row: Row, key: string): string {
  return String(row[key] ?? "");
}

function num(row: Row, key: string): number {
  return Number(row[key] ?? 0);
}

function toPost(row: Row): Post {
  return {
    id: num(row, "id"),
    slug: str(row, "slug"),
    title: str(row, "title"),
    excerpt: str(row, "excerpt"),
    cover: str(row, "cover"),
    coverAlt: str(row, "cover_alt"),
    category: str(row, "category"),
    date: str(row, "date"),
    readTime: str(row, "read_time"),
    content: normalizePostContent(str(row, "content")),
  };
}

function toPhoto(row: Row): Photo {
  return {
    id: num(row, "id"),
    src: str(row, "src"),
    title: str(row, "title"),
    alt: str(row, "alt"),
    category: str(row, "category") as PhotoCategory,
    width: num(row, "width"),
    height: num(row, "height"),
    sort: num(row, "sort"),
    showInHero: num(row, "show_in_hero") === 1,
    showInHomePortfolio: num(row, "show_in_home_portfolio") === 1,
  };
}

function toTestimonial(row: Row): Testimonial {
  return {
    id: num(row, "id"),
    quote: str(row, "quote"),
    name: str(row, "name"),
    detail: str(row, "detail"),
    sort: num(row, "sort"),
  };
}

export async function getPosts(): Promise<Post[]> {
  "use cache";
  cacheTag("posts");
  const result = await getDb().execute("SELECT * FROM posts ORDER BY id DESC");
  return result.rows.map(toPost);
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  "use cache";
  cacheTag("posts");
  const result = await getDb().execute({
    sql: "SELECT * FROM posts WHERE slug = ? LIMIT 1",
    args: [slug],
  });
  return result.rows[0] ? toPost(result.rows[0]) : null;
}

export async function getPhotos(): Promise<Photo[]> {
  "use cache";
  cacheTag("photos");
  const result = await getDb().execute("SELECT * FROM photos ORDER BY sort ASC, id ASC");
  return result.rows.map(toPhoto);
}

export async function getHeroPhotos(): Promise<Photo[]> {
  "use cache";
  cacheTag("photos");
  const result = await getDb().execute(
    "SELECT * FROM photos WHERE show_in_hero = 1 ORDER BY sort ASC, id ASC",
  );
  return result.rows.map(toPhoto);
}

export async function getHomeHighlights(): Promise<Photo[]> {
  "use cache";
  cacheTag("photos");
  const result = await getDb().execute(
    "SELECT * FROM photos WHERE show_in_home_portfolio = 1 ORDER BY sort ASC, id ASC",
  );
  return result.rows.map(toPhoto);
}

export async function getTestimonials(): Promise<Testimonial[]> {
  "use cache";
  cacheTag("testimonials");
  const result = await getDb().execute("SELECT * FROM testimonials ORDER BY sort ASC, id ASC");
  return result.rows.map(toTestimonial);
}
