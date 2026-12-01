import React from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { fetchBlogs } from "@/lib/data/blogs";
import BlogsManager from "@/components/admin/BlogsManager";

export const revalidate = 0;

export default async function AdminBlogsPage() {
  const blogs = await fetchBlogs();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-solar-amber">
            Content & Education
          </span>
          <h1 className="font-display font-black text-2xl sm:text-3xl text-solar-navy tracking-tight mt-0.5">
            Solar Blog & Articles
          </h1>
          <p className="text-xs text-solar-muted mt-1">
            Publish educational articles on MEPCO net metering, hardware reviews, and solar investment guides.
          </p>
        </div>

        <Link
          href="/admin/blogs/new"
          className="inline-flex items-center gap-2 bg-solar-navy hover:bg-solar-deep text-white font-display font-bold text-xs px-4 py-2.5 rounded-xl shadow-xs transition-all cursor-pointer whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 text-solar-amber" />
          <span>Write New Article</span>
        </Link>
      </div>

      <BlogsManager initialBlogs={blogs} />
    </div>
  );
}
