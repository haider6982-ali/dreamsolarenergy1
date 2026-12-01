import React from "react";
import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Calendar,
  Clock,
  ArrowLeft,
  ArrowRight,
  MessageSquare,
  User,
  BookOpen,
} from "lucide-react";
import { fetchBlogs, fetchBlogBySlug } from "@/lib/data/blogs";
import ArticleRenderer from "@/components/ui/ArticleRenderer";

export async function generateStaticParams() {
  const blogs = await fetchBlogs();
  return blogs.map((b) => ({
    slug: b.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const blog = await fetchBlogBySlug(slug);

  if (!blog) {
    return { title: "Article Not Found | Dream Solar Energy" };
  }

  return {
    title: `${blog.title} | Dream Solar Energy`,
    description: blog.excerpt,
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const blog = await fetchBlogBySlug(slug);

  if (!blog) {
    notFound();
  }

  const allBlogs = await fetchBlogs();
  const related = allBlogs.filter((b) => b.id !== blog.id).slice(0, 2);

  return (
    <article className="bg-solar-alabaster min-h-screen pt-24 sm:pt-28 pb-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-xs font-bold text-solar-navy hover:text-solar-amber transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Articles</span>
          </Link>

          <span className="text-[11px] font-bold uppercase tracking-wider text-solar-deep bg-solar-amber/20 border border-solar-amber/30 px-3 py-1 rounded-full">
            {blog.category}
          </span>
        </div>

        {/* Title & Metadata */}
        <header className="space-y-4">
          <h1 className="font-display font-black text-2xl sm:text-4xl lg:text-[42px] text-solar-navy tracking-tight leading-[1.15]">
            {blog.title}
          </h1>

          {blog.excerpt && (
            <p className="text-sm sm:text-base text-solar-muted leading-relaxed border-l-4 border-solar-amber pl-4">
              {blog.excerpt}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-4 text-xs text-solar-muted pt-3 border-b border-solar-border pb-5">
            <span className="flex items-center gap-1.5 font-semibold text-solar-navy">
              <User className="w-3.5 h-3.5 text-solar-amber" />
              <span>{blog.author}</span>
            </span>
            <span>&bull;</span>
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              <span>
                {new Date(blog.publishedAt).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </span>
            </span>
            <span>&bull;</span>
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              <span>{blog.readTime}</span>
            </span>
          </div>
        </header>

        {/* Featured Cover Image */}
        <div className="relative aspect-[16/9] w-full rounded-3xl overflow-hidden bg-solar-navy/5 border border-solar-border shadow-md">
          <Image
            src={blog.coverImage}
            alt={blog.title}
            fill
            priority
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 896px"
          />
        </div>

        {/* Formatted Article Body */}
        <div className="bg-white p-6 sm:p-10 rounded-3xl border border-solar-border shadow-xs">
          <ArticleRenderer content={blog.content} />

          {/* Expert Consultation Banner */}
          <div className="mt-10 p-6 sm:p-8 rounded-2xl bg-solar-deep text-white flex flex-col sm:flex-row items-center justify-between gap-6 shadow-md">
            <div className="space-y-1.5 text-center sm:text-left">
              <h3 className="font-display font-bold text-lg text-white">
                Need Engineering Advice on This Topic?
              </h3>
              <p className="text-xs text-white/75 max-w-md leading-relaxed">
                Our certified solar engineering team in Vehari provides free guidance on MEPCO rules, inverter selection, and system sizing.
              </p>
            </div>

            <a
              href={`https://wa.me/923202200884?text=${encodeURIComponent(
                `Hello Dream Solar Energy, I read your article: "${blog.title}". I would like to ask a technical question regarding my installation.`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold text-xs px-5 py-3 rounded-xl transition-all shrink-0 shadow-sm"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Ask on WhatsApp</span>
            </a>
          </div>
        </div>

        {/* Related Guides */}
        {related.length > 0 && (
          <div className="space-y-4 pt-4">
            <h3 className="font-display font-bold text-lg text-solar-navy flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-solar-amber" />
              <span>Related Solar Guides</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {related.map((rel) => (
                <Link
                  key={rel.id}
                  href={`/blog/${rel.slug}`}
                  className="bg-white p-5 rounded-2xl border border-solar-border space-y-2.5 hover:border-solar-navy/30 hover:shadow-sm transition-all flex flex-col justify-between group"
                >
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-solar-amber">
                      {rel.category}
                    </span>
                    <h4 className="font-display font-bold text-sm text-solar-navy group-hover:text-solar-gold mt-1 line-clamp-2 leading-snug">
                      {rel.title}
                    </h4>
                  </div>
                  <span className="text-xs font-bold text-solar-navy group-hover:text-solar-amber pt-2.5 border-t border-solar-border/60 inline-flex items-center gap-1.5">
                    <span>Read Article</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
