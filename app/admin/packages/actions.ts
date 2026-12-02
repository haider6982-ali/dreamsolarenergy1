"use server";

import {
  removePackage,
  savePackage,
} from "@/lib/server/services/products.service";

export async function savePackageAction(formData: FormData) {
  return savePackage(formData);
}

export async function deletePackageAction(packageKey: string) {
  return removePackage(packageKey);
}
