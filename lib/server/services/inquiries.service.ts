import {
  countInquiries,
  deleteInquiryById,
  findAllInquiries,
  insertInquiry,
  updateInquiryStatusById,
  type CreateInquiryInput,
  type InquiryRow,
} from "@/lib/server/repositories/inquiries.repository";
import { fail, ok } from "@/lib/server/utils/responses";
import { revalidateInquiries } from "@/lib/server/utils/revalidate";
import { verifyAdminSession } from "./auth.service";

export async function listInquiries(): Promise<InquiryRow[]> {
  return findAllInquiries();
}

export async function getInquiriesCount(): Promise<number> {
  return countInquiries();
}

export async function submitInquiry(input: CreateInquiryInput) {
  try {
    if (!input.phone?.trim()) {
      return { success: false };
    }

    const res = await insertInquiry(input);
    if (res.error) {
      console.warn("Could not record lead to Supabase:", res.error);
      return { success: false };
    }

    revalidateInquiries();
    return { success: true };
  } catch (err) {
    console.warn("Could not record lead to Supabase:", err);
    return { success: false };
  }
}

export async function changeInquiryStatus(id: string, status: string) {
  const authError = await verifyAdminSession();
  if (authError) return fail(authError);

  try {
    const res = await updateInquiryStatusById(id, status);
    if (res.error) return fail(res.error);

    revalidateInquiries();
    return ok();
  } catch (err) {
    return fail(err, "Failed to update inquiry status");
  }
}

export async function removeInquiry(id: string) {
  const authError = await verifyAdminSession();
  if (authError) return fail(authError);

  try {
    const res = await deleteInquiryById(id);
    if (res.error) return fail(res.error);

    revalidateInquiries();
    return ok();
  } catch (err) {
    return fail(err, "Failed to delete inquiry");
  }
}
