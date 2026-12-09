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
  XCircle,
  Loader2,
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

  const pendingCount = orders.filter((o) => o.order_status === "pending").length;
  const activeCount = orders.filter((o) =>
    ["confirmed", "processing", "dispatched"].includes(o.order_status)
  ).length;
  const deliveredCount = orders.filter(
    (o) => o.order_status === "delivered"
  ).length;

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

    if (
      newStatus === "cancelled" &&
      !confirm(
        `Cancel order #${targetOrder.order_number} due to product unavailability and send out-of-stock apology on WhatsApp to ${targetOrder.customer_name}?`
      )
    ) {
      return;
    }

    const shouldNotify =
      autoOpenWhatsApp &&
      AUTO_NOTIFY_STATUSES.has(newStatus) &&
      Boolean(formatWhatsAppPhone(targetOrder.phone));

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
      {/* Quick Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => setStatusFilter("all")}
          className={`text-left p-4 rounded-2xl border transition-all cursor-pointer ${
            statusFilter === "all"
              ? "bg-solar-navy text-white border-solar-navy shadow-sm"
              : "bg-white text-solar-navy border-solar-border hover:border-solar-navy/30"
          }`}
        >
          <span
            className={`text-[11px] font-bold uppercase tracking-wider block ${
              statusFilter === "all" ? "text-white/70" : "text-solar-muted"
            }`}
          >
            All Orders
          </span>
          <span className="font-display font-black text-2xl mt-1 block">
            {orders.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter("pending")}
          className={`text-left p-4 rounded-2xl border transition-all cursor-pointer ${
            statusFilter === "pending"
              ? "bg-amber-500 text-solar-deep border-amber-500 shadow-sm"
              : "bg-white text-solar-navy border-solar-border hover:border-amber-300"
          }`}
        >
          <span
            className={`text-[11px] font-bold uppercase tracking-wider block ${
              statusFilter === "pending" ? "text-solar-deep/80" : "text-amber-700"
            }`}
          >
            Needs Action (Pending)
          </span>
          <span className="font-display font-black text-2xl mt-1 block">
            {pendingCount}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter("confirmed")}
          className={`text-left p-4 rounded-2xl border transition-all cursor-pointer ${
            statusFilter === "confirmed"
              ? "bg-blue-600 text-white border-blue-600 shadow-sm"
              : "bg-white text-solar-navy border-solar-border hover:border-blue-300"
          }`}
        >
          <span
            className={`text-[11px] font-bold uppercase tracking-wider block ${
              statusFilter === "confirmed" ? "text-white/80" : "text-blue-700"
            }`}
          >
            Confirmed / Active
          </span>
          <span className="font-display font-black text-2xl mt-1 block">
            {activeCount}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter("delivered")}
          className={`text-left p-4 rounded-2xl border transition-all cursor-pointer ${
            statusFilter === "delivered"
              ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
              : "bg-white text-solar-navy border-solar-border hover:border-emerald-300"
          }`}
        >
          <span
            className={`text-[11px] font-bold uppercase tracking-wider block ${
              statusFilter === "delivered"
                ? "text-white/80"
                : "text-emerald-700"
            }`}
          >
            Delivered
          </span>
          <span className="font-display font-black text-2xl mt-1 block">
            {deliveredCount}
          </span>
        </button>
      </div>

      {/* Search, Filter & Auto-WhatsApp Toggle */}
      <div className="bg-white p-4 rounded-2xl border border-solar-border shadow-2xs space-y-3">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-solar-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by Order #, Customer Name, Phone, or City..."
              className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm rounded-xl bg-solar-alabaster border border-solar-border focus:outline-hidden focus:border-solar-navy text-solar-navy"
            />
          </div>

          <label className="inline-flex items-center gap-2.5 bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 rounded-xl cursor-pointer select-none shrink-0">
            <input
              type="checkbox"
              checked={autoOpenWhatsApp}
              onChange={(e) => setAutoOpenWhatsApp(e.target.checked)}
              className="accent-emerald-600 w-4 h-4 cursor-pointer"
            />
            <MessageSquare className="w-4 h-4 text-emerald-700" />
            <span className="text-xs font-semibold text-emerald-900">
              Auto-open customer WhatsApp on Confirm / Cancel
            </span>
          </label>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {[
            "all",
            "pending",
            "confirmed",
            "processing",
            "dispatched",
            "delivered",
            "cancelled",
          ].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                statusFilter === st
                  ? "bg-solar-navy text-white shadow-xs"
                  : "bg-solar-subtle text-solar-navy hover:bg-solar-border/70"
              }`}
            >
              {st === "all"
                ? `All (${orders.length})`
                : `${STATUS_CONFIG[st]?.label || st} (${
                    orders.filter((o) => o.order_status === st).length
                  })`}
            </button>
          ))}
        </div>
      </div>

      {/* WhatsApp Dispatch / Confirmation / Out-of-Stock Cancel Ready Banner */}
      {whatsappBanner && (
        <div
          className={`border rounded-2xl p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
            whatsappBanner.status === "cancelled"
              ? "bg-amber-50 border-amber-300"
              : "bg-emerald-50 border-emerald-200"
          }`}
        >
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`inline-flex items-center gap-1 text-white text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full ${
                  whatsappBanner.status === "cancelled"
                    ? "bg-red-600"
                    : "bg-emerald-600"
                }`}
              >
                <MessageSquare className="w-3 h-3" />
                {whatsappBanner.status === "cancelled"
                  ? "Out-of-Stock Apology Ready"
                  : "WhatsApp Ready"}
              </span>
              <span className="text-xs font-bold text-solar-navy">
                Order #{whatsappBanner.orderNumber} marked as{" "}
                {whatsappBanner.status.toUpperCase()} for{" "}
                {whatsappBanner.customerName}
              </span>
            </div>
            <p className="text-xs text-solar-navy/80">
              {whatsappBanner.popupBlocked
                ? "Your browser blocked the automatic tab. Click below to open WhatsApp with the pre-filled message:"
                : "WhatsApp chat opened with the automated message. You can also reopen or copy it below:"}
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
              className="inline-flex items-center gap-1.5 bg-white hover:bg-solar-subtle text-solar-navy border border-solar-border text-xs font-semibold px-3 py-2 rounded-xl transition-colors cursor-pointer"
            >
              {copiedMsg ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Text</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setWhatsappBanner(null)}
              title="Dismiss"
              className="p-2 text-solar-muted hover:text-solar-navy hover:bg-black/5 rounded-lg cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Clean, Spacious Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-3xl border border-dashed border-solar-border p-12 text-center space-y-3">
          <ShoppingBag className="w-10 h-10 text-solar-muted mx-auto stroke-1" />
          <h3 className="font-display font-bold text-base text-solar-navy">
            No customer orders found
          </h3>
          <p className="text-xs text-solar-muted max-w-sm mx-auto">
            {search || statusFilter !== "all"
              ? "No orders match your filter criteria."
              : "When customers place orders through the cart, they will appear here cleanly."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((ord) => {
            const statusInfo = STATUS_CONFIG[ord.order_status] || {
              label: ord.order_status,
              bg: "bg-gray-100 border-gray-200",
              text: "text-gray-700",
              icon: Clock,
            };
            const StatusIcon = statusInfo.icon;
            const isUpdating = updatingId === ord.id;
            const itemsList = Array.isArray(ord.items)
              ? (ord.items as any[])
              : [];
            const waUrl = buildOrderWhatsAppUrl(ord);

            return (
              <div
                key={ord.id}
                className="bg-white border border-solar-border rounded-2xl p-4 sm:p-5 shadow-2xs hover:border-solar-navy/25 transition-all space-y-4"
              >
                {/* Card Top Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-solar-border/70">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="font-mono font-black text-xs sm:text-sm text-solar-deep bg-solar-amber/25 px-2.5 py-1 rounded-lg">
                      #{ord.order_number}
                    </span>

                    <span className="text-[11px] font-bold uppercase tracking-wider bg-solar-subtle text-solar-navy px-2.5 py-1 rounded-lg">
                      {ord.payment_method.replace(/_/g, " ")}
                    </span>

                    <span className="inline-flex items-center gap-1 text-xs text-solar-muted">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(ord.created_at).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>

                  {/* Status Pill Dropdown */}
                  <div className="inline-flex items-center gap-2">
                    <StatusIcon className={`w-4 h-4 ${statusInfo.text}`} />
                    <select
                      disabled={isUpdating}
                      value={ord.order_status}
                      onChange={(e) =>
                        handleStatusChange(ord.id, e.target.value)
                      }
                      className={`text-xs font-bold px-3 py-1.5 rounded-xl border cursor-pointer focus:outline-hidden ${statusInfo.bg} ${statusInfo.text}`}
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="processing">Processing</option>
                      <option value="dispatched">Dispatched</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled (Out of Stock)</option>
                    </select>
                  </div>
                </div>

                {/* Card Body: Customer Info + Ordered Items */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                  {/* Customer & Delivery Details */}
                  <div className="md:col-span-5 space-y-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-solar-muted block">
                        Customer
                      </span>
                      <p className="font-display font-bold text-sm sm:text-base text-solar-navy">
                        {ord.customer_name}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-solar-navy">
                      <a
                        href={`tel:${ord.phone}`}
                        className="inline-flex items-center gap-1.5 font-mono font-semibold text-blue-700 hover:underline"
                      >
                        <Phone className="w-3.5 h-3.5 text-solar-emerald" />
                        <span>{ord.phone}</span>
                      </a>
                    </div>

                    <div className="text-xs text-solar-muted flex items-start gap-1.5 leading-relaxed">
                      <MapPin className="w-3.5 h-3.5 text-solar-amber shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-solar-navy">{ord.city}:</strong>{" "}
                        {ord.address}
                      </span>
                    </div>

                    {ord.customer_notes && (
                      <div className="p-2.5 rounded-xl bg-solar-alabaster border border-solar-border text-xs text-solar-navy/90">
                        <span className="font-bold text-[10px] uppercase text-solar-muted block mb-0.5">
                          Customer Note
                        </span>
                        &ldquo;{ord.customer_notes}&rdquo;
                      </div>
                    )}
                  </div>

                  {/* Ordered Items & Total Summary */}
                  <div className="md:col-span-7 bg-solar-alabaster/80 border border-solar-border rounded-2xl p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-solar-muted">
                        Ordered Items ({itemsList.length})
                      </span>
                      <span className="font-display font-black text-sm sm:text-base text-solar-emerald">
                        {ord.total_amount}
                      </span>
                    </div>

                    <div className="space-y-2 divide-y divide-solar-border/60">
                      {itemsList.slice(0, 3).map((item, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between gap-3 pt-2 first:pt-0 text-xs"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            {item.image && (
                              <div className="relative w-9 h-9 rounded-lg bg-white border border-solar-border overflow-hidden shrink-0">
                                <Image
                                  src={item.image}
                                  alt={item.name || "Product"}
                                  fill
                                  className="object-contain p-0.5"
                                  sizes="36px"
                                />
                              </div>
                            )}
                            <span className="font-semibold text-solar-navy truncate">
                              {item.name}
                            </span>
                          </div>

                          <div className="shrink-0 text-right font-mono text-[11px]">
                            <span className="text-solar-muted mr-2">
                              ×{item.quantity || 1}
                            </span>
                            <span className="font-bold text-solar-navy">
                              {item.price}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {itemsList.length > 3 && (
                      <button
                        type="button"
                        onClick={() => setViewingOrder(ord)}
                        className="text-xs font-bold text-solar-amber hover:underline cursor-pointer"
                      >
                        + View all {itemsList.length} items
                      </button>
                    )}
                  </div>
                </div>

                {/* Clear User-Friendly Action Bar */}
                <div className="pt-3 border-t border-solar-border/70 flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    {ord.order_status === "pending" && (
                      <button
                        type="button"
                        disabled={isUpdating}
                        onClick={() => handleStatusChange(ord.id, "confirmed")}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer shadow-2xs disabled:opacity-60"
                      >
                        {isUpdating ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        )}
                        <span>{isUpdating ? "Updating..." : "Confirm & WhatsApp"}</span>
                      </button>
                    )}

                    {(ord.order_status === "confirmed" ||
                      ord.order_status === "processing") && (
                      <button
                        type="button"
                        disabled={isUpdating}
                        onClick={() => handleStatusChange(ord.id, "dispatched")}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer shadow-2xs disabled:opacity-60"
                      >
                        {isUpdating ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Truck className="w-3.5 h-3.5" />
                        )}
                        <span>{isUpdating ? "Updating..." : "Mark Dispatched"}</span>
                      </button>
                    )}

                    {ord.order_status !== "cancelled" &&
                      ord.order_status !== "delivered" && (
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() => handleStatusChange(ord.id, "cancelled")}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold rounded-xl transition-colors cursor-pointer disabled:opacity-60"
                        >
                          {isUpdating ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <XCircle className="w-3.5 h-3.5" />
                          )}
                          <span>Cancel (Out of Stock)</span>
                        </button>
                      )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setViewingOrder(ord)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 bg-solar-subtle hover:bg-solar-border text-solar-navy text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Details</span>
                    </button>

                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-semibold rounded-xl transition-colors"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>

                    <a
                      href={`tel:${ord.phone}`}
                      className="inline-flex items-center gap-1.5 px-3 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-semibold rounded-xl transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>Call</span>
                    </a>

                    <button
                      type="button"
                      disabled={isUpdating}
                      onClick={() => handleDelete(ord.id)}
                      title="Delete Order"
                      className="p-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl transition-colors cursor-pointer disabled:opacity-60"
                    >
                      {isUpdating ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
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
                  {viewingOrder.customer_name} &bull; {viewingOrder.phone}{" "}
                  &bull; {viewingOrder.city}
                </p>
              </div>
              <button
                type="button"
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
                  <span>Confirm &amp; WhatsApp</span>
                </button>
              )}

              {viewingOrder.order_status !== "cancelled" &&
                viewingOrder.order_status !== "delivered" && (
                  <button
                    type="button"
                    disabled={updatingId === viewingOrder.id}
                    onClick={() =>
                      handleStatusChange(viewingOrder.id, "cancelled")
                    }
                    className="flex-1 inline-flex items-center justify-center gap-2 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-display font-bold text-xs py-2.5 px-4 rounded-xl transition-colors cursor-pointer"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Cancel (Out of Stock)</span>
                  </button>
                )}

              <a
                href={buildOrderWhatsAppUrl(viewingOrder)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 bg-solar-navy hover:bg-solar-deep text-white font-display font-bold text-xs py-2.5 px-4 rounded-xl transition-colors"
              >
                <MessageSquare className="w-4 h-4 text-solar-amber" />
                <span>Open WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
