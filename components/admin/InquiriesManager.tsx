"use client";

import React, { useState } from "react";
import {
  Inbox,
  Phone,
  MessageSquare,
  Trash2,
  Calendar,
  MapPin,
  ShoppingCart,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  UserCheck,
} from "lucide-react";
import {
  updateInquiryStatusAction,
  deleteInquiryAction,
} from "@/app/admin/inquiries/actions";
import type { Database } from "@/lib/supabase/types";

type Inquiry = Database["public"]["Tables"]["inquiries"]["Row"];

interface InquiriesManagerProps {
  initialInquiries: Inquiry[];
}

const STATUS_CONFIG: Record<
  string,
  { label: string; bg: string; text: string; icon: React.ElementType }
> = {
  new: {
    label: "New Lead",
    bg: "bg-blue-50 border-blue-200",
    text: "text-blue-700",
    icon: Clock,
  },
  contacted: {
    label: "Contacted",
    bg: "bg-amber-50 border-amber-200",
    text: "text-amber-700",
    icon: Phone,
  },
  survey_booked: {
    label: "Survey Booked",
    bg: "bg-purple-50 border-purple-200",
    text: "text-purple-700",
    icon: UserCheck,
  },
  closed: {
    label: "Closed / Won",
    bg: "bg-emerald-50 border-emerald-200",
    text: "text-emerald-700",
    icon: CheckCircle2,
  },
};

export default function InquiriesManager({
  initialInquiries,
}: InquiriesManagerProps) {
  const [inquiries, setInquiries] = useState<Inquiry[]>(initialInquiries);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null);

  const filteredInquiries = inquiries.filter((inq) => {
    const matchesStatus =
      statusFilter === "all" || inq.status === statusFilter;
    const term = search.toLowerCase();
    const matchesSearch =
      !term ||
      (inq.customer_name && inq.customer_name.toLowerCase().includes(term)) ||
      inq.phone.toLowerCase().includes(term) ||
      (inq.area && inq.area.toLowerCase().includes(term)) ||
      (inq.message && inq.message.toLowerCase().includes(term));
    return matchesStatus && matchesSearch;
  });

  const handleStatusChange = async (id: string, newStatus: string) => {
    setUpdatingId(id);
    const res = await updateInquiryStatusAction(id, newStatus);
    setUpdatingId(null);
    if (res.success) {
      setInquiries((prev) =>
        prev.map((i) => (i.id === id ? { ...i, status: newStatus } : i))
      );
      if (selectedInquiry?.id === id) {
        setSelectedInquiry((prev) =>
          prev ? { ...prev, status: newStatus } : null
        );
      }
    } else {
      alert("Failed to update status: " + res.error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this customer inquiry?"))
      return;
    setUpdatingId(id);
    const res = await deleteInquiryAction(id);
    setUpdatingId(null);
    if (res.success) {
      setInquiries((prev) => prev.filter((i) => i.id !== id));
      if (selectedInquiry?.id === id) {
        setSelectedInquiry(null);
      }
    } else {
      alert("Failed to delete inquiry: " + res.error);
    }
  };

  const getCleanPhone = (phone: string) => {
    return phone.replace(/[^0-9]/g, "");
  };

  return (
    <div className="space-y-5">
      {/* Search & Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-solar-navy/10 shadow-xs flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-solar-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by customer name, phone, area, or message..."
            className="w-full pl-9 pr-3.5 py-2 text-xs rounded-xl border border-solar-navy/15 focus:outline-hidden focus:border-solar-navy text-solar-navy"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
          <Filter className="w-3.5 h-3.5 text-solar-muted shrink-0 ml-1" />
          {["all", "new", "contacted", "survey_booked", "closed"].map((st) => (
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
                ? `All (${inquiries.length})`
                : `${STATUS_CONFIG[st]?.label || st} (${
                    inquiries.filter((i) => i.status === st).length
                  })`}
            </button>
          ))}
        </div>
      </div>

      {/* Main List */}
      {filteredInquiries.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-solar-navy/20 p-12 text-center space-y-3">
          <Inbox className="w-10 h-10 text-solar-muted mx-auto stroke-1" />
          <h3 className="font-display font-bold text-base text-solar-navy">
            No inquiries found
          </h3>
          <p className="text-xs text-solar-muted max-w-sm mx-auto">
            {search || statusFilter !== "all"
              ? "No customer leads match your current search and filter criteria."
              : "When customers submit quote requests or WhatsApp inquiries on your website, they will appear here."}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-solar-navy/10 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-solar-navy/5 border-b border-solar-navy/10 text-solar-muted uppercase font-bold text-[10px] tracking-wider">
                <tr>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Requirement</th>
                  <th className="py-3 px-4">Source</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-solar-navy/5">
                {filteredInquiries.map((inq) => {
                  const statusInfo = STATUS_CONFIG[inq.status] || {
                    label: inq.status,
                    bg: "bg-gray-100",
                    text: "text-gray-700",
                    icon: Clock,
                  };
                  const StatusIcon = statusInfo.icon;
                  const cleanPhone = getCleanPhone(inq.phone);
                  const isUpdating = updatingId === inq.id;

                  return (
                    <tr
                      key={inq.id}
                      className="hover:bg-solar-navy/[0.02] transition-colors"
                    >
                      {/* Customer info */}
                      <td className="py-3.5 px-4 align-top">
                        <div className="font-bold text-solar-navy text-xs">
                          {inq.customer_name || "Guest Customer"}
                        </div>
                        <div className="text-solar-muted flex items-center gap-1 mt-0.5 font-mono text-[11px]">
                          <Phone className="w-3 h-3 text-solar-emerald shrink-0" />
                          <span>{inq.phone}</span>
                        </div>
                        {inq.area && (
                          <div className="text-solar-muted flex items-center gap-1 mt-0.5 text-[10px]">
                            <MapPin className="w-3 h-3 text-solar-amber shrink-0" />
                            <span>{inq.area}</span>
                          </div>
                        )}
                      </td>

                      {/* Requirement */}
                      <td className="py-3.5 px-4 align-top max-w-[220px]">
                        <div className="space-y-0.5">
                          {inq.system_size && (
                            <span className="inline-block bg-solar-amber/15 text-solar-deep font-bold px-1.5 py-0.5 rounded text-[10px] mr-1">
                              {inq.system_size}
                            </span>
                          )}
                          {inq.property_type && (
                            <span className="inline-block bg-solar-navy/10 text-solar-navy font-medium px-1.5 py-0.5 rounded text-[10px]">
                              {inq.property_type}
                            </span>
                          )}
                          {inq.monthly_bill && (
                            <div className="text-[11px] text-solar-muted mt-1">
                              Bill: {inq.monthly_bill}
                            </div>
                          )}
                          {inq.message && (
                            <p className="text-[11px] text-solar-navy/80 line-clamp-2 mt-1 italic">
                              &ldquo;{inq.message}&rdquo;
                            </p>
                          )}
                          {inq.cart_items && Array.isArray(inq.cart_items) && (
                            <div className="text-[10px] font-semibold text-solar-emerald flex items-center gap-1 mt-1">
                              <ShoppingCart className="w-3 h-3" />
                              <span>{inq.cart_items.length} items in cart</span>
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Source */}
                      <td className="py-3.5 px-4 align-top whitespace-nowrap">
                        <span className="capitalize text-[11px] font-medium text-solar-muted bg-solar-navy/5 px-2 py-0.5 rounded-full">
                          {inq.source.replace(/_/g, " ")}
                        </span>
                      </td>

                      {/* Status Dropdown */}
                      <td className="py-3.5 px-4 align-top whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <StatusIcon className={`w-3.5 h-3.5 ${statusInfo.text}`} />
                          <select
                            disabled={isUpdating}
                            value={inq.status}
                            onChange={(e) =>
                              handleStatusChange(inq.id, e.target.value)
                            }
                            className={`text-[11px] font-bold px-2 py-1 rounded-lg border cursor-pointer focus:outline-hidden ${statusInfo.bg} ${statusInfo.text}`}
                          >
                            <option value="new">New Lead</option>
                            <option value="contacted">Contacted</option>
                            <option value="survey_booked">Survey Booked</option>
                            <option value="closed">Closed / Won</option>
                          </select>
                        </div>
                      </td>

                      {/* Date */}
                      <td className="py-3.5 px-4 align-top whitespace-nowrap text-[11px] text-solar-muted">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          <span>
                            {new Date(inq.created_at).toLocaleDateString(
                              "en-GB",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              }
                            )}
                          </span>
                        </div>
                      </td>

                      {/* Action buttons */}
                      <td className="py-3.5 px-4 align-top whitespace-nowrap text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* WhatsApp Direct Reply */}
                          <a
                            href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                              `Hello ${
                                inq.customer_name || ""
                              }, thank you for contacting Dream Solar Energy regarding solar installation in Vehari.`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Chat on WhatsApp"
                            className="p-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 rounded-lg transition-colors cursor-pointer"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                          </a>

                          {/* Phone Direct Call */}
                          <a
                            href={`tel:${inq.phone}`}
                            title="Call Customer"
                            className="p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg transition-colors cursor-pointer"
                          >
                            <Phone className="w-3.5 h-3.5" />
                          </a>

                          {/* Delete Lead */}
                          <button
                            disabled={isUpdating}
                            onClick={() => handleDelete(inq.id)}
                            title="Delete Lead"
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
    </div>
  );
}
