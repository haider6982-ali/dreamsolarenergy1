import {
  deleteBlogById,
  findAllBlogs,
  insertBlog,
} from "@/lib/server/repositories/blogs.repository";
import { DEFAULT_BLOG_IMAGE } from "@/lib/server/repositories/constants";
import { getFormBoolean, getFormString } from "@/lib/server/utils/parsers";
import { fail, ok } from "@/lib/server/utils/responses";
import { revalidateBlogs } from "@/lib/server/utils/revalidate";
import { resolveSlug } from "@/lib/server/utils/slug";
import { verifyAdminSession } from "./auth.service";

export const listBlogs = findAllBlogs;

export async function createBlog(formData: FormData) {
  const authError = await verifyAdminSession();
  if (authError) return fail(authError);

  try {
    const title = getFormString(formData, "title");
    if (!title) return fail("Article title is required.");

    const slug = resolveSlug(getFormString(formData, "slug"), title);

    const res = await insertBlog({
      title,
      slug,
      excerpt: getFormString(formData, "excerpt"),
      content: getFormString(formData, "content"),
      coverImage: getFormString(formData, "coverImage", DEFAULT_BLOG_IMAGE),
      category: getFormString(formData, "category", "Solar Guide"),
      author: getFormString(formData, "author", "Engr. Tariq & Technical Advisory"),
      readTime: getFormString(formData, "readTime", "4 min read"),
      isPublished: getFormBoolean(formData, "isPublished"),
    });

    if (res.error || !res.data) {
      return fail(res.error, "Failed to create blog");
    }

    revalidateBlogs(slug);
    return ok(res.data);
  } catch (err) {
    return fail(err, "Failed to create blog");
  }
}

export async function removeBlog(id: string) {
  const authError = await verifyAdminSession();
  if (authError) return fail(authError);

  try {
    const res = await deleteBlogById(id);
    if (res.error) return fail(res.error);

    revalidateBlogs();
    return ok();
  } catch (err) {
    return fail(err, "Failed to delete blog");
  }
}
