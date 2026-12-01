import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, Clock, Calendar } from "lucide-react";
import { fetchBlogs } from "@/lib/data/blogs";

export default async function HomeBlogPreview() {
  const allBlogs = await fetchBlogs();
  const featured = allBlogs.slice(0, 3);

  if (featured.length === 0) return null;

  return (
    <section className="py-16 sm:py-24 bg-solar-subtle/50 border-t border-solar-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-solar-navy/10 text-solar-navy text-xs font-bold uppercase tracking-wider">
              <BookOpen className="w-3.5 h-3.5 text-solar-amber" />
              <span>Solar Knowledge Base</span>
            </div>
            <h2 className="font-display font-black text-3xl sm:text-4xl text-solar-navy tracking-tight">
              Latest Solar Insights & Guides
            </h2>
            <p className="text-xs sm:text-sm text-solar-muted leading-relaxed">
              Stay informed on MEPCO net metering policies, solar hardware pricing trends in Pakistan, and practical maintenance tips.
            </p>
          </div>

          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-solar-navy hover:text-solar-amber transition-colors self-start md:self-auto"
          >
            <span>Read All Articles</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {featured.map((post) => (
            <article
              key={post.id}
              className="group flex flex-col bg-white rounded-3xl border border-solar-navy/10 overflow-hidden hover:shadow-lg transition-all"
            >
              <div className="relative h-48 w-full overflow-hidden bg-solar-navy/5">
                <Image
                  src={post.coverImage}
                  alt={post.title}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3">
                  <span className="bg-solar-navy/90 text-white text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                    {post.category}
                  </span>
                </div>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-3 text-[11px] text-solar-muted">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      <span>{new Date(post.publishedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</span>
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>{post.readTime}</span>
                    </span>
                  </div>

                  <h3 className="font-display font-bold text-base text-solar-navy group-hover:text-solar-amber transition-colors line-clamp-2 leading-snug">
                    <Link href={`/blog/${post.slug}`}>
                      {post.title}
                    </Link>
                  </h3>

                  <p className="text-xs text-solar-muted line-clamp-2 leading-relaxed">
                    {post.excerpt}
                  </p>
                </div>

                <Link
                  href={`/blog/${post.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-solar-navy group-hover:text-solar-amber transition-colors pt-2 border-t border-solar-navy/10"
                >
                  <span>Read Full Article</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
