import React from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { fetchProducts, fetchCategories } from "@/lib/data/products";
import ProductManagementTable from "@/components/admin/ProductManagementTable";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const [products, categories] = await Promise.all([
    fetchProducts(),
    fetchCategories(),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-solar-amber">
            Inventory & Catalog
          </span>
          <h1 className="font-display font-black text-2xl sm:text-3xl text-solar-navy tracking-tight mt-0.5">
            Product Management
          </h1>
          <p className="text-xs text-solar-muted mt-1">
            Edit live prices, toggle showroom stock, modify specs, or add new solar hardware.
          </p>
        </div>

        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-2 bg-solar-navy hover:bg-solar-deep text-white font-display font-bold text-xs px-4 py-2.5 rounded-xl shadow-xs transition-all cursor-pointer whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 text-solar-amber" />
          <span>Add New Product</span>
        </Link>
      </div>

      <ProductManagementTable
        initialProducts={products}
        categories={categories}
      />
    </div>
  );
}
