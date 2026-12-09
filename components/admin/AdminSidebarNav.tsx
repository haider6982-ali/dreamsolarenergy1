"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  FolderTree,
  Zap,
  Layers,
  BookOpen,
  Inbox,
  LogOut,
  Loader2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface AdminSidebarNavProps {
  onNavigate?: () => void;
}

export default function AdminSidebarNav({ onNavigate }: AdminSidebarNavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    setPendingHref(null);
  }, [pathname]);

  // If on login page, don't show navigation items
  if (pathname === "/admin/login") {
    return null;
  }

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      window.dispatchEvent(new Event("solar:nav-start"));
      const supabase = createClient();
      await supabase.auth.signOut();
      router.push("/admin/login");
      router.refresh();
    } catch (err) {
      console.error("Sign out error:", err);
      setSigningOut(false);
    }
  };

  const navItems = [
    { label: "Dashboard", href: "/admin", icon: LayoutDashboard, exact: true },
    { label: "Orders", href: "/admin/orders", icon: ShoppingBag, exact: false },
    { label: "All Products", href: "/admin/products", icon: Package, exact: false },
    { label: "Categories", href: "/admin/categories", icon: FolderTree, exact: false },
    { label: "Solar Packages", href: "/admin/packages", icon: Zap, exact: false },
    { label: "Our Projects", href: "/admin/projects", icon: Layers, exact: false },
    { label: "Solar Blog", href: "/admin/blogs", icon: BookOpen, exact: false },
    { label: "Inquiries", href: "/admin/inquiries", icon: Inbox, exact: false },
  ];

  return (
    <div className="p-3 space-y-1">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isCurrent = item.exact
          ? pathname === item.href
          : pathname.startsWith(item.href) && (item.href !== "/admin" || pathname === "/admin");
        const isPending = pendingHref === item.href;
        const highlighted = pendingHref ? isPending : isCurrent;

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => {
              if (item.href !== pathname) {
                setPendingHref(item.href);
              }
              onNavigate?.();
            }}
            className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
              highlighted
                ? "bg-solar-amber text-solar-deep font-bold shadow-sm"
                : "text-white/70 hover:text-white hover:bg-white/5"
            }`}
          >
            <Icon className={`w-4 h-4 shrink-0 ${highlighted ? "text-solar-deep" : "text-white/60"}`} />
            <span className="flex-1">{item.label}</span>
            {isPending && (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-solar-deep shrink-0" />
            )}
          </Link>
        );
      })}

      <div className="pt-4 mt-4 border-t border-white/10">
        <button
          type="button"
          disabled={signingOut}
          onClick={() => {
            onNavigate?.();
            handleSignOut();
          }}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors cursor-pointer text-left disabled:opacity-60"
        >
          {signingOut ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <LogOut className="w-4 h-4" />
          )}
          <span>{signingOut ? "Signing Out..." : "Sign Out"}</span>
        </button>
      </div>
    </div>
  );
}
