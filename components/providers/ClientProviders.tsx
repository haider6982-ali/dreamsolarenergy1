"use client";

import React, { useEffect } from "react";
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
import NavigationProgress from "@/components/ui/NavigationProgress";

export default function ClientProviders({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  // Unlock immediate CSS :active press states on iOS Safari & mobile WebKit
  useEffect(() => {
    const noop = () => {};
    document.addEventListener("touchstart", noop, { passive: true });
    return () => document.removeEventListener("touchstart", noop);
  }, []);

  if (isAdmin) {
    return (
      <QuoteModalProvider>
        <CartProvider>
          <NavigationProgress />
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
          <NavigationProgress />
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
