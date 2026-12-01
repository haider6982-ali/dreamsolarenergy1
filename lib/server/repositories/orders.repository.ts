import { createAdminClient } from "@/lib/supabase/admin";
import type { Database } from "@/lib/supabase/types";
import { safeJsonParse } from "@/lib/server/utils/parsers";
import { CMS_FALLBACK_SOURCES } from "./constants";

export type OrderRow = Database["public"]["Tables"]["orders"]["Row"];
type InquiryRow = Database["public"]["Tables"]["inquiries"]["Row"];

interface OrderFallbackMetadata {
  city?: string;
  address?: string;
  email?: string | null;
  subtotal?: string;
  paymentStatus?: string;
  customerNotes?: string | null;
}

export interface CreateOrderInput {
  orderNumber: string;
  customerName: string;
  phone: string;
  email?: string;
  city: string;
  address: string;
  items: Array<{
    id: string;
    name: string;
    price: string;
    quantity: number;
    image: string;
    category?: string;
  }>;
  subtotal: string;
  totalAmount: string;
  paymentMethod: string;
  customerNotes?: string;
}

function mapInquiryToOrder(row: InquiryRow): OrderRow {
  const parsed = safeJsonParse<OrderFallbackMetadata>(row.message);
  const meta: OrderFallbackMetadata =
    parsed || (row.message ? { customerNotes: row.message } : {});

  let city = meta.city || "Vehari";
  let address = meta.address || row.area || "";
  if (!meta.city && typeof row.area === "string" && row.area.includes("|")) {
    const [c, ...rest] = row.area.split("|");
    city = c.trim();
    address = rest.join("|").trim();
  }

  return {
    id: row.id,
    order_number: row.system_size || `DSE-${row.id.slice(0, 4).toUpperCase()}`,
    customer_name: row.customer_name || "Customer",
    phone: row.phone,
    email: meta.email || null,
    city,
    address,
    items: Array.isArray(row.cart_items) ? row.cart_items : [],
    subtotal: meta.subtotal || row.monthly_bill || "Rs. 0",
    total_amount: row.monthly_bill || "Rs. 0",
    payment_method: row.property_type || "cod",
    payment_status: meta.paymentStatus || "unpaid",
    order_status: row.status || "pending",
    customer_notes: meta.customerNotes || null,
    created_at: row.created_at,
    updated_at: row.created_at,
  };
}

/**
 * Fetches all customer orders from `orders` table (when migrated) merged
 * with `ecommerce_order` fallback records stored in `inquiries`.
 */
export async function findAllOrders(): Promise<OrderRow[]> {
  try {
    const supabase = createAdminClient();
    const collected: OrderRow[] = [];
    const seenOrderNumbers = new Set<string>();

    const { data: ordersData, error: ordersError } = await (
      supabase.from("orders") as any
    )
      .select("*")
      .order("created_at", { ascending: false });

    if (!ordersError && Array.isArray(ordersData)) {
      for (const ord of ordersData as OrderRow[]) {
        seenOrderNumbers.add(ord.order_number);
        collected.push(ord);
      }
    }

    const { data: inqData, error: inqError } = await (
      supabase.from("inquiries") as any
    )
      .select("*")
      .eq("source", CMS_FALLBACK_SOURCES.ORDER)
      .order("created_at", { ascending: false });

    if (!inqError && Array.isArray(inqData)) {
      for (const row of inqData as InquiryRow[]) {
        const mapped = mapInquiryToOrder(row);
        if (!seenOrderNumbers.has(mapped.order_number)) {
          seenOrderNumbers.add(mapped.order_number);
          collected.push(mapped);
        }
      }
    }

    collected.sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );

    return collected;
  } catch (err) {
    console.error("Failed to fetch orders:", err);
    return [];
  }
}

export async function insertOrder(
  input: CreateOrderInput
): Promise<{ id?: string; orderNumber: string; error?: string }> {
  const supabase = createAdminClient();

  // 1. Primary `orders` table
  const { data, error } = await (supabase.from("orders") as any)
    .insert({
      order_number: input.orderNumber,
      customer_name: input.customerName,
      phone: input.phone,
      email: input.email || null,
      city: input.city || "Vehari",
      address: input.address,
      items: input.items,
      subtotal: input.subtotal,
      total_amount: input.totalAmount,
      payment_method: input.paymentMethod || "cod",
      payment_status: "unpaid",
      order_status: "pending",
      customer_notes: input.customerNotes || null,
    })
    .select("id, order_number")
    .single();

  if (!error && data) {
    return {
      id: data.id,
      orderNumber: data.order_number || input.orderNumber,
    };
  }

  // 2. Fallback to `inquiries` table (`source = 'ecommerce_order'`)
  const metadataPayload = JSON.stringify({
    city: input.city || "Vehari",
    address: input.address,
    email: input.email || null,
    subtotal: input.subtotal,
    paymentStatus: "unpaid",
    customerNotes: input.customerNotes || null,
  });

  const { data: inqData, error: inqError } = await (
    supabase.from("inquiries") as any
  )
    .insert({
      source: CMS_FALLBACK_SOURCES.ORDER,
      customer_name: input.customerName,
      phone: input.phone,
      area: `${input.city || "Vehari"} | ${input.address}`,
      property_type: input.paymentMethod || "cod",
      system_size: input.orderNumber,
      monthly_bill: input.totalAmount,
      cart_items: input.items,
      message: metadataPayload,
      status: "pending",
    })
    .select("id")
    .single();

  if (inqError) {
    return {
      orderNumber: input.orderNumber,
      error: inqError.message || "Could not save order to database.",
    };
  }

  return {
    id: inqData?.id,
    orderNumber: input.orderNumber,
  };
}

export async function updateOrderStatusById(
  id: string,
  orderStatus: string,
  paymentStatus?: string
): Promise<{ error?: string }> {
  const supabase = createAdminClient();
  const updatePayload: Record<string, string> = { order_status: orderStatus };
  if (paymentStatus) {
    updatePayload.payment_status = paymentStatus;
  }

  const { data: updatedOrder, error } = await (supabase.from("orders") as any)
    .update(updatePayload)
    .eq("id", id)
    .select("id");

  if (!error && Array.isArray(updatedOrder) && updatedOrder.length > 0) {
    return {};
  }

  // Fallback: update in `inquiries`
  const { data: existingInq } = await (supabase.from("inquiries") as any)
    .select("message")
    .eq("id", id)
    .single();

  let nextMessage: string | null = existingInq?.message || null;
  if (paymentStatus && nextMessage) {
    const parsed = safeJsonParse<OrderFallbackMetadata>(nextMessage);
    if (parsed) {
      parsed.paymentStatus = paymentStatus;
      nextMessage = JSON.stringify(parsed);
    }
  }

  const { error: inqError } = await (supabase.from("inquiries") as any)
    .update({
      status: orderStatus,
      ...(nextMessage ? { message: nextMessage } : {}),
    })
    .eq("id", id);

  return inqError ? { error: inqError.message } : {};
}

export async function deleteOrderById(id: string): Promise<{ error?: string }> {
  const supabase = createAdminClient();

  const { data: deletedOrder, error } = await (supabase.from("orders") as any)
    .delete()
    .eq("id", id)
    .select("id");

  if (!error && Array.isArray(deletedOrder) && deletedOrder.length > 0) {
    return {};
  }

  const { error: inqError } = await (supabase.from("inquiries") as any)
    .delete()
    .eq("id", id);

  return inqError ? { error: inqError.message } : {};
}
