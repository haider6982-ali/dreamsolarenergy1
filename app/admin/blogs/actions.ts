"use server";

import { createBlog, removeBlog } from "@/lib/server/services/blogs.service";

export async function createBlogAction(formData: FormData) {
  return createBlog(formData);
}

export async function deleteBlogAction(id: string) {
  return removeBlog(id);
}
