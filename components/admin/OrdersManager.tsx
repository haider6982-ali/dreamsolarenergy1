"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  ShoppingBag,
  Phone,
  MessageSquare,
  Trash2,
  Calendar,
  MapPin,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Truck,
  PackageCheck,
  AlertCircle,
  Eye,
  X,
  ExternalLink,
  Copy,
  Check,
} from "lucide-react";
import {
  updateOrderStatusAction,
  deleteOrderAction,
} from "@/app/admin/orders/actions";
import type { Database } from "@/lib/supabase/types";
import {
  buildOrderWhatsAppMessage,
  buildOrderWhatsAppUrl,
  formatWhatsAppPhone,
} from "@/lib/utils/whatsapp";

type Order = Database["public"]["Tables"]["orders"]["Row"];

interface OrdersManagerProps {
  initialOrders: Order[];
}

interface WhatsAppReadyState {
  orderNumber: string;
  customerName: string;
  phone: string;
  status: string;
  waUrl: string;
  message: string;
  popupBlocked: boolean;
}

const AUTO_NOTIFY_STATUSES = new Set([
  "confirmed",
  "dispatched",
  "delivered",
  "cancelled",
]);

const STATUS_CONFIG: Record<
  string,
  { label: string; bg: string; text: string; icon: React.ElementType }
> = {
  pending: {
    label: "Pending",
    bg: "bg-amber-50 border-amber-200",
    text: "text-amber-700",
    icon: Clock,
  },
  confirmed: {
    label: "Confirmed",
    bg: "bg-blue-50 border-blue-200",
    text: "text-blue-700",
    icon: CheckCircle2,
  },
  processing: {
    label: "Processing",
    bg: "bg-indigo-50 border-indigo-200",
    text: "text-indigo-700",
    icon: PackageCheck,
  },
  dispatched: {
    label: "Dispatched",
    bg: "bg-purple-50 border-purple-200",
    text: "text-purple-700",
    icon: Truck,
  },
  delivered: {
    label: "Delivered",
    bg: "bg-emerald-50 border-emerald-200",
    text: "text-emerald-700",
    icon: CheckCircle2,
  },
  cancelled: {
    label: "Cancelled",
    bg: "bg-red-50 border-red-200",
    text: "text-red-700",
    icon: AlertCircle,
  },
};

export default function OrdersManager({ initialOrders }: OrdersManagerProps) {
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [viewingOrder, setViewingOrder] = useState<Order | null>(null);
  const [autoOpenWhatsApp, setAutoOpenWhatsApp] = useState(true);
  const [whatsappBanner, setWhatsappBanner] =
    useState<WhatsAppReadyState | null>(null);
  const [copiedMsg, setCopiedMsg] = useState(false);

  const filteredOrders = orders.filter((ord) => {
    const matchesStatus =
      statusFilter === "all" || ord.order_status === statusFilter;
    const term = search.toLowerCase();
    const matchesSearch =
      !term ||
      ord.order_number.toLowerCase().includes(term) ||
      ord.customer_name.toLowerCase().includes(term) ||
      ord.phone.toLowerCase().includes(term) ||
      ord.city.toLowerCase().includes(term);
    return matchesStatus && matchesSearch;
  });

  const handleStatusChange = async (id: string, newStatus: string) => {
    const targetOrder = orders.find((o) => o.id === id);
    if (!targetOrder) return;

    const shouldNotify =
      autoOpenWhatsApp &&
      AUTO_NOTIFY_STATUSES.has(newStatus) &&
      Boolean(formatWhatsAppPhone(targetOrder.phone));

    // Open blank tab synchronously inside user gesture so browser does not block popup
    const popupWindow = shouldNotify
      ? window.open("about:blank", "_blank")
      : null;

    setUpdatingId(id);
    const res = await updateOrderStatusAction(id, newStatus);
    setUpdatingId(null);

    if (res.success) {
      const updatedOrder: Order = { ...targetOrder, order_status: newStatus };
      setOrders((prev) => prev.map((o) => (o.id === id ? updatedOrder : o)));

      if (viewingOrder?.id === id) {
        setViewingOrder(updatedOrder);
      }

      if (shouldNotify) {
        const waUrl = buildOrderWhatsAppUrl(updatedOrder, newStatus);
        const message = buildOrderWhatsAppMessage(updatedOrder, newStatus);
        let popupBlocked = false;

        if (popupWindow && !popupWindow.closed) {
          popupWindow.location.href = waUrl;
        } else {
          popupBlocked = true;
        }

        setCopiedMsg(false);
        setWhatsappBanner({
          orderNumber: updatedOrder.order_number,
          customerName: updatedOrder.customer_name,
          phone: updatedOrder.phone,
          status: newStatus,
          waUrl,
          message,
          popupBlocked,
        });
      }
    } else {
      if (popupWindow && !popupWindow.closed) {
        popupWindow.close();
      }
      alert("Failed to update status: " + res.error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this customer order?")) return;
    setUpdatingId(id);
    const res = await deleteOrderAction(id);
    setUpdatingId(null);
    if (res.success) {
      setOrders((prev) => prev.filter((o) => o.id !== id));
      if (viewingOrder?.id === id) {
        setViewingOrder(null);
      }
    } else {
      alert("Failed to delete order: " + res.error);
    }
  };

  const handleCopyMessage = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedMsg(true);
      setTimeout(() => setCopiedMsg(false), 2000);
    } catch {
      // ignore clipboard failures
    }
  };

  return (
    <div className="space-y-6">
      {/* Search, Filter & Auto-WhatsApp Toggle Bar */}
      <div className="bg-white p-4 rounded-2xl border border-solar-navy/10 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-solar-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by Order #, Customer Name, Phone, or City..."
              className="w-full pl-9 pr-3.5 py-2 text-xs rounded-xl border border-solar-navy/15 focus:outline-hidden focus:border-solar-navy text-solar-navy"
            />
          </div>

          <label className="inline-flex items-center gap-2.5 bg-emerald-50 border border-emerald-200 px-3.5 py-2 rounded-xl cursor-pointer select-none shrink-0">
            <input
              type="checkbox"
              checked={autoOpenWhatsApp}
              onChange={(e) => setAutoOpenWhatsApp(e.target.checked)}
              className="accent-emerald-600 w-3.5 h-3.5 cursor-pointer"
            />
            <MessageSquare className="w-3.5 h-3.5 text-emerald-700" />
            <span className="text-xs font-semibold text-emerald-900">
              Auto-open customer WhatsApp on confirm / status update
            </span>
          </label>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
          <Filter className="w-3.5 h-3.5 text-solar-muted shrink-0 ml-1" />
          {[
            "all",
            "pending",
            "confirmed",
            "processing",
            "dispatched",
            "delivered",
          ].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                statusFilter === st
                  ? "bg-solar-navy text-white shadow-xs"
                  : "bg-solar-navy/5 text-solar-navy hover:bg-solar-navy/10"
              }`}
            >
              {st === "all"
                ? `All Orders (${orders.length})`
                : `${STATUS_CONFIG[st]?.label || st} (${
                    orders.filter((o) => o.order_status === st).length
                  })`}
            </button>
          ))}
        </div>
      </div>

      {/* WhatsApp Dispatch / Confirmation Ready Banner */}
      {whatsappBanner && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 bg-emerald-600 text-white text-[10px] font-bold uppercase px-2 py-0.5 rounded-full">
                <MessageSquare className="w-3 h-3" />
                WhatsApp Ready
              </span>
              <span className="text-xs font-bold text-solar-navy">
                Order #{whatsappBanner.orderNumber} marked as{" "}
                {whatsappBanner.status.toUpperCase()} for{" "}
                {whatsappBanner.customerName}
              </span>
            </div>
            <p className="text-[11px] text-emerald-900/80">
              {whatsappBanner.popupBlocked
                ? "Your browser blocked the automatic WhatsApp tab. Click below to open the pre-filled chat:"
                : "Customer WhatsApp chat opened with full order details. You can also reopen or copy the message below:"}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            <a
              href={whatsappBanner.waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl shadow-xs transition-colors"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Open WhatsApp Chat</span>
              <ExternalLink className="w-3 h-3" />
            </a>

            <button
              type="button"
              onClick={() => handleCopyMessage(whatsappBanner.message)}
              className="inline-flex items-center gap-1.5 bg-white hover:bg-emerald-100 text-emerald-800 border border-emerald-300 text-xs font-semibold px-3 py-2 rounded-xl transition-colors cursor-pointer"
            >
              {copiedMsg ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Message</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setWhatsappBanner(null)}
              title="Dismiss"
              className="p-2 text-emerald-800/70 hover:text-emerald-950 hover:bg-emerald-100 rounded-lg cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Orders Table */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-solar-navy/20 p-12 text-center space-y-3">
          <ShoppingBag className="w-10 h-10 text-solar-muted mx-auto stroke-1" />
          <h3 className="font-display font-bold text-base text-solar-navy">
            No customer orders found
          </h3>
          <p className="text-xs text-solar-muted max-w-sm mx-auto">
            {search || statusFilter !== "all"
              ? "No orders match your filter criteria."
              : "When customers check out through the shopping cart, their orders will appear here in real-time."}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-solar-navy/10 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-solar-navy/5 border-b border-solar-navy/10 text-solar-muted uppercase font-bold text-[10px] tracking-wider">
                <tr>
                  <th className="py-3 px-4">Order #</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Destination</th>
                  <th className="py-3 px-4">Items / Total</th>
                  <th className="py-3 px-4">Payment</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-solar-navy/5">
                {filteredOrders.map((ord) => {
                  const statusInfo = STATUS_CONFIG[ord.order_status] || {
                    label: ord.order_status,
                    bg: "bg-gray-100",
                    text: "text-gray-700",
                    icon: Clock,
                  };
                  const StatusIcon = statusInfo.icon;
                  const isUpdating = updatingId === ord.id;
                  const itemsList = Array.isArray(ord.items) ? ord.items : [];
                  const waUrl = buildOrderWhatsAppUrl(ord);

                  return (
                    <tr
                      key={ord.id}
                      className="hover:bg-solar-navy/[0.02] transition-colors"
                    >
                      {/* Order Number */}
                      <td className="py-3.5 px-4 align-top whitespace-nowrap">
                        <span className="font-mono font-bold text-xs text-solar-deep bg-solar-amber/20 px-2 py-1 rounded-lg">
                          {ord.order_number}
                        </span>
                      </td>

                      {/* Customer Info */}
                      <td className="py-3.5 px-4 align-top">
                        <div className="font-bold text-solar-navy text-xs">
                          {ord.customer_name}
                        </div>
                        <div className="text-solar-muted flex items-center gap-1 mt-0.5 font-mono text-[11px]">
                          <Phone className="w-3 h-3 text-solar-emerald shrink-0" />
                          <span>{ord.phone}</span>
                        </div>
                      </td>

                      {/* City & Address */}
                      <td className="py-3.5 px-4 align-top max-w-[180px]">
                        <div className="text-xs font-semibold text-solar-navy flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-solar-amber shrink-0" />
                          <span>{ord.city}</span>
                        </div>
                        <p className="text-[11px] text-solar-muted line-clamp-1 mt-0.5">
                          {ord.address}
                        </p>
                      </td>

                      {/* Items & Amount */}
                      <td className="py-3.5 px-4 align-top whitespace-nowrap">
                        <button
                          onClick={() => setViewingOrder(ord)}
                          className="font-bold text-solar-navy hover:text-solar-amber inline-flex items-center gap-1 cursor-pointer"
                        >
                          <span>{itemsList.length} items</span>
                          <Eye className="w-3 h-3 text-solar-muted" />
                        </button>
                        <div className="font-mono text-xs font-bold text-solar-emerald mt-0.5">
                          {ord.total_amount}
                        </div>
                      </td>

                      {/* Payment Method */}
                      <td className="py-3.5 px-4 align-top whitespace-nowrap">
                        <span className="text-[10px] font-bold uppercase tracking-wider bg-solar-navy/5 text-solar-navy px-2 py-0.5 rounded">
                          {ord.payment_method.replace(/_/g, " ")}
                        </span>
                      </td>

                      {/* Order Status Dropdown */}
                      <td className="py-3.5 px-4 align-top whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <StatusIcon
                            className={`w-3.5 h-3.5 ${statusInfo.text}`}
                          />
                          <select
                            disabled={isUpdating}
                            value={ord.order_status}
                            onChange={(e) =>
                              handleStatusChange(ord.id, e.target.value)
                            }
                            className={`text-[11px] font-bold px-2 py-1 rounded-lg border cursor-pointer focus:outline-hidden ${statusInfo.bg} ${statusInfo.text}`}
                          >
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="processing">Processing</option>
                            <option value="dispatched">Dispatched</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </div>
                      </td>

                      {/* Date */}
                      <td className="py-3.5 px-4 align-top whitespace-nowrap text-[11px] text-solar-muted">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          <span>
                            {new Date(ord.created_at).toLocaleDateString(
                              "en-GB",
                              {
                                day: "numeric",
                                month: "short",
                              }
                            )}
                          </span>
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 align-top whitespace-nowrap text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* One-click Confirm & Open WhatsApp for Pending orders */}
                          {ord.order_status === "pending" && (
                            <button
                              type="button"
                              disabled={isUpdating}
                              onClick={() =>
                                handleStatusChange(ord.id, "confirmed")
                              }
                              title="Confirm order and open WhatsApp chat with full order details"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold rounded-lg transition-colors cursor-pointer shadow-2xs"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Confirm</span>
                            </button>
                          )}

                          {/* Open WhatsApp with Full Order Details */}
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Send full order details on WhatsApp"
                            className="p-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 rounded-lg transition-colors cursor-pointer"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                          </a>

                          {/* Direct Call */}
                          <a
                            href={`tel:${ord.phone}`}
                            title="Call Customer"
                            className="p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg transition-colors cursor-pointer"
                          >
                            <Phone className="w-3.5 h-3.5" />
                          </a>

                          {/* Delete Order */}
                          <button
                            disabled={isUpdating}
                            onClick={() => handleDelete(ord.id)}
                            title="Delete Order"
                            className="p-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Order Item Details Modal */}
      {viewingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-solar-deep/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-solar-navy/10 animate-fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-solar-navy/10">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-solar-amber">
                  Order Breakdown
                </span>
                <h3 className="font-display font-bold text-lg text-solar-navy">
                  Ref #{viewingOrder.order_number}
                </h3>
                <p className="text-[11px] text-solar-muted">
                  {viewingOrder.customer_name} &bull; {viewingOrder.phone} &bull;{" "}
                  {viewingOrder.city}
                </p>
              </div>
              <button
                onClick={() => setViewingOrder(null)}
                className="p-1.5 rounded-lg text-solar-muted hover:text-solar-navy hover:bg-solar-navy/5 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 max-h-72 overflow-y-auto pr-1 divide-y divide-solar-navy/5">
              {Array.isArray(viewingOrder.items) &&
                (viewingOrder.items as any[]).map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3 pt-3 first:pt-0"
                  >
                    {item.image && (
                      <div className="relative w-12 h-12 rounded-xl bg-solar-alabaster border border-solar-navy/10 overflow-hidden shrink-0">
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          className="object-contain p-1"
                          sizes="48px"
                        />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-xs text-solar-navy truncate">
                        {item.name}
                      </div>
                      <div className="text-[11px] text-solar-muted flex items-center gap-2 mt-0.5">
                        <span>Qty: {item.quantity || 1}</span>
                        <span>•</span>
                        <span className="font-semibold text-solar-amber">
                          {item.price}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
            </div>

            {viewingOrder.customer_notes && (
              <div className="p-3 bg-solar-alabaster rounded-xl text-xs text-solar-navy/90 border border-solar-navy/10">
                <strong className="block text-[10px] uppercase text-solar-muted mb-0.5">
                  Customer Notes:
                </strong>
                &ldquo;{viewingOrder.customer_notes}&rdquo;
              </div>
            )}

            <div className="pt-3 border-t border-solar-navy/10 flex items-center justify-between text-xs">
              <span className="text-solar-muted">Total Order Amount:</span>
              <strong className="text-sm font-display font-black text-solar-navy">
                {viewingOrder.total_amount}
              </strong>
            </div>

            {/* Modal WhatsApp Actions */}
            <div className="pt-2 flex flex-col sm:flex-row gap-2">
              {viewingOrder.order_status === "pending" && (
                <button
                  type="button"
                  disabled={updatingId === viewingOrder.id}
                  onClick={() =>
                    handleStatusChange(viewingOrder.id, "confirmed")
                  }
                  className="flex-1 inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold text-xs py-2.5 px-4 rounded-xl transition-colors cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Confirm &amp; Open WhatsApp</span>
                </button>
              )}

              <a
                href={buildOrderWhatsAppUrl(viewingOrder)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 bg-solar-navy hover:bg-solar-deep text-white font-display font-bold text-xs py-2.5 px-4 rounded-xl transition-colors"
              >
                <MessageSquare className="w-4 h-4 text-solar-amber" />
                <span>Send Order Details on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
