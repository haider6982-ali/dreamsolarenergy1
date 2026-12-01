"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  UploadCloud,
  CheckCircle2,
  Loader2,
  X,
} from "lucide-react";
import Link from "next/link";
import { createBlogAction } from "@/app/admin/blogs/actions";

export default function BlogForm() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [category, setCategory] = useState("Net Metering");
  const [author, setAuthor] = useState("Engr. Tariq & Technical Advisory");
  const [readTime, setReadTime] = useState("4 min read");
  const [isPublished, setIsPublished] = useState(true);

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleTitleChange = (val: string) => {
    setTitle(val);
    setSlug(
      val
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
    );
  };

  const handleFileUpload = async (file: File) => {
    setUploading(true);
    setErrorMessage("");

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "blogs");

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to upload image");
      }

      setImageUrl(data.url);
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to upload image");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!title || !content || !imageUrl) {
      setErrorMessage("Please provide article title, cover image, and article content.");
      return;
    }

    setSaving(true);

    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("slug", slug);
      formData.append("excerpt", excerpt);
      formData.append("content", content);
      formData.append("coverImage", imageUrl);
      formData.append("category", category);
      formData.append("author", author);
      formData.append("readTime", readTime);
      formData.append("isPublished", isPublished ? "true" : "false");

      const res = await createBlogAction(formData);

      if (res.success) {
        router.push("/admin/blogs");
        router.refresh();
      } else {
        setErrorMessage(res.error || "Failed to publish article.");
      }
    } catch (err: any) {
      setErrorMessage(err.message || "An unexpected error occurred.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl space-y-8 pb-12">
      {errorMessage && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-700">
          {errorMessage}
        </div>
      )}

      {/* Main Info */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-solar-navy/10 shadow-xs space-y-6">
        <h3 className="font-display font-bold text-base text-solar-navy pb-3 border-b border-solar-navy/10">
          Article Information
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-solar-navy mb-1.5">
              Article Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="e.g. Complete Guide to MEPCO Net Metering in Punjab"
              className="w-full px-4 py-2.5 rounded-xl border border-solar-navy/15 text-xs sm:text-sm text-solar-navy focus:outline-hidden focus:border-solar-navy"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-solar-navy mb-1.5">
              Topic / Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-solar-navy/15 text-xs sm:text-sm text-solar-navy focus:outline-hidden focus:border-solar-navy cursor-pointer"
            >
              <option value="Net Metering">MEPCO Net Metering</option>
              <option value="Agricultural Solar">Agricultural Solar Tubewells</option>
              <option value="Buyer's Guide">Inverter & Battery Buyer&apos;s Guide</option>
              <option value="Maintenance">Solar Maintenance & Tips</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-solar-navy mb-1.5">
              Author
            </label>
            <input
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Engr. Tariq & Technical Advisory"
              className="w-full px-4 py-2.5 rounded-xl border border-solar-navy/15 text-xs sm:text-sm text-solar-navy focus:outline-hidden focus:border-solar-navy"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-solar-navy mb-1.5">
              Estimated Read Time
            </label>
            <input
              type="text"
              value={readTime}
              onChange={(e) => setReadTime(e.target.value)}
              placeholder="e.g. 5 min read"
              className="w-full px-4 py-2.5 rounded-xl border border-solar-navy/15 text-xs sm:text-sm text-solar-navy focus:outline-hidden focus:border-solar-navy"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-solar-navy mb-1.5">
              URL Slug
            </label>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-solar-navy/15 text-xs text-solar-muted font-mono"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-solar-navy mb-1.5">
              Short Excerpt / Meta Description *
            </label>
            <textarea
              rows={2}
              required
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="A brief 1-2 sentence overview of what the reader will learn..."
              className="w-full px-4 py-2.5 rounded-xl border border-solar-navy/15 text-xs sm:text-sm text-solar-navy focus:outline-hidden focus:border-solar-navy resize-none"
            />
          </div>
        </div>
      </div>

      {/* Featured Cover Image */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-solar-navy/10 shadow-xs space-y-4">
        <h3 className="font-display font-bold text-base text-solar-navy pb-3 border-b border-solar-navy/10">
          Cover Image
        </h3>

        {imageUrl ? (
          <div className="relative aspect-16/9 max-w-md rounded-2xl overflow-hidden border border-solar-navy/10">
            <Image
              src={imageUrl}
              alt="Article cover preview"
              fill
              className="object-cover"
            />
            <button
              type="button"
              onClick={() => setImageUrl("")}
              className="absolute top-3 right-3 p-1.5 bg-red-600 text-white rounded-xl shadow-sm hover:bg-red-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <label className="block border-2 border-dashed border-solar-navy/20 hover:border-solar-amber rounded-3xl p-8 text-center cursor-pointer transition-colors">
            {uploading ? (
              <div className="flex flex-col items-center gap-2">
                <Loader2 className="w-8 h-8 text-solar-amber animate-spin" />
                <span className="text-xs font-bold text-solar-navy">
                  Uploading to Supabase CDN...
                </span>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <UploadCloud className="w-10 h-10 text-solar-muted" />
                <span className="text-xs font-bold text-solar-navy">
                  Upload article cover image
                </span>
                <span className="text-[10px] text-solar-muted">
                  Landscape 16:9 recommended (WebP, PNG, JPG)
                </span>
              </div>
            )}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              disabled={uploading}
              onChange={(e) => {
                if (e.target.files?.[0]) handleFileUpload(e.target.files[0]);
              }}
            />
          </label>
        )}
      </div>

      {/* Article Body */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-solar-navy/10 shadow-xs space-y-4">
        <h3 className="font-display font-bold text-base text-solar-navy pb-3 border-b border-solar-navy/10">
          Full Article Content (Markdown or Text)
        </h3>

        <textarea
          rows={14}
          required
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write your article paragraphs here. Use standard headings, bullet points, or numbers..."
          className="w-full px-4 py-3 rounded-2xl border border-solar-navy/15 text-xs sm:text-sm text-solar-navy focus:outline-hidden focus:border-solar-navy font-mono leading-relaxed"
        />

        <div className="flex items-center gap-2 pt-2">
          <input
            type="checkbox"
            id="isPublished"
            checked={isPublished}
            onChange={(e) => setIsPublished(e.target.checked)}
            className="rounded border-solar-navy/20 text-solar-navy cursor-pointer"
          />
          <label htmlFor="isPublished" className="text-xs font-bold text-solar-navy cursor-pointer">
            Publish immediately to live website
          </label>
        </div>
      </div>

      {/* Buttons */}
      <div className="flex items-center justify-end gap-3">
        <Link
          href="/admin/blogs"
          className="px-5 py-2.5 rounded-xl border border-solar-navy/20 text-xs font-bold text-solar-navy hover:bg-solar-navy/5"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={saving || uploading}
          className="inline-flex items-center gap-2 bg-solar-navy hover:bg-solar-deep text-white font-display font-bold text-xs px-6 py-3 rounded-xl shadow-md transition-all cursor-pointer disabled:opacity-50"
        >
          {saving ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-solar-amber" />
              <span>Publishing...</span>
            </>
          ) : (
            <>
              <CheckCircle2 className="w-4 h-4 text-solar-amber" />
              <span>Publish Article</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
