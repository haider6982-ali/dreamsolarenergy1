"use client";

import React from "react";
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
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface AdminSidebarNavProps {
  onNavigate?: () => void;
}

export default function AdminSidebarNav({ onNavigate }: AdminSidebarNavProps) {
  const pathname = usePathname();
  const router = useRouter();

  // If on login page, don't show navigation items
  if (pathname === "/admin/login") {
    return null;
  }

  const handleSignOut = async () => {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.push("/admin/login");
      router.refresh();
    } catch (err) {
      console.error("Sign out error:", err);
    }
  };

  const navItems = [
    { label: "Dashboard", href: "/admin", icon: LayoutDashboard, exact: true },
    { label: "Orders", href: "/admin/orders", icon: ShoppingBag, exact: false },
    { label: "All Products", href: "/admin/products", icon: Package, exact: false },
    { label: "Categories", href: "/admin/categories", icon: FolderTree, exact: false },
    { label: "Solar Packages", href: "/admin/packages", icon: Zap, exact: false },
    { label: "Real Projects", href: "/admin/projects", icon: Layers, exact: false },
    { label: "Solar Blog", href: "/admin/blogs", icon: BookOpen, exact: false },
    { label: "Inquiries", href: "/admin/inquiries", icon: Inbox, exact: false },
  ];

  return (
    <div className="p-3 space-y-1">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = item.exact
          ? pathname === item.href
          : pathname.startsWith(item.href) && (item.href !== "/admin" || pathname === "/admin");

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => onNavigate?.()}
            className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
              isActive
                ? "bg-solar-amber text-solar-deep font-bold shadow-sm"
                : "text-white/70 hover:text-white hover:bg-white/5"
            }`}
          >
            <Icon className={`w-4 h-4 ${isActive ? "text-solar-deep" : "text-white/60"}`} />
            <span>{item.label}</span>
          </Link>
        );
      })}

      <div className="pt-4 mt-4 border-t border-white/10">
        <button
          onClick={() => {
            onNavigate?.();
            handleSignOut();
          }}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors cursor-pointer text-left"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
}
