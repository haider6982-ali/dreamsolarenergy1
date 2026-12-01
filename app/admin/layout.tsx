import React from "react";
import Link from "next/link";
import Image from "next/image";
import AdminSidebarNav from "@/components/admin/AdminSidebarNav";

export const metadata = {
  title: "Admin Dashboard | Dream Solar Energy",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-solar-alabaster text-solar-navy flex flex-col md:flex-row">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-solar-deep text-white border-r border-white/10 shrink-0 flex flex-col justify-between z-20 md:sticky md:top-0 md:h-screen md:overflow-y-auto">
        <div>
          {/* Brand Header */}
          <div className="p-5 border-b border-white/10 flex items-center justify-between">
            <Link href="/admin" className="flex items-center gap-3">
              <div className="relative w-9 h-9 rounded-full overflow-hidden border border-solar-amber/40 bg-white p-0.5 shrink-0">
                <Image
                  src="/dream-solar-logo.jpg"
                  alt="Dream Solar"
                  fill
                  className="object-cover"
                  sizes="36px"
                />
              </div>
              <div>
                <span className="font-display font-black text-sm tracking-tight text-white block">
                  DREAM SOLAR
                </span>
                <span className="text-[10px] uppercase font-bold text-solar-amber tracking-wider block">
                  Admin Console
                </span>
              </div>
            </Link>
          </div>

          {/* Navigation Links */}
          <AdminSidebarNav />
        </div>

        {/* Footer / Store Link */}
        <div className="p-4 border-t border-white/10 text-xs text-white/60 space-y-2">
          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-between p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white transition-colors"
          >
            <span>View Public Store</span>
            <span className="text-solar-amber">&rarr;</span>
          </Link>
          <p className="text-[10px] text-center text-white/40 pt-1">
            Dream Solar Energy • Vehari
          </p>
        </div>
      </aside>

      {/* Main Content Viewport */}
      <main className="flex-1 min-w-0 p-5 sm:p-8 lg:p-10">
        <div className="max-w-6xl mx-auto">{children}</div>
      </main>
    </div>
  );
}
