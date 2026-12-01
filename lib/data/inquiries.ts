import {
  getInquiriesCount,
  listInquiries,
} from "@/lib/server/services/inquiries.service";

export type { InquiryRow } from "@/lib/server/repositories/inquiries.repository";

export async function fetchInquiries() {
  return listInquiries();
}

export async function fetchInquiriesCount(): Promise<number> {
  return getInquiriesCount();
}
