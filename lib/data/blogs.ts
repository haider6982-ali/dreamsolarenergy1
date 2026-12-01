import type { BlogPost } from "@/content/blogs";
import { listBlogs } from "@/lib/server/services/blogs.service";

export async function fetchBlogs(): Promise<BlogPost[]> {
  return listBlogs();
}

export async function fetchBlogBySlug(
  slug: string
): Promise<BlogPost | undefined> {
  const all = await listBlogs();
  return all.find((b) => b.slug === slug || b.id === slug);
}
