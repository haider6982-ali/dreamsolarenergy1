/**
 * Supabase Edge Function: notify-admin-new-order
 *
 * Triggered by a Supabase Database Webhook on INSERT into the `inquiries`
 * table (where source = 'ecommerce_order') OR the `orders` table.
 *
 * Flow:
 *   1. Validate the incoming webhook payload.
 *   2. Guard: skip if the row is NOT an ecommerce order.
 *   3. Build a beautiful HTML email with full order details.
 *   4. Send via Resend API.
 *   5. Log success / failure.
 *
 * Required environment variables (set in Supabase Dashboard > Settings > Edge Functions):
 *   RESEND_API_KEY        – your Resend API key (re_xxxx…)
 *   ADMIN_EMAIL           – email address that receives the notification
 *   SENDER_EMAIL          – verified sender in Resend (e.g. orders@dreamsolarenergy.pk)
 *   SUPABASE_URL          – auto-injected by Supabase runtime
 *   SUPABASE_SERVICE_ROLE_KEY – auto-injected by Supabase runtime
 *   SITE_URL              – your production URL (e.g. https://dreamsolarenergy.pk)
 */

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// ─────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────

interface WebhookPayload {
  type: "INSERT" | "UPDATE" | "DELETE";
  table: string;
  schema: string;
  record: Record<string, unknown>;
  old_record: Record<string, unknown> | null;
}

interface OrderItem {
  productId?: string;
  name: string;
  price: string | number;
  quantity: number;
  image?: string;
}

interface ParsedOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  email: string | null;
  city: string;
  address: string;
  items: OrderItem[];
  subtotal: string;
  totalAmount: string;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  customerNotes: string | null;
  createdAt: string;
  source: "orders_table" | "inquiries_fallback";
}

// ─────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────

function safeString(v: unknown, fallback = ""): string {
  return typeof v === "string" && v.trim() ? v.trim() : fallback;
}

/**
 * Parse a raw row from either the `orders` table or the `inquiries`
 * fallback (source = 'ecommerce_order') into a unified ParsedOrder.
 */
function parseOrderRow(
  row: Record<string, unknown>,
  source: "orders_table" | "inquiries_fallback"
): ParsedOrder {
  if (source === "orders_table") {
    return {
      id: safeString(row.id, "unknown"),
      orderNumber: safeString(row.order_number, `DSE-${String(row.id).slice(0, 6).toUpperCase()}`),
      customerName: safeString(row.customer_name, "Customer"),
      phone: safeString(row.phone, "N/A"),
      email: typeof row.email === "string" ? row.email : null,
      city: safeString(row.city, "Vehari"),
      address: safeString(row.address, ""),
      items: Array.isArray(row.items) ? (row.items as OrderItem[]) : [],
      subtotal: safeString(row.subtotal, "Rs. 0"),
      totalAmount: safeString(row.total_amount, "Rs. 0"),
      paymentMethod: safeString(row.payment_method, "COD"),
      paymentStatus: safeString(row.payment_status, "unpaid"),
      orderStatus: safeString(row.order_status, "pending"),
      customerNotes: typeof row.customer_notes === "string" ? row.customer_notes : null,
      createdAt: safeString(row.created_at, new Date().toISOString()),
      source,
    };
  }

  // Inquiries fallback: metadata is JSON-encoded inside the `message` column
  let meta: Record<string, unknown> = {};
  const rawMessage = row.message;
  if (typeof rawMessage === "string" && rawMessage.trim().startsWith("{")) {
    try {
      meta = JSON.parse(rawMessage);
    } catch {
      meta = { customerNotes: rawMessage };
    }
  } else if (rawMessage) {
    meta = { customerNotes: rawMessage };
  }

  // City / address packed into `area` as "City|Full Address"
  let city = safeString(meta.city as string, "Vehari");
  let address = safeString(meta.address as string, "");
  if (!meta.city && typeof row.area === "string" && row.area.includes("|")) {
    const [c, ...rest] = row.area.split("|");
    city = c.trim();
    address = rest.join("|").trim();
  } else if (!address && typeof row.area === "string") {
    address = row.area;
  }

  const items: OrderItem[] = Array.isArray(row.cart_items)
    ? (row.cart_items as OrderItem[])
    : [];

  const rowId = safeString(row.id as string, "unknown");

  return {
    id: rowId,
    orderNumber: safeString(row.system_size as string, `DSE-${rowId.slice(0, 6).toUpperCase()}`),
    customerName: safeString(row.customer_name as string, "Customer"),
    phone: safeString(row.phone as string, "N/A"),
    email: typeof meta.email === "string" ? meta.email : null,
    city,
    address,
    items,
    subtotal: safeString(meta.subtotal as string, "Rs. 0"),
    totalAmount: safeString(row.monthly_bill as string, safeString(meta.subtotal as string, "Rs. 0")),
    paymentMethod: safeString(row.property_type as string, "COD"),
    paymentStatus: safeString(meta.paymentStatus as string, "unpaid"),
    orderStatus: safeString(row.status as string, "pending"),
    customerNotes: typeof meta.customerNotes === "string" ? meta.customerNotes : null,
    createdAt: safeString(row.created_at as string, new Date().toISOString()),
    source,
  };
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString("en-PK", {
      timeZone: "Asia/Karachi",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

// ─────────────────────────────────────────────
// Email HTML Builder
// ─────────────────────────────────────────────

function buildEmailHtml(order: ParsedOrder, adminDashboardUrl: string): string {
  const itemRows = order.items.length
    ? order.items
        .map(
          (item) => `
        <tr>
          <td style="padding: 10px 12px; border-bottom: 1px solid #e5e7eb; font-size: 13px; color: #1e3a5f;">
            ${item.name || "Product"}
          </td>
          <td style="padding: 10px 12px; border-bottom: 1px solid #e5e7eb; font-size: 13px; color: #6b7280; text-align: center;">
            × ${item.quantity ?? 1}
          </td>
          <td style="padding: 10px 12px; border-bottom: 1px solid #e5e7eb; font-size: 13px; color: #1e3a5f; text-align: right; font-weight: 600;">
            ${typeof item.price === "number" ? `Rs. ${item.price.toLocaleString()}` : item.price}
          </td>
        </tr>`
        )
        .join("")
    : `<tr><td colspan="3" style="padding: 12px; color: #9ca3af; font-size: 13px; text-align: center;">
         No item details available
       </td></tr>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>New Order — Dream Solar Energy</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f3f4f6; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">

  <table width="100%" cellpadding="0" cellspacing="0" style="background: #f3f4f6; padding: 32px 16px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width: 600px; width: 100%;">

          <!-- ── Header ── -->
          <tr>
            <td style="background: linear-gradient(135deg, #0a1628 0%, #1a3a6b 100%); border-radius: 16px 16px 0 0; padding: 32px 36px; text-align: center;">
              <div style="display: inline-block; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.15); border-radius: 10px; padding: 8px 20px; margin-bottom: 16px;">
                <span style="color: #f59e0b; font-size: 11px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase;">
                  ☀ Dream Solar Energy
                </span>
              </div>
              <h1 style="margin: 0; color: #ffffff; font-size: 22px; font-weight: 800; letter-spacing: -0.5px;">
                🛒 New Order Received
              </h1>
              <p style="margin: 8px 0 0; color: rgba(255,255,255,0.65); font-size: 13px;">
                ${formatDate(order.createdAt)} · PKT
              </p>
            </td>
          </tr>

          <!-- ── Order Badge ── -->
          <tr>
            <td style="background: #f59e0b; padding: 10px 36px;">
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="font-size: 12px; font-weight: 700; color: #1e3a5f; letter-spacing: 1px; text-transform: uppercase;">
                    Order Reference
                  </td>
                  <td align="right" style="font-size: 14px; font-weight: 800; color: #0a1628; font-family: monospace; letter-spacing: 1px;">
                    ${order.orderNumber}
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- ── Body ── -->
          <tr>
            <td style="background: #ffffff; padding: 36px;">

              <!-- Status Pills -->
              <div style="margin-bottom: 28px;">
                <span style="display: inline-block; background: #fef3c7; color: #d97706; font-size: 11px; font-weight: 700; padding: 4px 10px; border-radius: 999px; margin-right: 8px; text-transform: uppercase; letter-spacing: 0.5px;">
                  ${order.orderStatus}
                </span>
                <span style="display: inline-block; background: #fef3c7; color: #d97706; font-size: 11px; font-weight: 700; padding: 4px 10px; border-radius: 999px; text-transform: uppercase; letter-spacing: 0.5px;">
                  ${order.paymentStatus} · ${order.paymentMethod}
                </span>
              </div>

              <!-- Section: Customer Information -->
              <h2 style="margin: 0 0 14px; font-size: 13px; font-weight: 700; color: #9ca3af; letter-spacing: 1.5px; text-transform: uppercase; border-bottom: 1px solid #e5e7eb; padding-bottom: 8px;">
                Customer Information
              </h2>

              <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 28px;">
                <tr>
                  <td style="padding: 6px 0; font-size: 13px; color: #6b7280; width: 130px;">Name</td>
                  <td style="padding: 6px 0; font-size: 13px; color: #0a1628; font-weight: 600;">${order.customerName}</td>
                </tr>
                <tr>
                  <td style="padding: 6px 0; font-size: 13px; color: #6b7280;">Phone</td>
                  <td style="padding: 6px 0; font-size: 13px; color: #0a1628; font-weight: 600;">
                    <a href="tel:${order.phone}" style="color: #1a3a6b; text-decoration: none;">${order.phone}</a>
                    &nbsp;·&nbsp;
                    <a href="https://wa.me/${order.phone.replace(/[^0-9]/g, "")}" style="color: #16a34a; text-decoration: none; font-size: 12px;">
                      📲 WhatsApp
                    </a>
                  </td>
                </tr>
                ${order.email ? `
                <tr>
                  <td style="padding: 6px 0; font-size: 13px; color: #6b7280;">Email</td>
                  <td style="padding: 6px 0; font-size: 13px; color: #0a1628; font-weight: 600;">
                    <a href="mailto:${order.email}" style="color: #1a3a6b; text-decoration: none;">${order.email}</a>
                  </td>
                </tr>` : ""}
                <tr>
                  <td style="padding: 6px 0; font-size: 13px; color: #6b7280;">City</td>
                  <td style="padding: 6px 0; font-size: 13px; color: #0a1628; font-weight: 600;">${order.city}</td>
                </tr>
                ${order.address ? `
                <tr>
                  <td style="padding: 6px 0; font-size: 13px; color: #6b7280; vertical-align: top;">Address</td>
                  <td style="padding: 6px 0; font-size: 13px; color: #0a1628; font-weight: 600;">${order.address}</td>
                </tr>` : ""}
              </table>

              <!-- Section: Order Items -->
              <h2 style="margin: 0 0 14px; font-size: 13px; font-weight: 700; color: #9ca3af; letter-spacing: 1.5px; text-transform: uppercase; border-bottom: 1px solid #e5e7eb; padding-bottom: 8px;">
                Order Items
              </h2>

              <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 20px; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden;">
                <thead>
                  <tr style="background: #f9fafb;">
                    <th style="padding: 10px 12px; text-align: left; font-size: 11px; font-weight: 700; color: #9ca3af; text-transform: uppercase; letter-spacing: 1px;">Product</th>
                    <th style="padding: 10px 12px; text-align: center; font-size: 11px; font-weight: 700; color: #9ca3af; text-transform: uppercase; letter-spacing: 1px;">Qty</th>
                    <th style="padding: 10px 12px; text-align: right; font-size: 11px; font-weight: 700; color: #9ca3af; text-transform: uppercase; letter-spacing: 1px;">Price</th>
                  </tr>
                </thead>
                <tbody>
                  ${itemRows}
                </tbody>
              </table>

              <!-- Total -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 32px;">
                <tr>
                  <td style="padding: 4px 0; font-size: 13px; color: #6b7280;">Subtotal</td>
                  <td align="right" style="padding: 4px 0; font-size: 13px; color: #0a1628; font-weight: 600;">${order.subtotal}</td>
                </tr>
                <tr>
                  <td style="padding: 4px 0; font-size: 13px; color: #6b7280;">Shipping</td>
                  <td align="right" style="padding: 4px 0; font-size: 13px; color: #16a34a; font-weight: 600;">Free</td>
                </tr>
                <tr>
                  <td style="padding: 10px 0 4px; font-size: 15px; font-weight: 800; color: #0a1628; border-top: 2px solid #0a1628;">
                    Total
                  </td>
                  <td align="right" style="padding: 10px 0 4px; font-size: 15px; font-weight: 800; color: #0a1628; border-top: 2px solid #0a1628;">
                    ${order.totalAmount}
                  </td>
                </tr>
              </table>

              ${order.customerNotes ? `
              <!-- Customer Notes -->
              <div style="background: #fef9ec; border: 1px solid #fde68a; border-radius: 8px; padding: 14px 16px; margin-bottom: 28px;">
                <p style="margin: 0 0 4px; font-size: 11px; font-weight: 700; color: #d97706; text-transform: uppercase; letter-spacing: 1px;">
                  Customer Note
                </p>
                <p style="margin: 0; font-size: 13px; color: #0a1628;">${order.customerNotes}</p>
              </div>` : ""}

              <!-- CTA Button -->
              <div style="text-align: center; margin-bottom: 8px;">
                <a href="${adminDashboardUrl}"
                   style="display: inline-block; background: linear-gradient(135deg, #1a3a6b 0%, #0a1628 100%); color: #ffffff; font-size: 14px; font-weight: 700; padding: 14px 36px; border-radius: 10px; text-decoration: none; letter-spacing: 0.5px; box-shadow: 0 4px 14px rgba(10,22,40,0.3);">
                  View Order in Admin Dashboard →
                </a>
              </div>
              <p style="text-align: center; margin: 10px 0 0; font-size: 11px; color: #9ca3af;">
                <a href="${adminDashboardUrl}" style="color: #6b7280; word-break: break-all;">${adminDashboardUrl}</a>
              </p>

            </td>
          </tr>

          <!-- ── Footer ── -->
          <tr>
            <td style="background: #0a1628; border-radius: 0 0 16px 16px; padding: 20px 36px; text-align: center;">
              <p style="margin: 0 0 4px; color: rgba(255,255,255,0.5); font-size: 11px; letter-spacing: 1px; text-transform: uppercase;">
                Dream Solar Energy · Vehari, South Punjab
              </p>
              <p style="margin: 0; color: rgba(255,255,255,0.3); font-size: 11px;">
                This is an automated admin notification. Do not reply to this email.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>

</body>
</html>`;
}

// ─────────────────────────────────────────────
// Plain-text fallback
// ─────────────────────────────────────────────

function buildEmailText(order: ParsedOrder, adminDashboardUrl: string): string {
  const itemList = order.items.length
    ? order.items
        .map((i) => `  - ${i.name} × ${i.quantity ?? 1}  ${i.price}`)
        .join("\n")
    : "  (no item details)";

  return `
NEW ORDER — Dream Solar Energy
===============================
Order Ref  : ${order.orderNumber}
Date       : ${formatDate(order.createdAt)}
Status     : ${order.orderStatus} | ${order.paymentStatus} | ${order.paymentMethod}

CUSTOMER
--------
Name    : ${order.customerName}
Phone   : ${order.phone}
Email   : ${order.email ?? "—"}
City    : ${order.city}
Address : ${order.address || "—"}

ORDER ITEMS
-----------
${itemList}

Subtotal : ${order.subtotal}
TOTAL    : ${order.totalAmount}

${order.customerNotes ? `Customer Note:\n${order.customerNotes}\n` : ""}
VIEW IN DASHBOARD: ${adminDashboardUrl}

---
Dream Solar Energy · Vehari, Punjab
Automated notification — do not reply.
`.trim();
}

// ─────────────────────────────────────────────
// Main Handler
// ─────────────────────────────────────────────

Deno.serve(async (req: Request): Promise<Response> => {
  // ── 0. Only accept POST ──
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }

  // ── 1. Environment variables ──
  const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
  const ADMIN_EMAIL = Deno.env.get("ADMIN_EMAIL") ?? "tariqdp36@gmail.com";
  const SENDER_EMAIL = Deno.env.get("SENDER_EMAIL") ?? "orders@dreamsolarenergy.pk";
  const SITE_URL = Deno.env.get("SITE_URL") ?? "https://dreamsolarenergy.pk";
  const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
  const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

  if (!RESEND_API_KEY) {
    console.error("[notify-admin-new-order] RESEND_API_KEY is not set");
    return new Response(
      JSON.stringify({ error: "RESEND_API_KEY environment variable is missing" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }

  // ── 2. Parse webhook payload ──
  let payload: WebhookPayload;
  try {
    payload = await req.json();
  } catch {
    console.error("[notify-admin-new-order] Invalid JSON payload");
    return new Response(JSON.stringify({ error: "Invalid JSON" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  console.log("[notify-admin-new-order] Received webhook:", payload.type, payload.table);

  // ── 3. Only process INSERT events ──
  if (payload.type !== "INSERT") {
    console.log("[notify-admin-new-order] Skipping non-INSERT event:", payload.type);
    return new Response(JSON.stringify({ skipped: true, reason: "not an INSERT" }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }

  const record = payload.record;

  // ── 4. Determine source & validate it's an order ──
  let order: ParsedOrder;

  if (payload.table === "orders") {
    // Direct orders table row
    order = parseOrderRow(record, "orders_table");
    console.log("[notify-admin-new-order] New row in orders table:", order.orderNumber);
  } else if (payload.table === "inquiries") {
    // Must be tagged as ecommerce_order
    if (record.source !== "ecommerce_order") {
      console.log("[notify-admin-new-order] Skipping non-order inquiry. source:", record.source);
      return new Response(JSON.stringify({ skipped: true, reason: "not an ecommerce_order" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }
    order = parseOrderRow(record, "inquiries_fallback");
    console.log("[notify-admin-new-order] New order via inquiries fallback:", order.orderNumber);
  } else {
    console.log("[notify-admin-new-order] Skipping unknown table:", payload.table);
    return new Response(JSON.stringify({ skipped: true, reason: "unknown table" }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }

  // ── 5. (Optional) Re-fetch full record from Supabase for freshest data ──
  //    Useful if the webhook payload omits joined / computed fields.
  try {
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    const tableName = payload.table as "orders" | "inquiries";

    const { data: freshRow, error: fetchError } = await (
      supabase.from(tableName) as ReturnType<typeof supabase.from>
    )
      .select("*")
      .eq("id", order.id)
      .single();

    if (!fetchError && freshRow) {
      const source = tableName === "orders" ? "orders_table" : "inquiries_fallback";
      order = parseOrderRow(freshRow as Record<string, unknown>, source);
      console.log("[notify-admin-new-order] Re-fetched fresh order data for:", order.id);
    } else if (fetchError) {
      console.warn("[notify-admin-new-order] Could not re-fetch order:", fetchError.message);
    }
  } catch (refetchErr) {
    console.warn("[notify-admin-new-order] Re-fetch failed (using webhook payload):", refetchErr);
  }

  // ── 6. Build email ──
  const adminDashboardUrl = `${SITE_URL}/admin/orders`;
  const htmlBody = buildEmailHtml(order, adminDashboardUrl);
  const textBody = buildEmailText(order, adminDashboardUrl);

  const emailSubject = `🛒 New Order ${order.orderNumber} — ${order.customerName} (${order.city})`;

  // ── 7. Send via Resend ──
  console.log("[notify-admin-new-order] Sending email to:", ADMIN_EMAIL);

  let emailSent = false;
  let emailError: string | null = null;

  try {
    const resendResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: `Dream Solar Orders <${SENDER_EMAIL}>`,
        to: [ADMIN_EMAIL],
        subject: emailSubject,
        html: htmlBody,
        text: textBody,
        // Reply-To customer's email if available
        ...(order.email ? { reply_to: order.email } : {}),
        tags: [
          { name: "category", value: "order-notification" },
          { name: "order_number", value: order.orderNumber },
        ],
      }),
    });

    const resendData = await resendResponse.json();

    if (resendResponse.ok) {
      emailSent = true;
      console.log(
        `[notify-admin-new-order] ✅ Email sent successfully. Resend ID: ${resendData.id}`
      );
    } else {
      emailError = resendData.message ?? resendResponse.statusText;
      console.error(
        `[notify-admin-new-order] ❌ Resend API error (${resendResponse.status}):`,
        emailError
      );
    }
  } catch (sendErr) {
    emailError = String(sendErr);
    console.error("[notify-admin-new-order] ❌ Failed to reach Resend API:", sendErr);
  }

  // ── 8. Return result ──
  const result = {
    success: emailSent,
    orderNumber: order.orderNumber,
    customerName: order.customerName,
    emailSentTo: ADMIN_EMAIL,
    ...(emailError ? { error: emailError } : {}),
  };

  return new Response(JSON.stringify(result), {
    status: emailSent ? 200 : 500,
    headers: { "Content-Type": "application/json" },
  });
});
