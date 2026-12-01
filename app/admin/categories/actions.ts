"use server";

import {
  createCategory,
  removeCategory,
} from "@/lib/server/services/products.service";

export async function createCategoryAction(formData: FormData) {
  return createCategory(formData);
}

export async function deleteCategoryAction(id: string) {
  return removeCategory(id);
}
