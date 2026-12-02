import {
  deleteCategoryById,
  deletePackageByKey,
  deleteProductById,
  findAllCategories,
  findAllPackages,
  findAllProducts,
  findProductBySlug,
  insertCategory,
  insertProduct,
  updateProductById,
  updateProductStockById,
  upsertPackage,
  type ProductWriteInput,
} from "@/lib/server/repositories/products.repository";
import { DEFAULT_PRODUCT_IMAGE } from "@/lib/server/repositories/constants";
import {
  getFormBoolean,
  getFormNullableString,
  getFormString,
  parseStringList,
} from "@/lib/server/utils/parsers";
import { fail, ok } from "@/lib/server/utils/responses";
import {
  revalidateCatalog,
  revalidatePackages,
} from "@/lib/server/utils/revalidate";
import { resolveSlug } from "@/lib/server/utils/slug";
import { verifyAdminSession } from "./auth.service";

function parseProductFormData(formData: FormData): ProductWriteInput {
  const name = getFormString(formData, "name");
  const slug = resolveSlug(getFormString(formData, "slug"), name);

  return {
    name,
    slug,
    categorySlug: getFormString(formData, "categorySlug"),
    brand: getFormString(formData, "brand", "Dream Solar"),
    tagline: getFormNullableString(formData, "tagline"),
    specs: getFormNullableString(formData, "specs"),
    price: getFormString(formData, "price", "Call / Inquire for Daily Rate"),
    badge: getFormNullableString(formData, "badge"),
    warranty: getFormString(formData, "warranty", "Official Brand Warranty"),
    imageUrl: getFormString(formData, "imageUrl", DEFAULT_PRODUCT_IMAGE),
    features: parseStringList(formData.get("features")),
    description: getFormNullableString(formData, "description"),
    inStock: getFormBoolean(formData, "inStock"),
    isFeatured: getFormBoolean(formData, "isFeatured"),
  };
}

export const listCategories = findAllCategories;
export const listProducts = findAllProducts;
export const getProductBySlug = findProductBySlug;
export const listPackages = findAllPackages;

export async function createProduct(formData: FormData) {
  const authError = await verifyAdminSession();
  if (authError) return fail(authError);

  try {
    const input = parseProductFormData(formData);
    if (!input.name) return fail("Product name is required.");

    const res = await insertProduct(input);
    if (res.error || !res.data) {
      return fail(res.error, "Failed to create product");
    }

    revalidateCatalog({ slug: input.slug, categorySlug: input.categorySlug });
    return ok(res.data);
  } catch (err) {
    return fail(err, "Failed to create product");
  }
}

export async function updateProduct(id: string, formData: FormData) {
  const authError = await verifyAdminSession();
  if (authError) return fail(authError);

  try {
    const input = parseProductFormData(formData);
    if (!input.name) return fail("Product name is required.");

    const res = await updateProductById(id, input);
    if (res.error) return fail(res.error);

    revalidateCatalog({ slug: input.slug, categorySlug: input.categorySlug });
    return ok();
  } catch (err) {
    return fail(err, "Failed to update product");
  }
}

export async function removeProduct(id: string) {
  const authError = await verifyAdminSession();
  if (authError) return fail(authError);

  try {
    const res = await deleteProductById(id);
    if (res.error) return fail(res.error);

    revalidateCatalog();
    return ok();
  } catch (err) {
    return fail(err, "Failed to delete product");
  }
}

export async function setProductStock(id: string, inStock: boolean) {
  const authError = await verifyAdminSession();
  if (authError) return fail(authError);

  try {
    const res = await updateProductStockById(id, inStock);
    if (res.error) return fail(res.error);

    revalidateCatalog();
    return ok();
  } catch (err) {
    return fail(err, "Failed to update product stock");
  }
}

export async function createCategory(formData: FormData) {
  const authError = await verifyAdminSession();
  if (authError) return fail(authError);

  try {
    const name = getFormString(formData, "name");
    if (!name) return fail("Category name is required.");

    const slug = resolveSlug(getFormString(formData, "slug"), name);
    const folder = getFormString(formData, "folder", name);
    const icon = getFormString(formData, "icon", "Zap");

    const res = await insertCategory({ name, slug, folder, icon });
    if (res.error) return fail(res.error);

    revalidateCatalog({ categorySlug: slug });
    return ok();
  } catch (err) {
    return fail(err, "Failed to create category");
  }
}

export async function removeCategory(id: string) {
  const authError = await verifyAdminSession();
  if (authError) return fail(authError);

  try {
    const res = await deleteCategoryById(id);
    if (res.error) return fail(res.error);

    revalidateCatalog();
    return ok();
  } catch (err) {
    return fail(err, "Failed to delete category");
  }
}

export async function savePackage(formData: FormData) {
  const authError = await verifyAdminSession();
  if (authError) return fail(authError);

  try {
    const name = getFormString(formData, "name");
    if (!name) return fail("Package name is required.");

    const existingKey = getFormString(formData, "packageKey");
    const packageKey = existingKey || `pkg-${resolveSlug("", name)}`;

    const res = await upsertPackage({
      packageKey,
      name,
      type: getFormString(formData, "type", "Hybrid Solar System"),
      idealFor: getFormNullableString(formData, "idealFor"),
      unitsMonthly: getFormNullableString(formData, "unitsMonthly"),
      billSavings: getFormNullableString(formData, "billSavings"),
      priceEstimate: getFormNullableString(formData, "priceEstimate"),
      loads: parseStringList(formData.get("loads")),
      hardware: parseStringList(formData.get("hardware")),
      warranty: getFormNullableString(formData, "warranty"),
      badge: getFormNullableString(formData, "badge"),
      imageUrl: getFormString(formData, "imageUrl", "/images/pkg-6kw-rooftop.jpg"),
      whatsappMessage: getFormNullableString(formData, "whatsappMessage"),
    });

    if (res.error) return fail(res.error, "Failed to save solar package");

    revalidatePackages();
    return ok({ packageKey });
  } catch (err) {
    return fail(err, "Failed to save solar package");
  }
}

export async function removePackage(packageKey: string) {
  const authError = await verifyAdminSession();
  if (authError) return fail(authError);

  try {
    const res = await deletePackageByKey(packageKey);
    if (res.error) return fail(res.error);

    revalidatePackages();
    return ok();
  } catch (err) {
    return fail(err, "Failed to delete solar package");
  }
}
