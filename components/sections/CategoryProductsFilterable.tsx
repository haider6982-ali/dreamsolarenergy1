"use client";

import React, { useState, useMemo } from "react";
import {
  Search,
  SlidersHorizontal,
  X,
  Package,
  ArrowUpDown,
  RotateCcw,
} from "lucide-react";
import { Product, ProductCategory } from "@/content/products";
import ProductCard from "@/components/ui/ProductCard";

interface Props {
  initialProducts: Product[];
  categories: ProductCategory[];
  activeCategorySlug?: string;
}

export default function CategoryProductsFilterable({
  initialProducts,
  categories,
  activeCategorySlug = "all",
}: Props) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(activeCategorySlug);
  const [selectedBrand, setSelectedBrand] = useState<string>("all");
  const [sortBy, setSortBy] = useState<
    "featured" | "name-asc" | "name-desc" | "price-asc" | "price-desc"
  >("featured");
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Extract unique brands & exact live category counts from initialProducts
  const brands = useMemo(() => {
    const set = new Set<string>();
    initialProducts.forEach((p) => {
      if (p.brand) set.add(p.brand);
    });
    return Array.from(set).sort();
  }, [initialProducts]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of initialProducts) {
      counts[p.categorySlug] = (counts[p.categorySlug] || 0) + 1;
    }
    return counts;
  }, [initialProducts]);

  // Filter products
  const filteredProducts = useMemo(() => {
    let result = [...initialProducts];

    if (selectedCategory && selectedCategory !== "all") {
      result = result.filter((p) => p.categorySlug === selectedCategory);
    }

    if (selectedBrand && selectedBrand !== "all") {
      result = result.filter((p) => p.brand === selectedBrand);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.specs.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }

    if (sortBy === "name-asc") {
      result.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === "name-desc") {
      result.sort((a, b) => b.name.localeCompare(a.name));
    } else if (sortBy === "price-asc") {
      const getNum = (p: Product) =>
        parseInt(p.price.replace(/[^0-9]/g, ""), 10) || 0;
      result.sort((a, b) => getNum(a) - getNum(b));
    } else if (sortBy === "price-desc") {
      const getNum = (p: Product) =>
        parseInt(p.price.replace(/[^0-9]/g, ""), 10) || 0;
      result.sort((a, b) => getNum(b) - getNum(a));
    }

    return result;
  }, [initialProducts, selectedCategory, selectedBrand, searchQuery, sortBy]);

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("all");
    setSelectedBrand("all");
    setSortBy("featured");
  };

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    selectedCategory !== "all" ||
    selectedBrand !== "all" ||
    sortBy !== "featured";

  return (
    <div className="space-y-6">
      {/* Top Search & Controls Bar */}
      <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-solar-border shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-solar-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search inverters, lithium batteries, stoves, geysers..."
            className="w-full pl-10 pr-8 py-2 bg-solar-alabaster border border-solar-border rounded-xl text-xs sm:text-sm text-solar-navy focus:outline-hidden focus:border-solar-navy focus:bg-white transition-all placeholder:text-solar-muted/70"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-solar-muted hover:text-solar-navy p-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
            className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2 bg-solar-navy text-white text-xs font-bold rounded-xl shadow-2xs cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-solar-amber" />
            <span>Filters</span>
            {hasActiveFilters && (
              <span className="w-2 h-2 rounded-full bg-solar-amber" />
            )}
          </button>

          <div className="flex items-center gap-2 bg-solar-alabaster border border-solar-border px-3 py-2 rounded-xl">
            <ArrowUpDown className="w-3.5 h-3.5 text-solar-muted shrink-0" />
            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(
                  e.target.value as
                    | "featured"
                    | "name-asc"
                    | "name-desc"
                    | "price-asc"
                    | "price-desc"
                )
              }
              className="bg-transparent text-xs font-bold text-solar-navy focus:outline-hidden cursor-pointer"
            >
              <option value="featured">Featured First</option>
              <option value="name-asc">Name (A to Z)</option>
              <option value="name-desc">Name (Z to A)</option>
              <option value="price-asc">Price (Low to High)</option>
              <option value="price-desc">Price (High to Low)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main E-Commerce Content: Static/Sticky Sidebar + Compact Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Sticky Sidebar */}
        <aside
          className={`lg:col-span-3 lg:sticky lg:top-24 lg:self-start ${
            mobileFilterOpen ? "block" : "hidden lg:block"
          }`}
        >
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-solar-border shadow-2xs space-y-5 lg:max-h-[calc(100vh-7.5rem)] lg:overflow-y-auto no-scrollbar">
            <div className="flex items-center justify-between pb-3 border-b border-solar-border">
              <span className="font-display font-bold text-xs uppercase tracking-wider text-solar-navy flex items-center gap-2">
                <SlidersHorizontal className="w-3.5 h-3.5 text-solar-amber" />
                <span>Filter Catalog</span>
              </span>
              {hasActiveFilters && (
                <button
                  onClick={resetFilters}
                  className="text-[11px] text-red-500 hover:text-red-700 font-bold flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              )}
            </div>

            {/* Category Navigation */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-solar-muted block mb-2">
                Categories
              </span>
              <div className="space-y-1">
                <button
                  onClick={() => setSelectedCategory("all")}
                  className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    selectedCategory === "all"
                      ? "bg-solar-navy text-white font-bold shadow-2xs"
                      : "text-solar-navy hover:bg-solar-subtle"
                  }`}
                >
                  <span>All Categories</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                      selectedCategory === "all"
                        ? "bg-white/20 text-white"
                        : "bg-solar-subtle text-solar-muted"
                    }`}
                  >
                    {initialProducts.length}
                  </span>
                </button>

                {categories.map((cat) => {
                  const count = categoryCounts[cat.slug] ?? cat.count;
                  return (
                    <button
                      key={cat.slug}
                      onClick={() => setSelectedCategory(cat.slug)}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                        selectedCategory === cat.slug
                          ? "bg-solar-navy text-white font-bold shadow-2xs"
                          : "text-solar-navy hover:bg-solar-subtle"
                      }`}
                    >
                      <span className="truncate">{cat.name}</span>
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                          selectedCategory === cat.slug
                            ? "bg-white/20 text-white"
                            : "bg-solar-subtle text-solar-muted"
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Brand Filter */}
            {brands.length > 0 && (
              <div className="space-y-1.5 pt-4 border-t border-solar-border">
                <span className="text-[10px] font-bold uppercase tracking-wider text-solar-muted block mb-2">
                  Brands
                </span>
                <div className="space-y-1 max-h-44 overflow-y-auto pr-1">
                  <button
                    onClick={() => setSelectedBrand("all")}
                    className={`w-full text-left px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer ${
                      selectedBrand === "all"
                        ? "bg-solar-amber/20 text-solar-deep font-bold"
                        : "text-solar-navy/80 hover:bg-solar-subtle"
                    }`}
                  >
                    All Brands
                  </button>
                  {brands.map((b) => (
                    <button
                      key={b}
                      onClick={() => setSelectedBrand(b)}
                      className={`w-full text-left px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer ${
                        selectedBrand === b
                          ? "bg-solar-amber/20 text-solar-deep font-bold"
                          : "text-solar-navy/80 hover:bg-solar-subtle"
                      }`}
                    >
                      {b}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Showroom Support Note */}
            <div className="p-3 rounded-xl bg-solar-alabaster border border-solar-border text-center space-y-1">
              <span className="text-[11px] font-bold text-solar-navy block">
                Need Sizing Advice?
              </span>
              <p className="text-[10px] text-solar-muted leading-relaxed">
                Message our Vehari showroom directly for live stock &amp; wholesale prices.
              </p>
              <a
                href="https://wa.me/923202200884?text=Hello%20Dream%20Solar%2C%20please%20guide%20me%20on%20which%20solar%20product%20is%20best%20for%20my%20home."
                target="_blank"
                rel="noreferrer"
                className="inline-block text-[11px] font-bold text-emerald-600 hover:text-emerald-700 pt-0.5"
              >
                Chat on WhatsApp &rarr;
              </a>
            </div>
          </div>
        </aside>

        {/* Right Main Catalog Grid */}
        <div className="lg:col-span-9 space-y-4">
          {/* Active Chips & Count */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-solar-muted">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-solar-navy text-xs sm:text-sm">
                Showing {filteredProducts.length}{" "}
                {filteredProducts.length === 1 ? "Product" : "Products"}
              </span>
              {selectedCategory !== "all" && (
                <span className="bg-solar-navy/10 text-solar-navy px-2.5 py-0.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1">
                  <span>
                    {categories.find((c) => c.slug === selectedCategory)?.name ||
                      selectedCategory}
                  </span>
                  <button
                    onClick={() => setSelectedCategory("all")}
                    className="hover:text-red-500 cursor-pointer"
                  >
                    &times;
                  </button>
                </span>
              )}
              {selectedBrand !== "all" && (
                <span className="bg-solar-amber/20 text-solar-deep px-2.5 py-0.5 rounded-full text-[11px] font-bold inline-flex items-center gap-1">
                  <span>Brand: {selectedBrand}</span>
                  <button
                    onClick={() => setSelectedBrand("all")}
                    className="hover:text-red-500 cursor-pointer"
                  >
                    &times;
                  </button>
                </span>
              )}
            </div>

            {hasActiveFilters && (
              <button
                onClick={resetFilters}
                className="text-solar-muted hover:text-solar-navy underline cursor-pointer text-xs"
              >
                Clear filters
              </button>
            )}
          </div>

          {/* Product Cards Grid: Compact 2 -> 3 -> 4 Columns */}
          {filteredProducts.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-solar-border p-14 text-center space-y-4">
              <Package className="w-10 h-10 text-solar-muted mx-auto stroke-1" />
              <h3 className="font-display font-bold text-base text-solar-navy">
                No matching products found
              </h3>
              <p className="text-xs text-solar-muted max-w-md mx-auto leading-relaxed">
                Try resetting your search query or switching to &ldquo;All Categories&rdquo;.
              </p>
              <button
                onClick={resetFilters}
                className="inline-flex items-center gap-2 bg-solar-navy text-white text-xs font-bold px-4 py-2 rounded-xl cursor-pointer shadow-xs"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Filters</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-4">
              {filteredProducts.map((prod, index) => (
                <ProductCard key={prod.id} product={prod} priority={index < 8} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
