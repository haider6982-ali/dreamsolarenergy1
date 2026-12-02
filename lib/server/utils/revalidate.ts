import { revalidatePath, revalidateTag } from "next/cache";

/**
 * Centralized Next.js cache invalidation helpers so every mutation
 * consistently refreshes all affected public and admin routes.
 */
export function revalidateCatalog(opts?: { slug?: string; categorySlug?: string }) {
  revalidateTag("products");
  revalidatePath("/products");
  revalidatePath("/");
  revalidatePath("/admin/products");
  revalidatePath("/admin/categories");
  revalidatePath("/admin");

  if (opts?.slug) {
    revalidatePath(`/products/${opts.slug}`);
  }
  if (opts?.categorySlug) {
    revalidatePath(`/products/category/${opts.categorySlug}`);
  }
}

export function revalidateOrders() {
  revalidatePath("/admin/orders");
  revalidatePath("/admin/inquiries");
  revalidatePath("/admin");
}

export function revalidateInquiries() {
  revalidatePath("/admin/inquiries");
  revalidatePath("/admin");
}

export function revalidateBlogs(slug?: string) {
  revalidateTag("blogs");
  revalidatePath("/blog");
  revalidatePath("/admin/blogs");
  revalidatePath("/");
  if (slug) {
    revalidatePath(`/blog/${slug}`);
  }
}

export function revalidateProjects(slug?: string) {
  revalidateTag("projects");
  revalidatePath("/projects");
  revalidatePath("/admin/projects");
  revalidatePath("/admin");
  if (slug) {
    revalidatePath(`/projects/${slug}`);
  }
}

export function revalidatePackages() {
  revalidatePath("/services");
  revalidatePath("/admin/packages");
  revalidatePath("/admin");
  revalidatePath("/");
}
