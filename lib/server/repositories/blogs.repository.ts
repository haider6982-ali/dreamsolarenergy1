import { BlogPost, initialBlogs as fallbackBlogs } from "@/content/blogs";
import { createAdminClient, getReadClient } from "@/lib/supabase/admin";
import type { Database } from "@/lib/supabase/types";
import { safeJsonParse } from "@/lib/server/utils/parsers";
import { CMS_FALLBACK_SOURCES, DEFAULT_BLOG_IMAGE } from "./constants";

type BlogRow = Database["public"]["Tables"]["blogs"]["Row"];
type InquiryRow = Database["public"]["Tables"]["inquiries"]["Row"];

interface BlogFallbackMetadata {
  excerpt?: string;
  content?: string;
  coverImage?: string;
  author?: string;
  readTime?: string;
  isPublished?: boolean;
}

export interface CreateBlogInput {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  category: string;
  author: string;
  readTime: string;
  isPublished: boolean;
}

function mapBlogRow(row: BlogRow): BlogPost {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    content: row.content,
    coverImage: row.cover_image,
    category: row.category,
    author: row.author,
    readTime: row.read_time,
    isPublished: Boolean(row.is_published),
    publishedAt: row.published_at,
  };
}

function mapInquiryToBlog(row: InquiryRow): BlogPost | null {
  const meta = safeJsonParse<BlogFallbackMetadata>(row.message);
  if (!meta || meta.isPublished === false) return null;

  return {
    id: row.id,
    slug: row.system_size || row.id,
    title: row.customer_name || "Solar Guide",
    excerpt: meta.excerpt || "",
    content: meta.content || "",
    coverImage: meta.coverImage || DEFAULT_BLOG_IMAGE,
    category: row.property_type || "Solar Guide",
    author: meta.author || "Engr. Tariq & Technical Advisory",
    readTime: meta.readTime || "4 min read",
    isPublished: true,
    publishedAt: row.created_at,
  };
}

export async function findAllBlogs(): Promise<BlogPost[]> {
  try {
    const supabase = getReadClient(true);
    if (!supabase) return fallbackBlogs;

    const merged: BlogPost[] = [];
    const seenSlugs = new Set<string>();

    // 1. Primary `blogs` table
    const { data, error } = await (supabase.from("blogs") as any)
      .select("*")
      .eq("is_published", true)
      .order("published_at", { ascending: false });

    if (!error && Array.isArray(data)) {
      for (const b of data as BlogRow[]) {
        const post = mapBlogRow(b);
        seenSlugs.add(post.slug);
        merged.push(post);
      }
    }

    // 2. Fallback CMS articles in `inquiries` (`source = 'cms_blog'`)
    const { data: cmsData, error: cmsError } = await (
      supabase.from("inquiries") as any
    )
      .select("*")
      .eq("source", CMS_FALLBACK_SOURCES.BLOG)
      .order("created_at", { ascending: false });

    if (!cmsError && Array.isArray(cmsData)) {
      for (const row of cmsData as InquiryRow[]) {
        const mapped = mapInquiryToBlog(row);
        if (mapped && !seenSlugs.has(mapped.slug)) {
          seenSlugs.add(mapped.slug);
          merged.push(mapped);
        }
      }
    }

    // 3. Built-in educational guides
    for (const fb of fallbackBlogs) {
      if (!seenSlugs.has(fb.slug)) {
        seenSlugs.add(fb.slug);
        merged.push(fb);
      }
    }

    return merged;
  } catch (err) {
    console.warn("Falling back to local blogs:", err);
    return fallbackBlogs;
  }
}

export async function insertBlog(
  input: CreateBlogInput
): Promise<{ data?: { id: string; slug: string }; error?: string }> {
  const supabase = createAdminClient();

  // 1. Primary `blogs` table
  const { data, error } = await (supabase.from("blogs") as any)
    .insert({
      title: input.title,
      slug: input.slug,
      excerpt: input.excerpt,
      content: input.content,
      cover_image: input.coverImage,
      category: input.category,
      author: input.author,
      read_time: input.readTime,
      is_published: input.isPublished,
    })
    .select("id, slug")
    .single();

  if (!error && data) {
    return { data: data as { id: string; slug: string } };
  }

  // 2. Fallback to `inquiries` (`source = 'cms_blog'`)
  const payload = JSON.stringify({
    excerpt: input.excerpt,
    content: input.content,
    coverImage: input.coverImage,
    author: input.author,
    readTime: input.readTime,
    isPublished: input.isPublished,
  });

  const { data: cmsData, error: cmsError } = await (
    supabase.from("inquiries") as any
  )
    .insert({
      source: CMS_FALLBACK_SOURCES.BLOG,
      customer_name: input.title,
      phone: "N/A",
      property_type: input.category,
      system_size: input.slug,
      message: payload,
      status: input.isPublished ? "published" : "draft",
    })
    .select("id")
    .single();

  if (cmsError) {
    return { error: cmsError.message };
  }

  return { data: { id: cmsData?.id, slug: input.slug } };
}

export async function deleteBlogById(id: string): Promise<{ error?: string }> {
  const supabase = createAdminClient();

  const { data: deleted, error } = await (supabase.from("blogs") as any)
    .delete()
    .eq("id", id)
    .select("id");

  if (!error && Array.isArray(deleted) && deleted.length > 0) {
    return {};
  }

  const { error: cmsError } = await (supabase.from("inquiries") as any)
    .delete()
    .eq("id", id);

  return cmsError ? { error: cmsError.message } : {};
}
