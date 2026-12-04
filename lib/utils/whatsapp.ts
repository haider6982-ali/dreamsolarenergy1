import type { Database } from "@/lib/supabase/types";

type OrderRow = Database["public"]["Tables"]["orders"]["Row"];

interface OrderItemLike {
  name?: string;
  price?: string | number;
  quantity?: number;
}

/**
 * Normalizes Pakistani and international phone numbers to digits-only format
 * required by https://wa.me/<phone> links (e.g. 0300-1234567 -> 923001234567).
 */
export function formatWhatsAppPhone(phone: string): string {
  let digits = (phone || "").replace(/[^0-9]/g, "");
  if (!digits) return "";

  if (digits.startsWith("00")) {
    digits = digits.slice(2);
  }
  if (digits.startsWith("0") && digits.length >= 10 && digits.length <= 11) {
    digits = `92${digits.slice(1)}`;
  } else if (digits.startsWith("3") && digits.length === 10) {
    digits = `92${digits}`;
  }

  return digits;
}

const STATUS_INTRO: Record<string, string> = {
  confirmed:
    "Great news! Your order with *Dream Solar Energy* has been *CONFIRMED* and is now being prepared for you.",
  processing:
    "Your order with *Dream Solar Energy* is currently *IN PROCESSING* at our showroom.",
  dispatched:
    "Good news! Your *Dream Solar Energy* order has been *DISPATCHED* and is on its way to you.",
  delivered:
    "Your *Dream Solar Energy* order has been marked as *DELIVERED*. Thank you for choosing us!",
  cancelled:
    "We sincerely apologize for the inconvenience. Unfortunately, the product in your order is currently *out of stock / unavailable* right now, so we have had to cancel this order for the moment. Please rest assured — as soon as this product is back in stock, we will update you right here on WhatsApp.",
  pending:
    "Thank you for your order with *Dream Solar Energy*. Here is your current order summary:",
};

function formatItemPrice(price: string | number | undefined): string {
  if (typeof price === "number") {
    return `Rs. ${price.toLocaleString()}`;
  }
  return price || "Call for Rate";
}

function formatPaymentMethod(method: string): string {
  const normalized = (method || "cod").toLowerCase();
  if (normalized === "cod") return "Cash on Delivery (COD)";
  return method.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

/**
 * Builds a complete, formatted WhatsApp message containing all customer
 * and item details for a given order and status.
 */
export function buildOrderWhatsAppMessage(
  order: OrderRow,
  statusOverride?: string
): string {
  const status = (statusOverride || order.order_status || "pending").toLowerCase();
  const intro = STATUS_INTRO[status] || STATUS_INTRO.pending;

  const rawItems = Array.isArray(order.items) ? (order.items as OrderItemLike[]) : [];
  const itemsText =
    rawItems.length > 0
      ? rawItems
          .map((item, idx) => {
            const qty = item.quantity || 1;
            const name = item.name || "Solar Hardware Item";
            const price = formatItemPrice(item.price);
            return `${idx + 1}. ${name} × ${qty} — ${price}`;
          })
          .join("\n")
      : "• Order items recorded in dashboard";

  const lines: string[] = [
    `Assalam-o-Alaikum *${order.customer_name || "Valued Customer"}*,`,
    "",
    intro,
    "",
    `*Order Reference:* #${order.order_number}`,
    `*Order Status:* ${status.toUpperCase()}`,
    "",
    "*Order Items:*",
    itemsText,
    "",
    `*Total Amount:* ${order.total_amount}`,
    `*Payment Method:* ${formatPaymentMethod(order.payment_method)}`,
    `*Delivery City:* ${order.city}`,
  ];

  if (order.address) {
    lines.push(`*Delivery Address:* ${order.address}`);
  }
  if (order.customer_notes) {
    lines.push(`*Notes:* ${order.customer_notes}`);
  }

  lines.push(
    "",
    "If you have any questions, simply reply to this chat.",
    "— *Dream Solar Energy* (Vehari, South Punjab)",
    "Showroom Helpline: +92 320 2200884"
  );

  return lines.join("\n");
}

/**
 * Builds the full https://wa.me/<phone>?text=... URL for a customer order.
 */
export function buildOrderWhatsAppUrl(
  order: OrderRow,
  statusOverride?: string
): string {
  const phone = formatWhatsAppPhone(order.phone);
  const message = buildOrderWhatsAppMessage(order, statusOverride);
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
