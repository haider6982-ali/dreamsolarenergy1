"use client";

import React from "react";
import { usePathname } from "next/navigation";
import SmoothScroll from "@/components/providers/SmoothScroll";
import { QuoteModalProvider } from "@/components/providers/QuoteModalContext";
import { CartProvider } from "@/components/providers/CartContext";
import Navbar from "@/components/ui/Navbar";
import CustomCursor from "@/components/ui/CustomCursor";
import Grain from "@/components/ui/Grain";
import QuoteModal from "@/components/ui/QuoteModal";
import CartDrawer from "@/components/ui/CartDrawer";
import FooterScene from "@/components/scenes/FooterScene";
import FloatingCTA from "@/components/ui/FloatingCTA";

export default function ClientProviders({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  if (isAdmin) {
    return (
      <QuoteModalProvider>
        <CartProvider>
          <CustomCursor />
          {children}
        </CartProvider>
      </QuoteModalProvider>
    );
  }

  return (
    <SmoothScroll>
      <QuoteModalProvider>
        <CartProvider>
          <Grain />
          <CustomCursor />
          <Navbar />
          <main className="relative z-10">{children}</main>
          <FooterScene />
          <FloatingCTA />
          <CartDrawer />
          <QuoteModal />
        </CartProvider>
      </QuoteModalProvider>
    </SmoothScroll>
  );
}
