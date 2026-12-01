"use server";

import {
  createProduct,
  removeProduct,
  setProductStock,
  updateProduct,
} from "@/lib/server/services/products.service";

export async function createProductAction(formData: FormData) {
  return createProduct(formData);
}

export async function updateProductAction(id: string, formData: FormData) {
  return updateProduct(id, formData);
}

export async function deleteProductAction(id: string) {
  return removeProduct(id);
}

export async function toggleProductStockAction(id: string, inStock: boolean) {
  return setProductStock(id, inStock);
}
