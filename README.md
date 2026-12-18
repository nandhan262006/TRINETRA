# Trinetra Visuals

Studio site + admin for Trinetra Visuals — Next.js 16 (App Router, Cache Components), Tailwind v4, Turso (libSQL) and Cloudflare R2.

## Stack

| Piece | Where |
| --- | --- |
| Public site | `app/(site)/` — journal, portfolio, testimonials all read from the database |
| Admin | `app/admin/` — password login, CRUD for journal posts, portfolio photos, testimonials |
| Database | Turso / libSQL (`lib/db.ts`, schema + reads in `lib/content.ts`) |
| Image uploads | Cloudflare R2, bucket `trinetra` (`lib/r2.ts`) |

## Environment

`.env.local` (gitignored) — all values needed for local dev:

```sh
ADMIN_PASSWORD=<admin login password>
ADMIN_SESSION_SECRET=<random hex — openssl rand -hex 24>

# Local dev uses a SQLite file; production points at Turso:
TURSO_DATABASE_URL=file:./data/trinetra.db
# TURSO_DATABASE_URL=libsql://<db>.turso.io
# TURSO_AUTH_TOKEN=<turso token>

# Cloudflare R2
R2_ACCOUNT_ID=<account id>
R2_ACCESS_KEY_ID=<r2 s3 access key id>
R2_SECRET_ACCESS_KEY=<r2 s3 secret access key>
R2_BUCKET=trinetra
R2_PUBLIC_URL=https://pub-<id>.r2.dev   # bucket's public r2.dev URL
```

## Local workflow

```sh
npm run seed    # create tables + seed from components/posts|photos|testimonials
npm run dev
```

- Public site: `http://localhost:3000`
- Admin: `http://localhost:3000/admin` (password from `ADMIN_PASSWORD`)
- Verify R2 credentials outside sandboxed environments: `node --env-file=.env.local scripts/r2-check.ts`

## How content editing works

- Reads on the public site are cached with `use cache` + `cacheTag('posts' | 'photos' | 'testimonials')`.
- Admin server actions mutate Turso and call `updateTag(...)` so changes show immediately.
- Admin routes opt out of static-shell validation with `export const instant = false` and are gated by an HMAC-signed session cookie checked in `lib/auth.ts`.

## Deploying to Cloudflare (planned)

- Host with `@opennextjs/cloudflare`; provide the same env vars in the Worker settings.
- Point `TURSO_DATABASE_URL` at the production Turso instance before building — prerendered pages need DB access at build time.
- R2 public access must be enabled on the bucket (dashboard → R2 → trinetra → Settings → Public access) and `R2_PUBLIC_URL` set for uploads to be servable.
