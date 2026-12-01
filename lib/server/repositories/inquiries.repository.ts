import { createAdminClient, isSupabaseConfigured } from "@/lib/supabase/admin";
import type { Database } from "@/lib/supabase/types";
import { INTERNAL_SOURCES_POSTGREST_LIST } from "./constants";

export type InquiryRow = Database["public"]["Tables"]["inquiries"]["Row"];

export interface CreateInquiryInput {
  source: string;
  customerName?: string;
  phone: string;
  area?: string;
  propertyType?: string;
  systemSize?: string;
  monthlyBill?: string;
  cartItems?: unknown;
  message?: string;
}

export async function findAllInquiries(): Promise<InquiryRow[]> {
  try {
    if (!isSupabaseConfigured()) return [];

    const supabase = createAdminClient();
    const { data, error } = await (supabase.from("inquiries") as any)
      .select("*")
      .not("source", "in", INTERNAL_SOURCES_POSTGREST_LIST)
      .order("created_at", { ascending: false });

    if (error || !Array.isArray(data)) return [];
    return data as InquiryRow[];
  } catch (err) {
    console.warn("Could not fetch inquiries from Supabase:", err);
    return [];
  }
}

export async function countInquiries(): Promise<number> {
  try {
    if (!isSupabaseConfigured()) return 0;

    const supabase = createAdminClient();
    const { count, error } = await (supabase.from("inquiries") as any)
      .select("id", { count: "exact", head: true })
      .not("source", "in", INTERNAL_SOURCES_POSTGREST_LIST);

    if (error) return 0;
    return count || 0;
  } catch {
    return 0;
  }
}

export async function insertInquiry(
  input: CreateInquiryInput
): Promise<{ error?: string }> {
  if (!isSupabaseConfigured()) return {};

  const supabase = createAdminClient();
  const { error } = await (supabase.from("inquiries") as any).insert({
    source: input.source || "website",
    customer_name: input.customerName || null,
    phone: input.phone,
    area: input.area || null,
    property_type: input.propertyType || null,
    system_size: input.systemSize || null,
    monthly_bill: input.monthlyBill || null,
    cart_items: input.cartItems ?? null,
    message: input.message || null,
    status: "new",
  });

  return error ? { error: error.message } : {};
}

export async function updateInquiryStatusById(
  id: string,
  status: string
): Promise<{ error?: string }> {
  const supabase = createAdminClient();
  const { error } = await (supabase.from("inquiries") as any)
    .update({ status })
    .eq("id", id);

  return error ? { error: error.message } : {};
}

export async function deleteInquiryById(id: string): Promise<{ error?: string }> {
  const supabase = createAdminClient();
  const { error } = await (supabase.from("inquiries") as any)
    .delete()
    .eq("id", id);

  return error ? { error: error.message } : {};
}
