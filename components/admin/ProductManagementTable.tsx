"use client";

import React, { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Search,
  Plus,
  Edit,
  Trash2,
  ExternalLink,
  Check,
  X,
  Filter,
  Loader2,
} from "lucide-react";
import { Product, ProductCategory } from "@/content/products";
import {
  deleteProductAction,
  toggleProductStockAction,
} from "@/app/admin/products/actions";

interface Props {
  initialProducts: Product[];
  categories: ProductCategory[];
}

export default function ProductManagementTable({
  initialProducts,
  categories,
}: Props) {
  const [products, setProducts] = useState(initialProducts);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesCat =
        selectedCategory === "all" || p.categorySlug === selectedCategory;
      const q = search.toLowerCase().trim();
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [products, search, selectedCategory]);

  const handleToggleStock = async (product: Product) => {
    // Optimistic update
    const newStock = !(product as any).in_stock;
    setProducts((prev) =>
      prev.map((p) =>
        p.id === product.id ? { ...p, in_stock: newStock } : p
      )
    );

    try {
      await toggleProductStockAction(product.id, newStock);
    } catch {
      // Revert if error
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}" from the store catalog?`)) {
      return;
    }

    setIsDeleting(id);
    try {
      await deleteProductAction(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch {
      alert("Failed to delete product. Please try again.");
    } finally {
      setIsDeleting(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Controls: Search, Category Filter, and Add Button */}
      <div className="bg-white border border-solar-border p-4 rounded-2xl shadow-2xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-solar-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products by model, brand, or specs..."
            className="w-full pl-10 pr-4 py-2 bg-solar-alabaster border border-solar-border rounded-xl text-xs sm:text-sm text-solar-navy focus:outline-none focus:border-solar-navy focus:bg-white transition-colors"
          />
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-solar-muted" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-solar-alabaster border border-solar-border rounded-xl text-xs font-semibold py-2 px-3 text-solar-navy focus:outline-none focus:border-solar-navy cursor-pointer"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name} ({c.count})
                </option>
              ))}
            </select>
          </div>

          <Link
            href="/admin/products/new"
            className="inline-flex items-center gap-2 bg-solar-navy hover:bg-solar-deep text-white font-display font-bold text-xs py-2 px-4 rounded-xl shadow-xs transition-all cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5 text-solar-amber" />
            <span>Add Product</span>
          </Link>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="bg-white border border-solar-border rounded-3xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-solar-navy">
            <thead className="bg-solar-subtle/80 text-[11px] uppercase font-bold text-solar-muted border-b border-solar-border">
              <tr>
                <th className="py-3.5 px-4">Product</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Price Reference</th>
                <th className="py-3.5 px-4">Warranty</th>
                <th className="py-3.5 px-4">Stock</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-solar-border/60">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-solar-muted">
                    No products matching your search criteria.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((p) => (
                  <tr key={p.id} className="hover:bg-solar-subtle/30 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="relative w-12 h-12 rounded-lg bg-solar-alabaster border border-solar-border overflow-hidden shrink-0">
                          <Image
                            src={p.image}
                            alt={p.name}
                            fill
                            className="object-contain p-1"
                            sizes="48px"
                          />
                        </div>
                        <div>
                          <Link
                            href={`/products/${p.slug}`}
                            target="_blank"
                            className="font-display font-bold text-solar-navy hover:text-solar-gold flex items-center gap-1.5 transition-colors"
                          >
                            <span>{p.name}</span>
                            <ExternalLink className="w-3 h-3 opacity-50" />
                          </Link>
                          <span className="text-[10px] text-solar-muted block">
                            Brand: {p.brand} {p.badge ? `• ${p.badge}` : ""}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <span className="bg-solar-subtle border border-solar-border text-solar-navy px-2 py-0.5 rounded text-[11px] font-semibold">
                        {p.category}
                      </span>
                    </td>

                    <td className="py-3 px-4 font-mono font-bold text-solar-navy">
                      {p.price}
                    </td>

                    <td className="py-3 px-4 text-solar-muted text-[11px]">
                      {p.warranty.split("•")[0]}
                    </td>

                    <td className="py-3 px-4">
                      <button
                        onClick={() => handleToggleStock(p)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer transition-colors ${
                          (p as any).in_stock !== false
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-red-50 text-red-700 border border-red-200"
                        }`}
                      >
                        {(p as any).in_stock !== false ? (
                          <>
                            <Check className="w-3 h-3" />
                            <span>In Stock</span>
                          </>
                        ) : (
                          <>
                            <X className="w-3 h-3" />
                            <span>Out of Stock</span>
                          </>
                        )}
                      </button>
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          href={`/admin/products/${p.id}/edit`}
                          className="p-1.5 text-solar-muted hover:text-solar-navy hover:bg-solar-subtle rounded-lg transition-colors"
                          title="Edit Product"
                        >
                          <Edit className="w-4 h-4" />
                        </Link>

                        <button
                          onClick={() => handleDelete(p.id, p.name)}
                          disabled={isDeleting === p.id}
                          className="p-1.5 text-solar-muted hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                          title="Delete Product"
                        >
                          {isDeleting === p.id ? (
                            <Loader2 className="w-4 h-4 animate-spin text-red-600" />
                          ) : (
                            <Trash2 className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
