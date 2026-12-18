import type { Metadata } from "next";
import Link from "next/link";
import { getDb } from "@/lib/db";
import { headingClass } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Overview" };

async function count(table: string): Promise<number> {
  const result = await getDb().execute(`SELECT COUNT(*) AS c FROM ${table}`);
  return Number(result.rows[0]?.c ?? 0);
}

const SECTIONS = [
  { href: "/admin/journal", label: "Journal", table: "posts" },
  { href: "/admin/portfolio", label: "Portfolio", table: "photos" },
  { href: "/admin/testimonials", label: "Testimonials", table: "testimonials" },
];

export default async function AdminHome() {
  const counts = await Promise.all(
    SECTIONS.map(async (s) => ({ ...s, count: await count(s.table) })),
  );
  return (
    <div className="max-w-4xl">
      <p className="text-[11px] font-medium tracking-[0.32em] text-[#C7CCD6] uppercase">
        Studio Admin
      </p>
      <h1 className={`${headingClass} mt-2`}>Overview</h1>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {counts.map((s) => (
          <Link
            key={s.href}
            href={s.href}
            className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 transition-colors hover:border-[#C7CCD6]/40"
          >
            <p className="font-serif text-4xl text-white">{s.count}</p>
            <p className="mt-1 text-[11px] tracking-[0.18em] text-[#C7CCD6] uppercase">
              {s.label}
            </p>
          </Link>
        ))}
      </div>

      <div className="mt-10 rounded-2xl border border-white/10 bg-white/[0.04] p-6">
        <h2 className="font-serif text-xl text-white">Connection</h2>
        <dl className="mt-4 space-y-2 text-sm text-[#C7CCD6]">
          <div className="flex gap-3">
            <dt className="w-40 shrink-0 text-[#C7CCD6]/70">Database</dt>
            <dd className="truncate text-white">
              {process.env.TURSO_DATABASE_URL ?? "not configured"}
            </dd>
          </div>
          <div className="flex gap-3">
            <dt className="w-40 shrink-0 text-[#C7CCD6]/70">Admin password</dt>
            <dd className="text-white">
              {process.env.ADMIN_PASSWORD ? "configured" : "missing"}
            </dd>
          </div>
          <div className="flex gap-3">
            <dt className="w-40 shrink-0 text-[#C7CCD6]/70">R2 bucket</dt>
            <dd className="text-white">
              {process.env.R2_BUCKET ?? "not configured"} ·{" "}
              {process.env.R2_PUBLIC_URL ? "public URL set" : "no public URL"}
            </dd>
          </div>
        </dl>
        <p className="mt-4 text-[13px] leading-6 text-[#C7CCD6]/80">
          Local dev uses a file database (data/trinetra.db). In production point
          TURSO_DATABASE_URL at your Turso instance and set TURSO_AUTH_TOKEN.
        </p>
      </div>
    </div>
  );
}
