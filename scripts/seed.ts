import { createClient } from "@libsql/client";
import { POSTS } from "../components/posts.ts";
import { PHOTOS } from "../components/photos.ts";
import { TESTIMONIALS } from "../components/testimonials.ts";

const url = process.env.TURSO_DATABASE_URL ?? "file:./data/trinetra.db";
const db = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    excerpt TEXT NOT NULL,
    cover TEXT NOT NULL,
    cover_alt TEXT NOT NULL,
    category TEXT NOT NULL,
    date TEXT NOT NULL,
    read_time TEXT NOT NULL,
    content TEXT NOT NULL DEFAULT '[]'
  )`,
  `CREATE TABLE IF NOT EXISTS photos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    src TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    alt TEXT NOT NULL,
    category TEXT NOT NULL,
    width INTEGER NOT NULL,
    height INTEGER NOT NULL,
    sort INTEGER NOT NULL DEFAULT 0,
    show_in_hero INTEGER NOT NULL DEFAULT 0,
    show_in_home_portfolio INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE TABLE IF NOT EXISTS testimonials (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    quote TEXT NOT NULL,
    name TEXT NOT NULL,
    detail TEXT NOT NULL,
    sort INTEGER NOT NULL DEFAULT 0
  )`,
];

for (const statement of SCHEMA) {
  await db.execute(statement);
}

// Migration for existing DBs that predate the toggle columns.
let addedHeroColumn = false;
for (const col of ["show_in_hero", "show_in_home_portfolio"]) {
  try {
    await db.execute(`ALTER TABLE photos ADD COLUMN ${col} INTEGER NOT NULL DEFAULT 0`);
    if (col === "show_in_hero") addedHeroColumn = true;
  } catch {
    // column already exists
  }
}

const HERO_SRCS = [
  "/477b617e-882a-421b-83fc-39a621284892.webp",
  "/60090bfa-2ec0-4f3b-afaf-eac07d98d4f4.webp",
  "/hero-maternity.webp",
  "/0a50f1c3-02c2-46c1-80fe-014ab03503e6.webp",
  "/0ca4084d-9bd3-4537-b135-a6d05844fae8.webp",
  "/285c37f6-3564-41b6-b4ed-88b13926f061.webp",
  "/3629146f-ad39-4ef4-905b-33e02f3cd866.webp",
  "/3ae72689-e1f6-4863-8a39-5decdad47e2f.webp",
  "/474af460-248d-480d-8135-397ad71ce064.webp",
  "/58c982d6-8281-4de6-b303-3e7e0d7dca49.webp",
  "/60296081-7b2a-4a68-be75-b018704c595b.webp",
  "/68ca6d28-d4ac-4ccc-a31f-1fa712c8dbf7.webp",
  "/68f9e3cb-7676-41a0-a88c-550a0b3b518b.webp",
  "/692255a1-8ac2-4af1-b6a7-ae0f766be680.webp",
  "/6b0a8219-a5f1-4710-bdef-fb715be37f54.webp",
  "/6f9c1ecc-b1e4-4c1d-81c3-cbd2b42237ed.webp",
  "/7d98606e-a616-4dd8-a7a6-a95c7fcc7bf9.webp",
  "/867e6d31-f089-44d8-8a1b-4f2bbaea4fd5.webp",
  "/8ee5db12-96b9-4598-8d46-d2bef79450bc.webp",
  "/8ff2291c-720b-4c3b-97bb-a580cf73cf11.webp",
  "/9e3b6b55-95e8-4066-bd0b-4032863a8f49.webp",
  "/a0adc7c8-eab1-4425-8c0c-7594494adbf6.webp",
  "/a5344c2f-2c51-4e2d-a379-c0ed94414d42.webp",
  "/aaefb11a-be42-40f9-b07a-7eaef74ba15c.webp",
  "/b6af6cb7-2ae1-48b9-b7d6-b8732ddfbf61.webp",
  "/c1e99bef-ddc4-406f-b31b-8f579373f1d7.webp",
  "/c582ee81-2227-4607-b2e9-8a4b44b8233b.webp",
  "/d5c0e723-e77d-43bc-86dd-c9c5df674748.webp",
  "/de8e3f0a-b795-43e4-83f5-3e210b56113f.webp",
  "/fc24dd55-2d89-4add-b54d-8c49da5f18aa.webp",
];

const HOME_HIGHLIGHT_SRCS = [
  "/477b617e-882a-421b-83fc-39a621284892.webp",
  "/hero-maternity.webp",
  "/a5344c2f-2c51-4e2d-a379-c0ed94414d42.webp",
  "/285c37f6-3564-41b6-b4ed-88b13926f061.webp",
  "/b6af6cb7-2ae1-48b9-b7d6-b8732ddfbf61.webp",
  "/474af460-248d-480d-8135-397ad71ce064.webp",
];

for (const [i, p] of PHOTOS.entries()) {
  const showInHero = HERO_SRCS.includes(p.src) ? 1 : 0;
  const showInHomePortfolio = HOME_HIGHLIGHT_SRCS.includes(p.src) ? 1 : 0;
  await db.execute({
    sql: `INSERT INTO photos (src, title, alt, category, width, height, sort, show_in_hero, show_in_home_portfolio)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT (src) DO NOTHING`,
    args: [
      p.src,
      p.title,
      p.alt,
      p.category,
      p.width,
      p.height,
      i,
      showInHero,
      showInHomePortfolio,
    ],
  });
}

// Backfill existing DB rows (idempotent): set toggles to match the current
// hardcoded defaults when the toggle columns were just added, without
// overriding any later admin choices.
if (addedHeroColumn) {
  const heroCount = await db.execute(
    "SELECT COUNT(*) AS c FROM photos WHERE show_in_hero = 1",
  );
  if (Number(heroCount.rows[0]?.c ?? 0) === 0) {
    for (const src of HERO_SRCS) {
      await db.execute({
        sql: "UPDATE photos SET show_in_hero = 1 WHERE src = ?",
        args: [src],
      });
    }
  }
  const homeCount = await db.execute(
    "SELECT COUNT(*) AS c FROM photos WHERE show_in_home_portfolio = 1",
  );
  if (Number(homeCount.rows[0]?.c ?? 0) === 0) {
    for (const src of HOME_HIGHLIGHT_SRCS) {
      await db.execute({
        sql: "UPDATE photos SET show_in_home_portfolio = 1 WHERE src = ?",
        args: [src],
      });
    }
  }
}

for (const p of POSTS) {
  await db.execute({
    sql: `INSERT INTO posts (slug, title, excerpt, cover, cover_alt, category, date, read_time, content)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT (slug) DO NOTHING`,
    args: [
      p.slug,
      p.title,
      p.excerpt,
      p.cover,
      p.coverAlt,
      p.category,
      p.date,
      p.readTime,
      JSON.stringify(p.content),
    ],
  });
}

for (const [i, t] of TESTIMONIALS.entries()) {
  await db.execute({
    sql: `INSERT INTO testimonials (quote, name, detail, sort)
          VALUES (?, ?, ?, ?)
          ON CONFLICT DO NOTHING`,
    args: [t.quote, t.name, t.detail, i],
  });
}

const [photos, posts, testimonials] = await Promise.all(
  ["photos", "posts", "testimonials"].map((t) => db.execute(`SELECT COUNT(*) AS c FROM ${t}`)),
);
console.log(
  `Seeded — photos: ${photos.rows[0].c}, posts: ${posts.rows[0].c}, testimonials: ${testimonials.rows[0].c} (${url})`,
);
