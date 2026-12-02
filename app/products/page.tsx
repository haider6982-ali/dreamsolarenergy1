import React from "react";
import { Metadata } from "next";
import Link from "next/link";
import { MessageSquare } from "lucide-react";
import CategoryProductsFilterable from "@/components/sections/CategoryProductsFilterable";
import { fetchProducts, fetchCategories } from "@/lib/data/products";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Solar Inverters, Batteries & Energy Appliances | Dream Solar Energy",
  description:
    "Browse our complete showroom catalog of Fronus & Knox hybrid inverters, lithium batteries, electric stoves, and water geysers in Vehari & South Punjab.",
};

export default async function ProductsPage() {
  const [products, categories] = await Promise.all([
    fetchProducts(),
    fetchCategories(),
  ]);

  return (
    <div className="bg-solar-alabaster min-h-screen">
      {/* Compact Products Header Strip */}
      <div className="pt-24 sm:pt-28 pb-6 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-solar-deep via-solar-navy to-solar-deep border-b border-solar-navy/30">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-white/60 mb-1.5">
              <Link href="/" className="hover:text-white transition-colors">
                Home
              </Link>
              <span className="text-white/30">/</span>
              <span className="text-solar-amber font-semibold">Products</span>
            </div>
            <h1 className="font-display font-black text-2xl sm:text-3xl text-white tracking-tight">
              Solar Hardware &amp; Appliances
            </h1>
          </div>

          <a
            href="https://wa.me/923202200884?text=Hello%20Dream%20Solar%2C%20I%20want%20to%20inquire%20about%20your%20solar%20products%20and%20daily%20wholesale%20rates."
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 bg-solar-amber hover:bg-solar-gold text-solar-deep font-display font-bold text-xs px-4 py-2.5 rounded-xl shadow-xs transition-all self-start md:self-auto shrink-0"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Ask Daily Rates</span>
          </a>
        </div>
      </div>

      {/* Main Catalog Grid & Sticky Filter Sidebar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <CategoryProductsFilterable
          initialProducts={products}
          categories={categories}
        />
      </section>
    </div>
  );
}
