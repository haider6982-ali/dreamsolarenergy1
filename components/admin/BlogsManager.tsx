"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Plus, Trash2, ExternalLink, Calendar, Clock, BookOpen } from "lucide-react";
import { deleteBlogAction } from "@/app/admin/blogs/actions";
import { BlogPost } from "@/content/blogs";

interface Props {
  initialBlogs: BlogPost[];
}

export default function BlogsManager({ initialBlogs }: Props) {
  const [blogs, setBlogs] = useState<BlogPost[]>(initialBlogs);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this solar blog article?")) return;
    setDeletingId(id);
    const res = await deleteBlogAction(id);
    setDeletingId(null);
    if (res.success) {
      setBlogs((prev) => prev.filter((b) => b.id !== id));
    } else {
      alert("Failed to delete blog: " + res.error);
    }
  };

  return (
    <div className="space-y-6">
      {blogs.length === 0 ? (
        <div className="bg-white rounded-3xl border border-dashed border-solar-navy/20 p-16 text-center space-y-4">
          <BookOpen className="w-12 h-12 text-solar-muted mx-auto stroke-1" />
          <h3 className="font-display font-bold text-lg text-solar-navy">
            No articles published yet
          </h3>
          <p className="text-xs text-solar-muted max-w-sm mx-auto">
            Publish educational guides on MEPCO net metering and solar hardware to educate customers and boost SEO.
          </p>
          <Link
            href="/admin/blogs/new"
            className="inline-flex items-center gap-2 bg-solar-navy text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow-xs"
          >
            <Plus className="w-3.5 h-3.5 text-solar-amber" />
            <span>Write New Article</span>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {blogs.map((b) => (
            <div
              key={b.id}
              className="bg-white rounded-3xl border border-solar-navy/10 overflow-hidden shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="relative h-44 w-full bg-solar-navy/5">
                  <Image
                    src={b.coverImage}
                    alt={b.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                  <div className="absolute top-3 left-3">
                    <span className="bg-solar-navy/90 text-white text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                      {b.category}
                    </span>
                  </div>
                  <div className="absolute top-3 right-3 flex items-center gap-1.5">
                    <Link
                      href={`/blog/${b.slug}`}
                      target="_blank"
                      className="p-1.5 bg-white/90 hover:bg-white text-solar-navy rounded-lg shadow-sm"
                      title="View live post"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                    <button
                      disabled={deletingId === b.id}
                      onClick={() => handleDelete(b.id)}
                      className="p-1.5 bg-red-500 hover:bg-red-600 text-white rounded-lg shadow-sm cursor-pointer"
                      title="Delete article"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="p-5 space-y-2">
                  <div className="flex items-center gap-2 text-[11px] text-solar-muted">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      <span>{new Date(b.publishedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span>
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>{b.readTime}</span>
                    </span>
                  </div>

                  <h3 className="font-display font-bold text-sm text-solar-navy line-clamp-2">
                    {b.title}
                  </h3>

                  <p className="text-xs text-solar-muted line-clamp-2 leading-relaxed">
                    {b.excerpt}
                  </p>
                </div>
              </div>

              <div className="p-5 pt-0 border-t border-solar-navy/5">
                <span className="text-[10px] text-solar-muted block pt-3">
                  Author: {b.author}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
