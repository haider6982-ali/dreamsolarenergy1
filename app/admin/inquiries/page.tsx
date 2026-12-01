import React from "react";
import { Inbox } from "lucide-react";
import { fetchInquiries } from "@/lib/data/inquiries";
import InquiriesManager from "@/components/admin/InquiriesManager";

export const revalidate = 0; // Dynamic data

export default async function AdminInquiriesPage() {
  const inquiries = await fetchInquiries();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-solar-amber">
            Leads &amp; Inquiries
          </span>
          <h1 className="font-display font-black text-2xl sm:text-3xl text-solar-navy tracking-tight mt-0.5">
            Customer Inquiries
          </h1>
          <p className="text-xs text-solar-muted mt-1">
            Track and respond to quote requests, custom system inquiries, and cart checkout leads.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-bold bg-white px-3.5 py-2 rounded-xl border border-solar-navy/10 text-solar-navy shadow-xs self-start sm:self-auto">
          <Inbox className="w-4 h-4 text-solar-amber" />
          <span>Total Leads: {inquiries.length}</span>
        </div>
      </div>

      <InquiriesManager initialInquiries={inquiries} />
    </div>
  );
}
