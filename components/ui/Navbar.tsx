"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ShoppingBag,
  ChevronDown,
  Zap,
  Battery,
  Flame,
  Droplets,
  Sun,
  Cpu,
  Layers,
  Loader2,
} from "lucide-react";
import { siteContent } from "@/content/site";
import { productCategories } from "@/content/products";
import Magnetic from "@/components/ui/Magnetic";
import { useQuoteModal } from "@/components/providers/QuoteModalContext";
import { useCart } from "@/components/providers/CartContext";

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  inverters: <Zap className="w-3.5 h-3.5 text-solar-amber" />,
  batteries: <Battery className="w-3.5 h-3.5 text-emerald-500" />,
  stoves: <Flame className="w-3.5 h-3.5 text-orange-500" />,
  geysers: <Droplets className="w-3.5 h-3.5 text-blue-500" />,
  heaters: <Sun className="w-3.5 h-3.5 text-amber-500" />,
  "solar-vfd": <Cpu className="w-3.5 h-3.5 text-emerald-600" />,
  "solar-panels": <Layers className="w-3.5 h-3.5 text-indigo-500" />,
};

export default function Navbar() {
  const { openModal } = useQuoteModal();
  const { totalItems, openCart } = useCart();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [productsDropdownOpen, setProductsDropdownOpen] = useState(false);
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close menus on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setProductsDropdownOpen(false);
    setPendingHref(null);
  }, [pathname]);

  const markNavigating = (href: string) => {
    if (href !== pathname) setPendingHref(href);
  };

  // Click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setProductsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const isSolidNav = scrolled || pathname !== "/";

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isSolidNav
          ? "bg-white/95 backdrop-blur-md border-b border-solar-border py-3 shadow-xs"
          : "bg-transparent py-4 sm:py-6"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Brand Lockup with Dream Solar Logo */}
        <Link
          href="/"
          className="flex items-center gap-3 group cursor-pointer shrink-0"
          data-cursor="home"
        >
          <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full overflow-hidden border border-solar-border bg-white shadow-2xs shrink-0 transition-transform duration-300 group-hover:scale-105">
            <Image
              src="/dream-solar-logo.jpg"
              alt="Dream Solar Energy"
              fill
              className="object-cover"
              sizes="40px"
              priority
            />
          </div>
          <div className="flex flex-col">
            <span className="font-display font-black text-xs sm:text-base tracking-tight text-solar-navy leading-none">
              DREAM SOLAR ENERGY
            </span>
            <span className="font-sans text-[9px] sm:text-[10px] uppercase tracking-wider text-solar-muted font-semibold mt-0.5">
              VEHARI • SOUTH PUNJAB
            </span>
          </div>
        </Link>

        {/* Desktop Central Navigation */}
        <nav className="hidden lg:flex items-center gap-6 bg-white/90 border border-solar-border backdrop-blur-md px-6 py-2.5 rounded-full shadow-[0_2px_12px_rgba(11,23,46,0.03)]">
          <Link
            href="/"
            onClick={() => markNavigating("/")}
            className={`inline-flex items-center gap-1.5 font-sans text-xs uppercase tracking-wider font-semibold transition-colors relative py-0.5 ${
              (pendingHref ? pendingHref === "/" : pathname === "/")
                ? "text-solar-navy"
                : "text-solar-muted hover:text-solar-navy"
            }`}
          >
            <span>Home</span>
            {pendingHref === "/" && <Loader2 className="w-3 h-3 animate-spin text-solar-amber" />}
          </Link>

          <Link
            href="/services"
            onClick={() => markNavigating("/services")}
            className={`inline-flex items-center gap-1.5 font-sans text-xs uppercase tracking-wider font-semibold transition-colors relative py-0.5 ${
              (pendingHref ? pendingHref === "/services" : pathname === "/services")
                ? "text-solar-navy"
                : "text-solar-muted hover:text-solar-navy"
            }`}
          >
            <span>Services &amp; Packages</span>
            {pendingHref === "/services" && <Loader2 className="w-3 h-3 animate-spin text-solar-amber" />}
          </Link>

          {/* Products with Interactive Dropdown */}
          <div
            ref={dropdownRef}
            className="relative"
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") setProductsDropdownOpen(true);
            }}
            onPointerLeave={(e) => {
              if (e.pointerType === "mouse") setProductsDropdownOpen(false);
            }}
          >
            <Link
              href="/products"
              onClick={() => {
                markNavigating("/products");
                setProductsDropdownOpen(false);
              }}
              className={`inline-flex items-center gap-1 font-sans text-xs uppercase tracking-wider font-semibold transition-colors py-0.5 ${
                (pendingHref ? pendingHref.startsWith("/products") : pathname.startsWith("/products"))
                  ? "text-solar-navy"
                  : "text-solar-muted hover:text-solar-navy"
              }`}
            >
              <span>Products</span>
              {pendingHref?.startsWith("/products") ? (
                <Loader2 className="w-3 h-3 animate-spin text-solar-amber" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 opacity-70" />
              )}
            </Link>

            {/* Dropdown Menu */}
            {productsDropdownOpen && (
              <div className="absolute top-full left-1/2 -translate-x-1/2 pt-3 w-80 animate-fade-in z-50">
                <div className="bg-white border border-solar-border rounded-2xl p-3 shadow-xl backdrop-blur-md space-y-1">
                  <div className="px-2.5 py-1.5 flex items-center justify-between border-b border-solar-border/60 mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-solar-muted">
                      Categories
                    </span>
                    <Link
                      href="/products"
                      onClick={() => {
                        markNavigating("/products");
                        setProductsDropdownOpen(false);
                      }}
                      className="text-[10px] font-bold text-solar-gold hover:underline"
                    >
                      All Products &rarr;
                    </Link>
                  </div>

                  {productCategories.map((cat) => {
                    const catHref = `/products/category/${cat.slug}`;
                    return (
                      <Link
                        key={cat.slug}
                        href={catHref}
                        onClick={() => {
                          markNavigating(catHref);
                          setProductsDropdownOpen(false);
                        }}
                        className="flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-semibold text-solar-navy hover:bg-solar-subtle transition-colors group"
                      >
                        <div className="flex items-center gap-2">
                          {CATEGORY_ICONS[cat.slug] || <Zap className="w-3.5 h-3.5" />}
                          <span>{cat.name}</span>
                        </div>
                        <span className="text-[10px] text-solar-muted font-normal bg-solar-alabaster px-1.5 py-0.5 rounded border border-solar-border/50">
                          {cat.count}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <Link
            href="/projects"
            onClick={() => markNavigating("/projects")}
            className={`inline-flex items-center gap-1.5 font-sans text-xs uppercase tracking-wider font-semibold transition-colors relative py-0.5 ${
              (pendingHref ? pendingHref.startsWith("/projects") : pathname.startsWith("/projects"))
                ? "text-solar-navy"
                : "text-solar-muted hover:text-solar-navy"
            }`}
          >
            <span>Projects</span>
            {pendingHref?.startsWith("/projects") && <Loader2 className="w-3 h-3 animate-spin text-solar-amber" />}
          </Link>

          <Link
            href="/blog"
            onClick={() => markNavigating("/blog")}
            className={`inline-flex items-center gap-1.5 font-sans text-xs uppercase tracking-wider font-semibold transition-colors relative py-0.5 ${
              (pendingHref ? pendingHref.startsWith("/blog") : pathname.startsWith("/blog"))
                ? "text-solar-navy"
                : "text-solar-muted hover:text-solar-navy"
            }`}
          >
            <span>Blog</span>
            {pendingHref?.startsWith("/blog") && <Loader2 className="w-3 h-3 animate-spin text-solar-amber" />}
          </Link>

          <Link
            href="/calculator"
            onClick={() => markNavigating("/calculator")}
            className={`inline-flex items-center gap-1.5 font-sans text-xs uppercase tracking-wider font-semibold transition-colors relative py-0.5 ${
              (pendingHref ? pendingHref === "/calculator" : pathname === "/calculator")
                ? "text-solar-navy"
                : "text-solar-muted hover:text-solar-navy"
            }`}
          >
            <span>Calculator</span>
            {pendingHref === "/calculator" && <Loader2 className="w-3 h-3 animate-spin text-solar-amber" />}
          </Link>

          <Link
            href="/contact"
            onClick={() => markNavigating("/contact")}
            className={`inline-flex items-center gap-1.5 font-sans text-xs uppercase tracking-wider font-semibold transition-colors relative py-0.5 ${
              (pendingHref ? pendingHref === "/contact" : pathname === "/contact")
                ? "text-solar-navy"
                : "text-solar-muted hover:text-solar-navy"
            }`}
          >
            <span>Contact</span>
            {pendingHref === "/contact" && <Loader2 className="w-3 h-3 animate-spin text-solar-amber" />}
          </Link>
        </nav>

        {/* Action Controls: Cart Button & Free Quote */}
        <div className="flex items-center gap-2 sm:gap-3.5">
          {/* Inquiry Cart Button */}
          <button
            onClick={openCart}
            data-cursor="cart"
            className="relative flex items-center justify-center w-10 h-10 rounded-full bg-white border border-solar-border hover:border-solar-navy/30 text-solar-navy shadow-2xs hover:shadow-sm transition-all cursor-pointer"
            aria-label={`Open Inquiry Cart (${totalItems} items)`}
          >
            <ShoppingBag className="w-4 h-4 text-solar-navy" />
            {totalItems > 0 && (
              <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 bg-solar-amber text-solar-deep text-[10px] font-black rounded-full flex items-center justify-center shadow-xs animate-scale-in">
                {totalItems}
              </span>
            )}
          </button>

          {/* Magnetic Quote CTA */}
          <div className="hidden sm:block">
            <Magnetic strength={0.3}>
              <button
                onClick={() => openModal()}
                data-cursor="audit"
                className="font-sans text-xs uppercase tracking-wider font-bold bg-solar-navy text-white hover:bg-solar-amber hover:text-solar-navy px-5 py-2.5 rounded-full transition-all duration-300 shadow-xs cursor-pointer"
              >
                {siteContent.navigation.ctaQuote}
              </button>
            </Magnetic>
          </div>

          {/* Mobile Menu Trigger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden flex flex-col items-end gap-1.5 p-2 focus:outline-none cursor-pointer"
            aria-label="Toggle Navigation"
          >
            <span
              className={`w-6 h-0.5 bg-solar-navy transition-transform duration-300 ${
                mobileMenuOpen ? "rotate-45 translate-y-2" : ""
              }`}
            />
            <span
              className={`w-4 h-0.5 bg-solar-navy transition-opacity duration-300 ${
                mobileMenuOpen ? "opacity-0" : "opacity-100"
              }`}
            />
            <span
              className={`w-6 h-0.5 bg-solar-navy transition-transform duration-300 ${
                mobileMenuOpen ? "-rotate-45 -translate-y-2" : ""
              }`}
            />
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-x-0 top-16 bg-solar-alabaster border-b border-solar-border px-6 py-6 shadow-2xl flex flex-col gap-6 animate-fade-in z-50 max-h-[85vh] overflow-y-auto"
          onClick={(e) => {
            if ((e.target as HTMLElement).closest("a")) {
              setMobileMenuOpen(false);
            }
          }}
        >
          {/* Main Links */}
          <div className="flex flex-col gap-3">
            <Link
              href="/"
              className={`font-display text-xl font-bold transition-colors ${
                pathname === "/" ? "text-solar-amber" : "text-solar-navy"
              }`}
            >
              Home
            </Link>
            <Link
              href="/about"
              className={`font-display text-xl font-bold transition-colors ${
                pathname === "/about" ? "text-solar-amber" : "text-solar-navy"
              }`}
            >
              About Us
            </Link>

            {/* Products Category Sub-list */}
            <div className="space-y-2 pt-1">
              <Link
                href="/products"
                className={`font-display text-xl font-bold flex items-center justify-between ${
                  pathname === "/products" ? "text-solar-amber" : "text-solar-navy"
                }`}
              >
                <span>Products Catalog</span>
                <span className="text-xs bg-solar-subtle border border-solar-border px-2 py-0.5 rounded font-mono">
                  All
                </span>
              </Link>

              <div className="grid grid-cols-2 gap-2 pl-2 pt-1">
                {productCategories.map((cat) => (
                  <Link
                    key={cat.slug}
                    href={`/products/category/${cat.slug}`}
                    className="text-xs font-semibold text-solar-muted hover:text-solar-navy py-1"
                  >
                    • {cat.name}
                  </Link>
                ))}
              </div>
            </div>

            <Link
              href="/services"
              className={`font-display text-xl font-bold transition-colors ${
                pathname === "/services" ? "text-solar-amber" : "text-solar-navy"
              }`}
            >
              Services &amp; Packages
            </Link>
            <Link
              href="/projects"
              className={`font-display text-xl font-bold transition-colors ${
                pathname.startsWith("/projects") ? "text-solar-amber" : "text-solar-navy"
              }`}
            >
              Our Projects
            </Link>
            <Link
              href="/blog"
              className={`font-display text-xl font-bold transition-colors ${
                pathname.startsWith("/blog") ? "text-solar-amber" : "text-solar-navy"
              }`}
            >
              Solar Blog &amp; Guides
            </Link>
            <Link
              href="/calculator"
              className={`font-display text-xl font-bold transition-colors ${
                pathname === "/calculator" ? "text-solar-amber" : "text-solar-navy"
              }`}
            >
              Solar Calculator
            </Link>
            <Link
              href="/contact"
              className={`font-display text-xl font-bold transition-colors ${
                pathname === "/contact" ? "text-solar-amber" : "text-solar-navy"
              }`}
            >
              Contact
            </Link>
          </div>

          {/* Cart & Quick Contact Buttons */}
          <div className="pt-4 border-t border-solar-border flex flex-col gap-2.5">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                openCart();
              }}
              className="w-full flex items-center justify-center gap-2 font-display text-xs uppercase tracking-wider font-bold bg-solar-subtle border border-solar-border text-solar-navy py-3 rounded-xl"
            >
              <ShoppingBag className="w-4 h-4 text-solar-amber" />
              <span>Inquiry Cart ({totalItems} items)</span>
            </button>

            <button
              onClick={() => {
                setMobileMenuOpen(false);
                openModal();
              }}
              className="w-full text-center font-display text-xs uppercase tracking-wider font-bold bg-solar-deep text-white py-3 rounded-xl"
            >
              {siteContent.navigation.ctaQuote}
            </button>

            <a
              href={`tel:${siteContent.meta.phone}`}
              className="w-full text-center font-display text-xs uppercase tracking-wider font-bold border border-solar-border bg-white text-solar-navy py-3 rounded-xl"
            >
              Call: {siteContent.navigation.ctaCall}
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
