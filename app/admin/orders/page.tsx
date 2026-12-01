import React from "react";
import { ShoppingBag } from "lucide-react";
import { fetchOrders } from "@/lib/data/orders";
import OrdersManager from "@/components/admin/OrdersManager";

export const revalidate = 0; // Dynamic real-time data

export default async function AdminOrdersPage() {
  const orders = await fetchOrders();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-solar-amber">
            E-Commerce &amp; Orders
          </span>
          <h1 className="font-display font-black text-2xl sm:text-3xl text-solar-navy tracking-tight mt-0.5">
            Customer Orders
          </h1>
          <p className="text-xs text-solar-muted mt-1">
            Manage incoming product checkouts, dispatch tracking, customer contacts, and payment confirmations.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-bold bg-white px-3.5 py-2 rounded-xl border border-solar-navy/10 text-solar-navy shadow-xs self-start sm:self-auto">
          <ShoppingBag className="w-4 h-4 text-solar-amber" />
          <span>Total Orders: {orders.length}</span>
        </div>
      </div>

      <OrdersManager initialOrders={orders} />
    </div>
  );
}
