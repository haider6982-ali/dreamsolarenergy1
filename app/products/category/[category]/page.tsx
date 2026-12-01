import React from "react";
import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MessageSquare } from "lucide-react";
import { fetchCategories, fetchProducts } from "@/lib/data/products";
import CategoryProductsFilterable from "@/components/sections/CategoryProductsFilterable";

export async function generateStaticParams() {
  const categories = await fetchCategories();
  return categories.map((c) => ({
    category: c.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  const categories = await fetchCategories();
  const currentCategory = categories.find((c) => c.slug === category);

  if (!currentCategory) {
    return {
      title: "Category Not Found | Dream Solar Energy",
    };
  }

  return {
    title: `${currentCategory.name} in Vehari & South Punjab | Dream Solar Energy`,
    description: `Explore authentic ${currentCategory.name} available at Dream Solar Energy Vehari showroom. Best daily wholesale rates, scannable barcodes, and official warranty.`,
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const [categories, allProducts] = await Promise.all([
    fetchCategories(),
    fetchProducts(),
  ]);

  const currentCategory = categories.find((c) => c.slug === category);

  if (!currentCategory) {
    notFound();
  }

  return (
    <div className="bg-solar-alabaster min-h-screen">
      {/* Compact Category Header Strip */}
      <div className="pt-24 sm:pt-28 pb-6 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-solar-deep via-solar-navy to-solar-deep border-b border-solar-navy/30">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-white/60 mb-1.5">
              <Link href="/" className="hover:text-white transition-colors">
                Home
              </Link>
              <span className="text-white/30">/</span>
              <Link href="/products" className="hover:text-white transition-colors">
                Products
              </Link>
              <span className="text-white/30">/</span>
              <span className="text-solar-amber font-semibold">{currentCategory.name}</span>
            </div>
            <h1 className="font-display font-black text-2xl sm:text-3xl text-white tracking-tight">
              Solar Hardware &amp; Appliances
            </h1>
          </div>

          <a
            href={`https://wa.me/923202200884?text=${encodeURIComponent(
              `Hello Dream Solar, I want daily showroom rates for ${currentCategory.name}.`
            )}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 bg-solar-amber hover:bg-solar-gold text-solar-deep font-display font-bold text-xs px-4 py-2.5 rounded-xl shadow-xs transition-all self-start md:self-auto shrink-0"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Ask Rates</span>
          </a>
        </div>
      </div>

      {/* Main Content Area */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <CategoryProductsFilterable
          initialProducts={allProducts}
          categories={categories}
          activeCategorySlug={category}
        />
      </section>
    </div>
  );
}
