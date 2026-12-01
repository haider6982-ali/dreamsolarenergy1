import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { fetchCategories, fetchProductBySlug } from "@/lib/data/products";
import ProductForm from "@/components/admin/ProductForm";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [product, categories] = await Promise.all([
    fetchProductBySlug(id),
    fetchCategories(),
  ]);

  if (!product) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-solar-border">
        <div>
          <Link
            href="/admin/products"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-solar-muted hover:text-solar-navy mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Products</span>
          </Link>
          <h1 className="font-display font-black text-2xl sm:text-3xl text-solar-navy tracking-tight">
            Edit: {product.name}
          </h1>
        </div>
      </div>

      <ProductForm
        initialProduct={product}
        categories={categories}
        isEditing={true}
      />
    </div>
  );
}
