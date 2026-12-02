"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import AdminSidebarNav from "@/components/admin/AdminSidebarNav";

export default function AdminShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isLoginPage = pathname === "/admin/login";

  // Close mobile drawer automatically when route changes
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  return (
    <div className="min-h-screen bg-solar-alabaster text-solar-navy flex flex-col md:flex-row">
      {/* Mobile Static Top Bar (with 3-line menu trigger like main website) */}
      <header className="md:hidden sticky top-0 z-40 bg-solar-deep text-white border-b border-white/10 px-4 py-3 flex items-center justify-between shadow-sm">
        <Link href="/admin" className="flex items-center gap-2.5">
          <div className="relative w-8 h-8 rounded-full overflow-hidden border border-solar-amber/40 bg-white p-0.5 shrink-0">
            <Image
              src="/dream-solar-logo.jpg"
              alt="Dream Solar"
              fill
              className="object-cover"
              sizes="32px"
            />
          </div>
          <div>
            <span className="font-display font-black text-xs tracking-tight text-white block leading-tight">
              DREAM SOLAR
            </span>
            <span className="text-[9px] uppercase font-bold text-solar-amber tracking-wider block">
              Admin Console
            </span>
          </div>
        </Link>

        {!isLoginPage && (
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="flex flex-col items-end gap-1.5 p-2 focus:outline-none cursor-pointer"
            aria-label="Toggle Admin Navigation"
            aria-expanded={mobileMenuOpen}
          >
            <span
              className={`w-6 h-0.5 bg-white transition-transform duration-300 ${
                mobileMenuOpen ? "rotate-45 translate-y-2" : ""
              }`}
            />
            <span
              className={`w-4 h-0.5 bg-solar-amber transition-opacity duration-300 ${
                mobileMenuOpen ? "opacity-0" : "opacity-100"
              }`}
            />
            <span
              className={`w-6 h-0.5 bg-white transition-transform duration-300 ${
                mobileMenuOpen ? "-rotate-45 -translate-y-2" : ""
              }`}
            />
          </button>
        )}
      </header>

      {/* Mobile Collapsible Drawer */}
      {!isLoginPage && mobileMenuOpen && (
        <>
          <div
            className="md:hidden fixed inset-0 top-[57px] bg-black/50 backdrop-blur-xs z-30"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="md:hidden fixed inset-x-0 top-[57px] bg-solar-deep text-white border-b border-white/10 shadow-2xl z-40 max-h-[calc(100vh-57px)] overflow-y-auto animate-fade-in">
            <AdminSidebarNav onNavigate={() => setMobileMenuOpen(false)} />
            <div className="p-4 border-t border-white/10 text-xs text-white/60 space-y-2">
              <Link
                href="/"
                target="_blank"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white transition-colors"
              >
                <span>View Public Store</span>
                <span className="text-solar-amber">&rarr;</span>
              </Link>
              <p className="text-[10px] text-center text-white/40 pt-1">
                Dream Solar Energy • Vehari
              </p>
            </div>
          </div>
        </>
      )}

      {/* Desktop Sticky Sidebar */}
      <aside className="hidden md:flex w-64 bg-solar-deep text-white border-r border-white/10 shrink-0 flex-col justify-between z-20 md:sticky md:top-0 md:h-screen md:overflow-y-auto">
        <div>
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

          <AdminSidebarNav />
        </div>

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
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-10">
        <div className="max-w-6xl mx-auto">{children}</div>
      </main>
    </div>
  );
}
