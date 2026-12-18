import type { MetadataRoute } from "next";
import { getPhotos, getPosts } from "@/lib/content";
import { SITE_URL } from "../components/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [photos, posts] = await Promise.all([getPhotos(), getPosts()]);
  const pages = ["", "/about", "/portfolio", "/contact", "/journal"];
  const entries: MetadataRoute.Sitemap = pages.map((p) => ({
    url: `${SITE_URL}${p}`,
    lastModified: "2026-10-07",
    changeFrequency: p === "" ? "weekly" : "monthly",
    priority: p === "" ? 1 : 0.8,
    ...(p === "/portfolio"
      ? {
          images: photos.map((ph) => `${SITE_URL}${ph.src}`),
        }
      : {}),
  }));
  for (const post of posts) {
    entries.push({
      url: `${SITE_URL}/journal/${post.slug}`,
      lastModified: "2026-10-07",
      changeFrequency: "yearly",
      priority: 0.6,
      images: [post.cover],
    });
  }
  return entries;
}
