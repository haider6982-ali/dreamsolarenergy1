"use server";

import {
  changeInquiryStatus,
  removeInquiry,
} from "@/lib/server/services/inquiries.service";

export async function updateInquiryStatusAction(id: string, status: string) {
  return changeInquiryStatus(id, status);
}

export async function deleteInquiryAction(id: string) {
  return removeInquiry(id);
}
