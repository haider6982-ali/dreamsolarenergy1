import type { Product, ProductCategory } from "@/content/products";
import type { SolarPackage } from "@/content/packages";
import {
  getProductBySlug,
  listCategories,
  listPackages,
  listProducts,
} from "@/lib/server/services/products.service";

export async function fetchCategories(): Promise<ProductCategory[]> {
  return listCategories();
}

export async function fetchProducts(): Promise<Product[]> {
  return listProducts();
}

export async function fetchProductBySlug(
  slug: string
): Promise<Product | undefined> {
  return getProductBySlug(slug);
}

export async function fetchProductsByCategory(
  categorySlug: string
): Promise<Product[]> {
  const all = await listProducts();
  if (!categorySlug || categorySlug === "all") return all;
  return all.filter((p) => p.categorySlug === categorySlug);
}

export async function fetchRelatedProducts(
  product: Product,
  limit = 4
): Promise<Product[]> {
  const all = await listProducts();
  return all
    .filter((p) => p.categorySlug === product.categorySlug && p.id !== product.id)
    .slice(0, limit);
}

export async function fetchPackages(): Promise<SolarPackage[]> {
  return listPackages();
}
