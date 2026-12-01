import React from "react";
import { fetchCategories } from "@/lib/data/products";
import CategoryManager from "@/components/admin/CategoryManager";

export default async function AdminCategoriesPage() {
  const categories = await fetchCategories();

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-solar-amber">
          Taxonomy & Navigation
        </span>
        <h1 className="font-display font-black text-2xl sm:text-3xl text-solar-navy tracking-tight mt-0.5">
          Category Management
        </h1>
        <p className="text-xs text-solar-muted mt-1">
          Add new product categories, customize slugs, and control store navigation.
        </p>
      </div>

      <CategoryManager initialCategories={categories} />
    </div>
  );
}
