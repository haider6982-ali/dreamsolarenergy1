"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search, Calendar, Clock, ArrowRight, BookOpen } from "lucide-react";
import { BlogPost } from "@/content/blogs";

interface Props {
  initialBlogs: BlogPost[];
}

export default function BlogListFilterable({ initialBlogs }: Props) {
  const [search, setSearch] = useState("");
  const [selectedCat, setSelectedCat] = useState("all");

  const categories = ["all", "Net Metering", "Agricultural Solar", "Buyer's Guide"];

  const filtered = initialBlogs.filter((post) => {
    const matchesCat = selectedCat === "all" || post.category === selectedCat;
    const term = search.toLowerCase();
    const matchesSearch =
      !term ||
      post.title.toLowerCase().includes(term) ||
      post.excerpt.toLowerCase().includes(term) ||
      post.category.toLowerCase().includes(term);
    return matchesCat && matchesSearch;
  });

  return (
    <div className="space-y-10">
      {/* Search & Categories */}
      <div className="bg-white p-4 sm:p-5 rounded-3xl border border-solar-navy/10 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-solar-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search guides, Net Metering rules, inverter advice..."
            className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm rounded-xl border border-solar-navy/15 text-solar-navy focus:outline-hidden focus:border-solar-navy"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setSelectedCat(c)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedCat === c
                  ? "bg-solar-navy text-white shadow-xs"
                  : "bg-solar-navy/5 text-solar-navy hover:bg-solar-navy/10"
              }`}
            >
              {c === "all" ? "All Topics" : c}
            </button>
          ))}
        </div>
      </div>

      {/* Articles Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-3xl border border-dashed border-solar-navy/20 p-16 text-center space-y-3">
          <BookOpen className="w-10 h-10 text-solar-muted mx-auto stroke-1" />
          <h3 className="font-display font-bold text-base text-solar-navy">
            No articles found
          </h3>
          <p className="text-xs text-solar-muted">
            Try adjusting your search query or switching category filters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filtered.map((post) => (
            <article
              key={post.id}
              className="group flex flex-col bg-white rounded-3xl border border-solar-navy/10 overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300"
            >
              <div className="relative h-52 w-full overflow-hidden bg-solar-navy/5">
                <Image
                  src={post.coverImage}
                  alt={post.title}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
                <div className="absolute top-3 left-3">
                  <span className="bg-solar-navy/90 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider backdrop-blur-xs">
                    {post.category}
                  </span>
                </div>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2.5">
                  <div className="flex items-center gap-3 text-[11px] text-solar-muted">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      <span>
                        {new Date(post.publishedAt).toLocaleDateString(
                          "en-GB",
                          {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          }
                        )}
                      </span>
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>{post.readTime}</span>
                    </span>
                  </div>

                  <h3 className="font-display font-bold text-lg text-solar-navy group-hover:text-solar-amber transition-colors line-clamp-2 leading-snug">
                    <Link href={`/blog/${post.slug}`}>
                      {post.title}
                    </Link>
                  </h3>

                  <p className="text-xs text-solar-muted line-clamp-3 leading-relaxed">
                    {post.excerpt}
                  </p>
                </div>

                <div className="pt-4 border-t border-solar-navy/5 flex items-center justify-between">
                  <span className="text-[11px] font-medium text-solar-muted truncate max-w-[150px]">
                    {post.author}
                  </span>
                  <Link
                    href={`/blog/${post.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-solar-navy group-hover:text-solar-amber transition-colors"
                  >
                    <span>Read Article</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
