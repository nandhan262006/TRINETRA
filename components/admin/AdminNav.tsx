"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "@/app/admin/actions";

const LINKS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/journal", label: "Journal" },
  { href: "/admin/portfolio", label: "Portfolio" },
  { href: "/admin/testimonials", label: "Testimonials" },
];

export default function AdminNav() {
  const pathname = usePathname();
  return (
    <aside className="flex w-full shrink-0 flex-col justify-between border-b border-white/10 px-5 py-6 md:h-screen md:w-60 md:border-r md:border-b-0 md:py-8">
      <div>
        <Link href="/" className="text-[11px] font-medium tracking-[0.28em] text-[#C7CCD6] uppercase">
          Trinetra Admin
        </Link>
        <nav className="mt-8 flex flex-row gap-2 md:flex-col">
          {LINKS.map((link) => {
            const active =
              link.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`inline-flex h-10 items-center rounded-full px-4 text-[12px] font-semibold tracking-[0.12em] uppercase transition-colors ${
                  active
                    ? "bg-[#C7CCD6] text-[#000f23]"
                    : "text-[#C7CCD6] hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>
      <div className="mt-8 md:mt-0">
        <Link
          href="/"
          target="_blank"
          className="block text-[11px] tracking-[0.16em] text-[#C7CCD6] uppercase hover:text-white"
        >
          View site ↗
        </Link>
        <form action={logout} className="mt-2">
          <button
            type="submit"
            className="text-[11px] tracking-[0.16em] text-[#C7CCD6] uppercase hover:text-red-400"
          >
            Sign out
          </button>
        </form>
      </div>
    </aside>
  );
}
