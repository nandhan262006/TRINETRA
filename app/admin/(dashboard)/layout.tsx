import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import AdminNav from "@/components/admin/AdminNav";

export const instant = false;

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: LayoutProps<"/admin">) {
  await requireAdmin();
  return (
    <div className="flex min-h-screen flex-col bg-[#000f23] text-[#E8EBF1] md:flex-row">
      <AdminNav />
      <main className="flex-1 px-5 py-8 md:px-10 md:py-10">{children}</main>
    </div>
  );
}
