"use client";

import React from "react";
import Link from "next/link";
import {
  Zap,
  Battery,
  Flame,
  Droplets,
  Sun,
  Cpu,
  Layers,
  ArrowRight,
} from "lucide-react";
import { productCategories } from "@/content/products";

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  inverters: <Zap className="w-6 h-6 text-solar-amber" />,
  batteries: <Battery className="w-6 h-6 text-emerald-500" />,
  stoves: <Flame className="w-6 h-6 text-orange-500" />,
  geysers: <Droplets className="w-6 h-6 text-blue-500" />,
  heaters: <Sun className="w-6 h-6 text-amber-500" />,
  "solar-vfd": <Cpu className="w-6 h-6 text-emerald-600" />,
  "solar-panels": <Layers className="w-6 h-6 text-indigo-500" />,
};

const CATEGORY_DESCS: Record<string, string> = {
  inverters: "Fronus, Knox & Trion hybrid inverters for homes and businesses",
  batteries: "Deep-cycle LiFePO4 smart lithium storage banks with 6,000+ cycles",
  stoves: "Infrared ceramic and induction cooktops that run on solar power",
  geysers: "Energy-efficient storage & instant water heaters for winter warmth",
  heaters: "Radiant & quartz space heaters with zero gas dependency",
  "solar-vfd": "Heavy-duty agricultural drives for zero-diesel tube well pumping",
  "solar-panels": "Authentic Tier-1 N-Type TOPCon & HPBC high-efficiency modules",
};

export default function CategoryShowcase() {
  return (
    <section className="bg-solar-subtle/60 border-t border-solar-border py-16 sm:py-20 px-5 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-solar-amber mb-2">
              <span className="w-5 h-0.5 bg-solar-amber rounded-full" />
              <span>Product Catalog Ecosystem</span>
            </div>
            <h2 className="font-display font-black text-2xl sm:text-3xl lg:text-4xl text-solar-navy tracking-tight uppercase">
              Shop By Category
            </h2>
            <p className="font-sans text-xs sm:text-sm text-solar-muted max-w-xl mt-2 leading-relaxed">
              From authorized Tier-1 solar generation and lithium storage to modern electric kitchen and water heating appliances—all powered by the sun.
            </p>
          </div>

          <Link
            href="/products"
            className="inline-flex items-center gap-2 bg-solar-navy hover:bg-solar-deep text-white font-display font-semibold text-xs px-5 py-3 rounded-xl transition-all shadow-xs cursor-pointer shrink-0"
          >
            <span>View All Products</span>
            <ArrowRight className="w-4 h-4 text-solar-amber" />
          </Link>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {productCategories.map((cat) => (
            <Link
              key={cat.slug}
              href={`/products/category/${cat.slug}`}
              className="group bg-white border border-solar-border hover:border-solar-navy/30 rounded-2xl p-5 shadow-2xs hover:shadow-lg transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-solar-alabaster border border-solar-border flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                    {CATEGORY_ICONS[cat.slug] || <Zap className="w-6 h-6 text-solar-amber" />}
                  </div>
                  <span className="text-[11px] font-bold text-solar-muted bg-solar-subtle border border-solar-border/70 px-2 py-0.5 rounded-full">
                    {cat.count} Items
                  </span>
                </div>

                <h3 className="font-display font-bold text-base text-solar-navy group-hover:text-solar-gold transition-colors">
                  {cat.name}
                </h3>
                <p className="text-xs text-solar-muted mt-1.5 line-clamp-2 leading-relaxed">
                  {CATEGORY_DESCS[cat.slug] || "High-quality solar and electric hardware."}
                </p>
              </div>

              <div className="pt-4 mt-4 border-t border-solar-border/60 flex items-center justify-between text-xs font-semibold text-solar-navy group-hover:text-solar-gold transition-colors">
                <span>Explore Models</span>
                <ArrowRight className="w-3.5 h-3.5 text-solar-amber group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
