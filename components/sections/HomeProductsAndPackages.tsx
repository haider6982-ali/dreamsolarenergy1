"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  MessageSquare,
  CheckCircle2,
} from "lucide-react";
import { allProducts } from "@/content/products";
import { solarPackages } from "@/content/packages";
import ProductCard from "@/components/ui/ProductCard";
import { useQuoteModal } from "@/components/providers/QuoteModalContext";

export default function HomeProductsAndPackages() {
  const { openModal } = useQuoteModal();
  const [activeTab, setActiveTab] = useState<"featured" | "inverters" | "appliances">("featured");

  // Pick popular featured products from diverse categories
  const featuredProducts = allProducts.slice(0, 4);
  const inverterProducts = allProducts.filter((p) => p.categorySlug === "inverters").slice(0, 4);
  const applianceProducts = allProducts
    .filter((p) => p.categorySlug === "stoves" || p.categorySlug === "geysers")
    .slice(0, 4);

  const displayProducts =
    activeTab === "inverters"
      ? inverterProducts
      : activeTab === "appliances"
      ? applianceProducts
      : featuredProducts;

  return (
    <section className="bg-solar-alabaster border-t border-solar-border py-16 sm:py-20 px-5 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-solar-amber mb-2">
              <span className="w-5 h-0.5 bg-solar-amber rounded-full" />
              <span>Complete Solar & Appliance Ecosystem</span>
            </div>
            <h2 className="font-display font-black text-2xl sm:text-3xl lg:text-4xl text-solar-navy tracking-tight uppercase">
              Turnkey Packages Next To Products
            </h2>
            <p className="font-sans text-xs sm:text-sm text-solar-muted max-w-2xl mt-2 leading-relaxed">
              Compare complete turnkey residential & commercial solar setups directly alongside individual hardware components, hybrid inverters, batteries, and electric appliances.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 bg-solar-navy hover:bg-solar-deep text-white font-display font-semibold text-xs px-5 py-3 rounded-xl transition-all shadow-xs"
            >
              <span>Explore All {allProducts.length} Items</span>
              <ArrowRight className="w-4 h-4 text-solar-amber" />
            </Link>
          </div>
        </div>

        {/* SIDE-BY-SIDE / DUAL ROW DISPLAY */}

        {/* Part A: Turnkey Solar Packages Row */}
        <div className="bg-solar-deep text-white rounded-3xl p-6 sm:p-8 lg:p-10 shadow-lg border border-white/10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-6 border-b border-white/10">
            <div>
              <span className="text-[11px] font-bold text-solar-amber uppercase tracking-wider block">
                Option 1: Complete Turnkey Systems
              </span>
              <h3 className="font-display font-black text-xl sm:text-2xl text-white tracking-tight mt-0.5">
                Ready-To-Install Solar Packages
              </h3>
              <p className="text-xs text-white/70 mt-1">
                Zero hassle — includes Tier-1 panels, smart inverter, galvanized structure, wiring, installation & MEPCO green meter.
              </p>
            </div>

            <button
              onClick={() => openModal()}
              className="inline-flex items-center gap-2 bg-solar-amber hover:bg-solar-gold text-solar-deep font-display font-bold text-xs px-4 py-2.5 rounded-xl transition-colors cursor-pointer shrink-0"
            >
              <span>Get Free Roof Survey</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {solarPackages.slice(0, 3).map((pkg) => (
              <div
                key={pkg.id}
                className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden hover:border-solar-amber/40 transition-all flex flex-col justify-between group"
              >
                <div className="p-5 space-y-4">
                  <div className="relative h-40 w-full rounded-xl overflow-hidden bg-solar-navy">
                    <Image
                      src={pkg.image}
                      alt={pkg.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-solar-deep/90 via-transparent to-transparent" />
                    <div className="absolute top-2.5 left-2.5">
                      <span className="bg-solar-amber text-solar-deep text-[10px] font-black uppercase px-2 py-0.5 rounded">
                        {pkg.badge}
                      </span>
                    </div>
                    <div className="absolute bottom-2.5 left-2.5 right-2.5 flex justify-between items-baseline">
                      <span className="text-white text-xs font-bold drop-shadow-sm">
                        {pkg.unitsMonthly}
                      </span>
                      <span className="text-solar-amber text-xs font-black drop-shadow-sm">
                        {pkg.billSavings}
                      </span>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-display font-bold text-base text-white group-hover:text-solar-amber transition-colors">
                      {pkg.name}
                    </h4>
                    <p className="text-[11px] text-white/60 mt-0.5">{pkg.idealFor}</p>
                  </div>

                  <div className="space-y-1.5 pt-1">
                    <p className="text-[10px] uppercase font-bold text-white/50 tracking-wider">
                      Runs Effortlessly:
                    </p>
                    {pkg.loads.slice(0, 3).map((load, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-xs text-white/80">
                        <CheckCircle2 className="w-3.5 h-3.5 text-solar-emerald shrink-0" />
                        <span className="truncate">{load}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-5 pt-0">
                  <a
                    href={`https://wa.me/923202200884?text=${encodeURIComponent(pkg.whatsappMessage)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold text-xs py-2.5 px-4 rounded-xl transition-all shadow-sm"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Inquire on WhatsApp</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Part B: Featured Hardware & Appliances Grid */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-[11px] font-bold text-solar-gold uppercase tracking-wider block">
                Option 2: Individual Products & Appliances
              </span>
              <h3 className="font-display font-black text-xl sm:text-2xl text-solar-navy tracking-tight mt-0.5">
                Featured Hardware in Stock
              </h3>
            </div>

            {/* Sub-tabs */}
            <div className="inline-flex items-center bg-white border border-solar-border rounded-xl p-1 shadow-2xs">
              <button
                onClick={() => setActiveTab("featured")}
                className={`px-3 py-1.5 rounded-lg text-xs font-display font-bold transition-all cursor-pointer ${
                  activeTab === "featured"
                    ? "bg-solar-deep text-white shadow-xs"
                    : "text-solar-muted hover:text-solar-navy"
                }`}
              >
                Top Picks
              </button>
              <button
                onClick={() => setActiveTab("inverters")}
                className={`px-3 py-1.5 rounded-lg text-xs font-display font-bold transition-all cursor-pointer ${
                  activeTab === "inverters"
                    ? "bg-solar-deep text-white shadow-xs"
                    : "text-solar-muted hover:text-solar-navy"
                }`}
              >
                Inverters
              </button>
              <button
                onClick={() => setActiveTab("appliances")}
                className={`px-3 py-1.5 rounded-lg text-xs font-display font-bold transition-all cursor-pointer ${
                  activeTab === "appliances"
                    ? "bg-solar-deep text-white shadow-xs"
                    : "text-solar-muted hover:text-solar-navy"
                }`}
              >
                Kitchen & Geysers
              </button>
            </div>
          </div>

          {/* Products Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {displayProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
