"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  FolderTree,
  Plus,
  Trash2,
  ExternalLink,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { ProductCategory } from "@/content/products";
import { createCategoryAction, deleteCategoryAction } from "@/app/admin/categories/actions";

export default function CategoryManager({
  initialCategories,
}: {
  initialCategories: ProductCategory[];
}) {
  const [categories, setCategories] = useState(initialCategories);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [icon, setIcon] = useState("Zap");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleNameChange = (val: string) => {
    setName(val);
    setSlug(
      val
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
    );
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("slug", slug);
      formData.append("folder", name);
      formData.append("icon", icon);

      const result = await createCategoryAction(formData);
      if (!result.success) {
        throw new Error(result.error);
      }

      setCategories([
        ...categories,
        { name, slug, folder: name, icon, count: 0 },
      ]);
      setName("");
      setSlug("");
      setSuccessMsg("Category created successfully!");
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to create category");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (catSlug: string, catName: string) => {
    if (!confirm(`Delete category "${catName}"? This may delete all associated products!`)) {
      return;
    }

    try {
      await deleteCategoryAction(catSlug);
      setCategories(categories.filter((c) => c.slug !== catSlug));
    } catch (err) {
      alert("Failed to delete category");
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Category List */}
      <div className="lg:col-span-7 space-y-4">
        <div className="bg-white border border-solar-border rounded-3xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-solar-border">
            <h2 className="font-display font-bold text-base text-solar-navy">
              Active Store Categories ({categories.length})
            </h2>
          </div>

          <div className="divide-y divide-solar-border/60">
            {categories.map((cat) => (
              <div
                key={cat.slug}
                className="py-3.5 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-solar-alabaster border border-solar-border flex items-center justify-center text-solar-amber">
                    <FolderTree className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-sm text-solar-navy">
                      {cat.name}
                    </h3>
                    <p className="text-[11px] text-solar-muted font-mono">
                      Slug: /{cat.slug} • {cat.count} items
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Link
                    href={`/products/category/${cat.slug}`}
                    target="_blank"
                    className="p-1.5 text-solar-muted hover:text-solar-navy"
                    title="View category page"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </Link>

                  <button
                    onClick={() => handleDelete(cat.slug, cat.name)}
                    className="p-1.5 text-solar-muted hover:text-red-500 cursor-pointer"
                    title="Delete category"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Add Category Form */}
      <div className="lg:col-span-5">
        <form
          onSubmit={handleCreate}
          className="bg-white border border-solar-border rounded-3xl p-6 shadow-xs space-y-4"
        >
          <div className="flex items-center gap-2 pb-3 border-b border-solar-border">
            <Plus className="w-4 h-4 text-solar-amber" />
            <h2 className="font-display font-bold text-base text-solar-navy">
              Add New Category
            </h2>
          </div>

          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-solar-navy mb-1.5">
              Category Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="e.g. Solar Cables & Breakers"
              className="w-full px-4 py-2.5 bg-solar-alabaster border border-solar-border rounded-xl text-xs sm:text-sm text-solar-navy focus:outline-none focus:border-solar-navy"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-solar-navy mb-1.5">
              URL Slug *
            </label>
            <input
              type="text"
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="e.g. solar-cables-breakers"
              className="w-full px-4 py-2.5 bg-solar-alabaster border border-solar-border rounded-xl text-xs text-solar-navy font-mono focus:outline-none focus:border-solar-navy"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-solar-navy mb-1.5">
              Icon Keyword
            </label>
            <select
              value={icon}
              onChange={(e) => setIcon(e.target.value)}
              className="w-full px-4 py-2.5 bg-solar-alabaster border border-solar-border rounded-xl text-xs text-solar-navy focus:outline-none focus:border-solar-navy cursor-pointer"
            >
              <option value="Zap">Zap (Lightning / Electricity)</option>
              <option value="Battery">Battery (Energy Storage)</option>
              <option value="Flame">Flame (Stoves / Cooking)</option>
              <option value="Droplets">Droplets (Geysers / Water)</option>
              <option value="Sun">Sun (Solar / Heating)</option>
              <option value="Cpu">Cpu (VFD Drives / Motors)</option>
              <option value="Layers">Layers (Solar Panels)</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 bg-solar-navy hover:bg-solar-deep text-white font-display font-bold text-xs py-3 px-4 rounded-xl shadow-md transition-all cursor-pointer disabled:opacity-50"
          >
            <Plus className="w-4 h-4 text-solar-amber" />
            <span>{loading ? "Creating..." : "Create Category"}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
