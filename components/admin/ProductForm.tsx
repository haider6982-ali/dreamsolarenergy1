"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Upload,
  Trash2,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  X,
} from "lucide-react";
import Link from "next/link";
import { ProductCategory, Product } from "@/content/products";
import {
  createProductAction,
  updateProductAction,
} from "@/app/admin/products/actions";

interface Props {
  initialProduct?: Product;
  categories: ProductCategory[];
  isEditing?: boolean;
}

export default function ProductForm({
  initialProduct,
  categories,
  isEditing = false,
}: Props) {
  const router = useRouter();

  const [name, setName] = useState(initialProduct?.name || "");
  const [slug, setSlug] = useState(initialProduct?.slug || "");
  const [categorySlug, setCategorySlug] = useState(
    initialProduct?.categorySlug || categories[0]?.slug || "inverters"
  );
  const [brand, setBrand] = useState(initialProduct?.brand || "Dream Solar");
  const [tagline, setTagline] = useState(initialProduct?.tagline || "");
  const [specs, setSpecs] = useState(initialProduct?.specs || "");
  const [price, setPrice] = useState(initialProduct?.price || "Call / Inquire for Daily Rate");
  const [badge, setBadge] = useState(initialProduct?.badge || "100% Genuine");
  const [warranty, setWarranty] = useState(
    initialProduct?.warranty || "Official Brand Warranty"
  );
  const [imageUrl, setImageUrl] = useState(
    initialProduct?.image || "/images/tier1-hardware-equipment.jpg"
  );
  const [description, setDescription] = useState(
    initialProduct?.description || ""
  );
  const [inStock, setInStock] = useState(
    initialProduct?.inStock ?? (initialProduct as any)?.in_stock ?? true
  );
  const [isFeatured, setIsFeatured] = useState(
    initialProduct?.isFeatured ?? (initialProduct as any)?.is_featured ?? false
  );

  const [features, setFeatures] = useState<string[]>(
    initialProduct?.features && initialProduct.features.length > 0
      ? initialProduct.features
      : [
          "100% genuine and verified hardware",
          "Official brand warranty with local service",
          "Ready stock in Vehari showroom",
        ]
  );
  const [newFeatureText, setNewFeatureText] = useState("");

  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Auto-slugify when name changes on create
  const handleNameChange = (val: string) => {
    setName(val);
    if (!isEditing) {
      const generated = val
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      setSlug(generated);
    }
  };

  // Handle direct file upload
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setErrorMessage("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Upload failed");
      }

      setImageUrl(data.url);
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to upload image");
    } finally {
      setUploading(false);
    }
  };

  const addFeature = () => {
    if (!newFeatureText.trim()) return;
    setFeatures([...features, newFeatureText.trim()]);
    setNewFeatureText("");
  };

  const removeFeature = (idx: number) => {
    setFeatures(features.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("slug", slug);
      formData.append("categorySlug", categorySlug);
      formData.append("brand", brand);
      formData.append("tagline", tagline);
      formData.append("specs", specs);
      formData.append("price", price);
      formData.append("badge", badge);
      formData.append("warranty", warranty);
      formData.append("imageUrl", imageUrl);
      formData.append("description", description);
      formData.append("inStock", inStock ? "true" : "false");
      formData.append("isFeatured", isFeatured ? "true" : "false");
      formData.append("features", JSON.stringify(features));

      let result;
      if (isEditing && initialProduct?.id) {
        result = await updateProductAction(initialProduct.id, formData);
      } else {
        result = await createProductAction(formData);
      }

      if (!result.success) {
        throw new Error(result.error);
      }

      setSuccessMessage(
        isEditing ? "Product updated successfully!" : "Product published to store!"
      );

      setTimeout(() => {
        router.push("/admin/products");
        router.refresh();
      }, 1200);
    } catch (err: any) {
      setErrorMessage(err.message || "Operation failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Notifications */}
      {errorMessage && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      {successMessage && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-start gap-2.5">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{successMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Image Upload & Live Preview */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border border-solar-border rounded-3xl p-6 shadow-xs space-y-4">
            <h3 className="font-display font-bold text-sm text-solar-navy">
              Product Image
            </h3>

            {/* 1:1 Live Preview Canvas */}
            <div className="relative aspect-square w-full rounded-2xl bg-solar-alabaster border border-dashed border-solar-border overflow-hidden flex items-center justify-center p-4">
              {imageUrl ? (
                <div className="relative w-full h-full">
                  <Image
                    src={imageUrl}
                    alt="Product preview"
                    fill
                    className="object-contain p-2"
                  />
                  <button
                    type="button"
                    onClick={() => setImageUrl("")}
                    className="absolute top-2 right-2 bg-red-600 text-white p-1 rounded-full shadow-sm hover:bg-red-700"
                    title="Remove image"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div className="text-center p-4 text-solar-muted">
                  <Upload className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p className="text-xs font-semibold">No image selected</p>
                  <p className="text-[10px]">1000×1000 square recommended</p>
                </div>
              )}
            </div>

            {/* Upload Button */}
            <div>
              <label className="block text-xs font-bold text-solar-navy mb-1.5 uppercase tracking-wider">
                Upload New Photo (WebP / JPG / PNG)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                disabled={uploading}
                className="w-full text-xs text-solar-navy file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-solar-navy file:text-white hover:file:bg-solar-deep cursor-pointer"
              />
              {uploading && (
                <p className="text-[11px] text-solar-amber mt-1 animate-pulse font-medium">
                  Uploading image to Supabase Storage...
                </p>
              )}
            </div>

            {/* Direct Image URL input */}
            <div>
              <label className="block text-xs font-bold text-solar-muted mb-1">
                Or Image URL:
              </label>
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="/images/products/inverters/sample.webp"
                className="w-full px-3 py-2 bg-solar-alabaster border border-solar-border rounded-xl text-xs text-solar-navy focus:outline-none focus:border-solar-navy font-mono"
              />
            </div>
          </div>

          {/* Visibility & Stock Settings */}
          <div className="bg-white border border-solar-border rounded-3xl p-6 shadow-xs space-y-4">
            <h3 className="font-display font-bold text-sm text-solar-navy">
              Availability
            </h3>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={inStock}
                onChange={(e) => setInStock(e.target.checked)}
                className="w-4 h-4 rounded text-solar-navy focus:ring-solar-amber cursor-pointer"
              />
              <span className="text-xs font-semibold text-solar-navy">
                In Stock at Vehari Showroom
              </span>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="w-4 h-4 rounded text-solar-navy focus:ring-solar-amber cursor-pointer"
              />
              <span className="text-xs font-semibold text-solar-navy">
                Showcase as Featured on Home Page
              </span>
            </label>
          </div>
        </div>

        {/* Right Column: Product Fields */}
        <div className="lg:col-span-7 bg-white border border-solar-border rounded-3xl p-6 sm:p-8 shadow-xs space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-solar-navy mb-1.5">
                Product Title *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="e.g. Fronus 8 kW Hybrid Solar Inverter"
                className="w-full px-4 py-2.5 bg-solar-alabaster border border-solar-border rounded-xl text-xs sm:text-sm text-solar-navy font-semibold focus:outline-none focus:border-solar-navy"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-solar-navy mb-1.5">
                Category *
              </label>
              <select
                value={categorySlug}
                onChange={(e) => setCategorySlug(e.target.value)}
                className="w-full px-4 py-2.5 bg-solar-alabaster border border-solar-border rounded-xl text-xs font-semibold text-solar-navy focus:outline-none focus:border-solar-navy cursor-pointer"
              >
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-solar-navy mb-1.5">
                Brand Name
              </label>
              <input
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="e.g. Fronus, Knox, Bosch"
                className="w-full px-4 py-2.5 bg-solar-alabaster border border-solar-border rounded-xl text-xs font-semibold text-solar-navy focus:outline-none focus:border-solar-navy"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-solar-navy mb-1.5">
                Price Tag / Reference
              </label>
              <input
                type="text"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="e.g. Rs. 215,000"
                className="w-full px-4 py-2.5 bg-solar-alabaster border border-solar-border rounded-xl text-xs font-semibold text-solar-navy focus:outline-none focus:border-solar-navy"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-solar-navy mb-1.5">
                Badge / Highlight
              </label>
              <input
                type="text"
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                placeholder="e.g. Best Seller, Weatherproof IP65"
                className="w-full px-4 py-2.5 bg-solar-alabaster border border-solar-border rounded-xl text-xs font-semibold text-solar-navy focus:outline-none focus:border-solar-navy"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-solar-navy mb-1.5">
                Warranty Terms
              </label>
              <input
                type="text"
                value={warranty}
                onChange={(e) => setWarranty(e.target.value)}
                placeholder="e.g. 5-Year Official Brand Warranty"
                className="w-full px-4 py-2.5 bg-solar-alabaster border border-solar-border rounded-xl text-xs font-semibold text-solar-navy focus:outline-none focus:border-solar-navy"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-solar-navy mb-1.5">
                Tagline / Subtitle
              </label>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder="e.g. 6000W Dual MPPT Solar Inverter for 2 ACs & Heavy Appliances"
                className="w-full px-4 py-2.5 bg-solar-alabaster border border-solar-border rounded-xl text-xs text-solar-navy focus:outline-none focus:border-solar-navy"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-solar-navy mb-1.5">
                Key Specifications
              </label>
              <input
                type="text"
                value={specs}
                onChange={(e) => setSpecs(e.target.value)}
                placeholder="e.g. 6000W Output • 48V Battery Bank • Dual MPPT Tracker"
                className="w-full px-4 py-2.5 bg-solar-alabaster border border-solar-border rounded-xl text-xs text-solar-navy font-mono focus:outline-none focus:border-solar-navy"
              />
            </div>
          </div>

          {/* Dynamic Features List */}
          <div className="pt-2 border-t border-solar-border">
            <label className="block text-xs font-bold uppercase tracking-wider text-solar-navy mb-2">
              Bullet Features & Highlights
            </label>

            <div className="space-y-2 mb-3">
              {features.map((feat, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between gap-2 p-2 px-3 rounded-xl bg-solar-alabaster border border-solar-border text-xs text-solar-navy"
                >
                  <span>• {feat}</span>
                  <button
                    type="button"
                    onClick={() => removeFeature(idx)}
                    className="text-solar-muted hover:text-red-500 p-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={newFeatureText}
                onChange={(e) => setNewFeatureText(e.target.value)}
                placeholder="Add another feature bullet..."
                className="flex-1 px-3 py-2 bg-solar-alabaster border border-solar-border rounded-xl text-xs text-solar-navy focus:outline-none focus:border-solar-navy"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addFeature();
                  }
                }}
              />
              <button
                type="button"
                onClick={addFeature}
                className="px-4 py-2 bg-solar-subtle border border-solar-border text-solar-navy hover:bg-solar-border font-bold text-xs rounded-xl transition-colors cursor-pointer"
              >
                Add
              </button>
            </div>
          </div>

          {/* Description */}
          <div className="pt-2 border-t border-solar-border">
            <label className="block text-xs font-bold uppercase tracking-wider text-solar-navy mb-1.5">
              Detailed Description & Engineering Notes
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide complete description, application notes, and compatibility..."
              className="w-full px-4 py-2.5 bg-solar-alabaster border border-solar-border rounded-xl text-xs sm:text-sm text-solar-navy focus:outline-none focus:border-solar-navy leading-relaxed"
            />
          </div>

          {/* Submit Action */}
          <div className="pt-4 border-t border-solar-border flex items-center justify-between">
            <Link
              href="/admin/products"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-solar-muted hover:text-solar-navy"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Cancel & Back</span>
            </Link>

            <button
              type="submit"
              disabled={submitting || uploading}
              className="inline-flex items-center gap-2 bg-solar-navy hover:bg-solar-deep text-white font-display font-bold text-xs sm:text-sm py-3 px-6 rounded-xl shadow-md transition-all cursor-pointer disabled:opacity-50"
            >
              <CheckCircle2 className="w-4 h-4 text-solar-amber" />
              <span>{submitting ? "Saving..." : isEditing ? "Save Changes" : "Publish to Catalog"}</span>
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
