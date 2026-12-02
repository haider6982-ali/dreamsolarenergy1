// AUTO-GENERATED FILE BY scripts/generate_catalog.py
// DO NOT EDIT DIRECTLY; RUN 'npm run catalog' TO REGENERATE

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: string;
  categorySlug: string;
  brand: string;
  tagline: string;
  specs: string;
  price: string;
  badge: string;
  warranty: string;
  image: string;
  imageFallback: string;
  features: string[];
  description: string;
  inStock?: boolean;
  isFeatured?: boolean;
}

export interface ProductCategory {
  name: string;
  slug: string;
  folder: string;
  icon: string;
  count: number;
}

export interface CatalogData {
  metadata: {
    totalProducts: number;
    generatedAt: string;
    company: string;
    location: string;
    whatsapp: string;
    phone: string;
  };
  categories: ProductCategory[];
  products: Product[];
}

import catalogRaw from "./products.json";

export const catalog: CatalogData = catalogRaw as CatalogData;
export const allProducts: Product[] = catalog.products;
export const productCategories: ProductCategory[] = catalog.categories;

export function getProductBySlug(slug: string): Product | undefined {
  return allProducts.find((p) => p.slug === slug || p.id === slug);
}

export function getProductsByCategory(categorySlug: string): Product[] {
  if (!categorySlug || categorySlug === "all") return allProducts;
  return allProducts.filter((p) => p.categorySlug === categorySlug);
}

export function getRelatedProducts(product: Product, limit = 4): Product[] {
  return allProducts
    .filter((p) => p.categorySlug === product.categorySlug && p.id !== product.id)
    .slice(0, limit);
}
