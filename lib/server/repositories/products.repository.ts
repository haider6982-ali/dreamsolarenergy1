import {
  Product,
  ProductCategory,
  allProducts as fallbackProducts,
  productCategories as fallbackCategories,
} from "@/content/products";
import {
  SolarPackage,
  solarPackages as fallbackPackages,
} from "@/content/packages";
import { createAdminClient, getReadClient } from "@/lib/supabase/admin";
import type { Database } from "@/lib/supabase/types";
import { DEFAULT_PRODUCT_IMAGE } from "./constants";

type ProductRow = Database["public"]["Tables"]["products"]["Row"];
type CategoryRow = Database["public"]["Tables"]["categories"]["Row"];
type PackageRow = Database["public"]["Tables"]["solar_packages"]["Row"];

function mapProductRow(row: ProductRow): Product {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category_slug.replace("-", " "),
    categorySlug: row.category_slug,
    brand: row.brand,
    tagline: row.tagline || "",
    specs: row.specs || "",
    price: row.price,
    badge: row.badge || "",
    warranty: row.warranty || "Official Brand Warranty",
    image: row.image_url,
    imageFallback: row.image_fallback_url || row.image_url,
    features: Array.isArray(row.features) ? (row.features as string[]) : [],
    description: row.description || "",
    inStock: row.in_stock,
    isFeatured: row.is_featured,
  };
}

function mapPackageRow(row: PackageRow): SolarPackage {
  return {
    id: row.package_key,
    name: row.name,
    type: row.type,
    idealFor: row.ideal_for || "",
    unitsMonthly: row.units_monthly || "",
    billSavings: row.bill_savings || "",
    priceEstimate: row.price_estimate || undefined,
    loads: Array.isArray(row.loads) ? (row.loads as string[]) : [],
    hardware: Array.isArray(row.hardware) ? (row.hardware as string[]) : [],
    warranty: row.warranty || "",
    badge: row.badge || "",
    image: row.image_url,
    whatsappMessage: row.whatsapp_message || "",
  };
}

export async function findAllCategories(): Promise<ProductCategory[]> {
  try {
    const supabase = getReadClient(false);
    if (!supabase) return fallbackCategories;

    const { data, error } = await (supabase.from("categories") as any)
      .select("*")
      .order("display_order", { ascending: true });

    if (error || !data || data.length === 0) {
      return fallbackCategories;
    }

    const { data: countData } = await (supabase.from("products") as any).select(
      "category_slug"
    );

    const counts: Record<string, number> = {};
    if (Array.isArray(countData)) {
      for (const row of countData as Array<{ category_slug: string }>) {
        counts[row.category_slug] = (counts[row.category_slug] || 0) + 1;
      }
    }

    return (data as CategoryRow[]).map((c) => ({
      name: c.name,
      slug: c.slug,
      folder: c.folder,
      icon: c.icon,
      count: counts[c.slug] || 0,
    }));
  } catch (err) {
    console.warn("Falling back to local categories:", err);
    return fallbackCategories;
  }
}

export async function findAllProducts(): Promise<Product[]> {
  try {
    const supabase = getReadClient(false);
    if (!supabase) return fallbackProducts;

    const { data, error } = await (supabase.from("products") as any)
      .select("*")
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error || !data || data.length === 0) {
      return fallbackProducts;
    }

    return (data as ProductRow[]).map(mapProductRow);
  } catch (err) {
    console.warn("Falling back to local products:", err);
    return fallbackProducts;
  }
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function findProductBySlug(slug: string): Promise<Product | undefined> {
  try {
    const supabase = getReadClient(false);
    if (!supabase) {
      return fallbackProducts.find((p) => p.slug === slug || p.id === slug);
    }

    const queryColumn = UUID_REGEX.test(slug) ? "id" : "slug";
    const { data, error } = await (supabase.from("products") as any)
      .select("*")
      .eq(queryColumn, slug)
      .maybeSingle();

    if (error || !data) {
      return fallbackProducts.find((p) => p.slug === slug || p.id === slug);
    }

    return mapProductRow(data as ProductRow);
  } catch (err) {
    console.warn("Falling back to local product lookup:", err);
    return fallbackProducts.find((p) => p.slug === slug || p.id === slug);
  }
}

export async function findAllPackages(): Promise<SolarPackage[]> {
  try {
    const supabase = getReadClient(false);
    if (!supabase) return fallbackPackages;

    const { data, error } = await (supabase.from("solar_packages") as any)
      .select("*")
      .order("display_order", { ascending: true });

    if (error || !data || data.length === 0) {
      return fallbackPackages;
    }

    return (data as PackageRow[]).map(mapPackageRow);
  } catch (err) {
    console.warn("Falling back to local solar packages:", err);
    return fallbackPackages;
  }
}

export interface ProductWriteInput {
  name: string;
  slug: string;
  categorySlug: string;
  brand: string;
  tagline: string | null;
  specs: string | null;
  price: string;
  badge: string | null;
  warranty: string;
  imageUrl: string;
  features: string[];
  description: string | null;
  inStock: boolean;
  isFeatured: boolean;
}

export async function insertProduct(
  input: ProductWriteInput
): Promise<{ data?: { id: string; slug: string }; error?: string }> {
  const supabase = createAdminClient();

  const { data: categoryData } = await (supabase.from("categories") as any)
    .select("id")
    .eq("slug", input.categorySlug)
    .single();

  const categoryId =
    (categoryData as { id?: string } | null)?.id ||
    "00000000-0000-0000-0000-000000000000";

  const { data, error } = await (supabase.from("products") as any)
    .insert({
      name: input.name,
      slug: input.slug,
      category_id: categoryId,
      category_slug: input.categorySlug,
      brand: input.brand,
      tagline: input.tagline,
      specs: input.specs,
      price: input.price,
      badge: input.badge,
      warranty: input.warranty,
      image_url: input.imageUrl || DEFAULT_PRODUCT_IMAGE,
      features: input.features,
      description: input.description,
      in_stock: input.inStock,
      is_featured: input.isFeatured,
    })
    .select("id, slug")
    .single();

  if (error) return { error: error.message };
  return { data: data as { id: string; slug: string } };
}

export async function updateProductById(
  id: string,
  input: ProductWriteInput
): Promise<{ error?: string }> {
  const supabase = createAdminClient();

  const { error } = await (supabase.from("products") as any)
    .update({
      name: input.name,
      slug: input.slug,
      category_slug: input.categorySlug,
      brand: input.brand,
      tagline: input.tagline,
      specs: input.specs,
      price: input.price,
      badge: input.badge,
      warranty: input.warranty,
      image_url: input.imageUrl,
      features: input.features,
      description: input.description,
      in_stock: input.inStock,
      is_featured: input.isFeatured,
    })
    .eq("id", id);

  return error ? { error: error.message } : {};
}

export async function updateProductStockById(
  id: string,
  inStock: boolean
): Promise<{ error?: string }> {
  const supabase = createAdminClient();
  const { error } = await (supabase.from("products") as any)
    .update({ in_stock: inStock })
    .eq("id", id);

  return error ? { error: error.message } : {};
}

export async function deleteProductById(id: string): Promise<{ error?: string }> {
  const supabase = createAdminClient();
  const { error } = await (supabase.from("products") as any)
    .delete()
    .eq("id", id);

  return error ? { error: error.message } : {};
}

export async function insertCategory(input: {
  name: string;
  slug: string;
  folder: string;
  icon: string;
}): Promise<{ error?: string }> {
  const supabase = createAdminClient();
  const { error } = await (supabase.from("categories") as any).insert(input);
  return error ? { error: error.message } : {};
}

export async function deleteCategoryById(id: string): Promise<{ error?: string }> {
  const supabase = createAdminClient();
  const { error } = await (supabase.from("categories") as any)
    .delete()
    .eq("id", id);

  return error ? { error: error.message } : {};
}

export interface PackageWriteInput {
  packageKey: string;
  name: string;
  type: string;
  idealFor: string | null;
  unitsMonthly: string | null;
  billSavings: string | null;
  priceEstimate: string | null;
  loads: string[];
  hardware: string[];
  warranty: string | null;
  badge: string | null;
  imageUrl: string;
  whatsappMessage: string | null;
}

export async function upsertPackage(
  input: PackageWriteInput
): Promise<{ error?: string }> {
  const supabase = createAdminClient();
  const { error } = await (supabase.from("solar_packages") as any).upsert(
    {
      package_key: input.packageKey,
      name: input.name,
      type: input.type,
      ideal_for: input.idealFor,
      units_monthly: input.unitsMonthly,
      bill_savings: input.billSavings,
      price_estimate: input.priceEstimate,
      loads: input.loads,
      hardware: input.hardware,
      warranty: input.warranty,
      badge: input.badge,
      image_url: input.imageUrl,
      whatsapp_message: input.whatsappMessage,
    },
    { onConflict: "package_key" }
  );

  return error ? { error: error.message } : {};
}

export async function deletePackageByKey(
  packageKey: string
): Promise<{ error?: string }> {
  const supabase = createAdminClient();
  const { error } = await (supabase.from("solar_packages") as any)
    .delete()
    .eq("package_key", packageKey);

  return error ? { error: error.message } : {};
}
