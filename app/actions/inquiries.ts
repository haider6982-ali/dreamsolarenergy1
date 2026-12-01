"use server";

import { submitInquiry } from "@/lib/server/services/inquiries.service";
import type { CreateInquiryInput } from "@/lib/server/repositories/inquiries.repository";

export async function submitLeadInquiry(data: CreateInquiryInput) {
  return submitInquiry(data);
}
