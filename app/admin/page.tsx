import React from "react";
import Link from "next/link";
import {
  Package,
  Layers,
  Inbox,
  Plus,
  ArrowRight,
  ExternalLink,
  Zap,
  ShoppingBag,
  BookOpen,
  FolderTree,
} from "lucide-react";
import { fetchProducts } from "@/lib/data/products";
import { fetchProjects } from "@/lib/data/projects";
import { fetchOrders } from "@/lib/data/orders";
import { fetchInquiriesCount } from "@/lib/data/inquiries";

export const revalidate = 0;

export default async function AdminDashboardPage() {
  const [products, projects, orders, inquiriesCount] = await Promise.all([
    fetchProducts(),
    fetchProjects(),
    fetchOrders(),
    fetchInquiriesCount(),
  ]);

  const ordersCount = orders.length;

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-solar-border p-6 rounded-3xl shadow-xs">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-solar-amber">
            Management Overview
          </span>
          <h1 className="font-display font-black text-2xl sm:text-3xl text-solar-navy tracking-tight mt-0.5">
            Dream Solar Control Center
          </h1>
          <p className="text-xs text-solar-muted mt-1">
            Real-time catalog inventory, customer orders, project portfolio, and solar guides.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-2 bg-solar-amber hover:bg-solar-gold text-solar-deep font-display font-bold text-xs px-4 py-2.5 rounded-xl transition-all shadow-xs"
          >
            <ShoppingBag className="w-4 h-4 text-solar-deep" />
            <span>View Orders</span>
          </Link>
          <Link
            href="/admin/products/new"
            className="inline-flex items-center gap-2 bg-solar-navy hover:bg-solar-deep text-white font-display font-bold text-xs px-4 py-2.5 rounded-xl transition-all shadow-xs"
          >
            <Plus className="w-4 h-4 text-solar-amber" />
            <span>Add Product</span>
          </Link>
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1.5 bg-solar-subtle hover:bg-solar-border text-solar-navy font-display font-bold text-xs px-4 py-2.5 rounded-xl transition-all border border-solar-border"
          >
            <span>Live Store</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-white border border-solar-border p-5 rounded-2xl shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-solar-muted block">
              Active Orders
            </span>
            <span className="font-display font-black text-2xl sm:text-3xl text-solar-navy block mt-1">
              {ordersCount}
            </span>
            <Link href="/admin/orders" className="text-[11px] text-solar-amber hover:underline font-semibold">
              Manage Orders &rarr;
            </Link>
          </div>
          <div className="w-12 h-12 rounded-xl bg-solar-alabaster border border-solar-border flex items-center justify-center text-solar-navy">
            <ShoppingBag className="w-6 h-6 text-solar-amber" />
          </div>
        </div>

        <div className="bg-white border border-solar-border p-5 rounded-2xl shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-solar-muted block">
              Products Catalog
            </span>
            <span className="font-display font-black text-2xl sm:text-3xl text-solar-navy block mt-1">
              {products.length}
            </span>
            <span className="text-[11px] text-emerald-600 font-medium">
              In Stock &bull; 7 Categories
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-solar-alabaster border border-solar-border flex items-center justify-center text-solar-navy">
            <Package className="w-6 h-6 text-indigo-500" />
          </div>
        </div>

        <div className="bg-white border border-solar-border p-5 rounded-2xl shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-solar-muted block">
              Real Installations
            </span>
            <span className="font-display font-black text-2xl sm:text-3xl text-solar-navy block mt-1">
              {projects.length}
            </span>
            <Link href="/admin/projects" className="text-[11px] text-solar-muted hover:text-solar-navy font-medium">
              Portfolio entries &rarr;
            </Link>
          </div>
          <div className="w-12 h-12 rounded-xl bg-solar-alabaster border border-solar-border flex items-center justify-center text-solar-navy">
            <Layers className="w-6 h-6 text-emerald-600" />
          </div>
        </div>

        <div className="bg-white border border-solar-border p-5 rounded-2xl shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-solar-muted block">
              Inquiries & Leads
            </span>
            <span className="font-display font-black text-2xl sm:text-3xl text-solar-navy block mt-1">
              {inquiriesCount}
            </span>
            <Link href="/admin/inquiries" className="text-[11px] text-solar-muted hover:text-solar-navy font-medium">
              Website inquiries &rarr;
            </Link>
          </div>
          <div className="w-12 h-12 rounded-xl bg-solar-alabaster border border-solar-border flex items-center justify-center text-solar-navy">
            <Inbox className="w-6 h-6 text-solar-gold" />
          </div>
        </div>
      </div>

      {/* Quick Action Strip - 6 Sections */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Link
          href="/admin/orders"
          className="p-5 bg-white border border-solar-border rounded-2xl hover:border-solar-navy/30 transition-all flex items-center justify-between group shadow-2xs"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center text-solar-navy">
              <ShoppingBag className="w-5 h-5 text-solar-amber" />
            </div>
            <div>
              <h3 className="font-display font-bold text-sm text-solar-navy group-hover:text-solar-gold transition-colors">
                Customer Orders
              </h3>
              <p className="text-[11px] text-solar-muted">Track WhatsApp & COD orders</p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-solar-muted group-hover:translate-x-1 transition-transform" />
        </Link>

        <Link
          href="/admin/products"
          className="p-5 bg-white border border-solar-border rounded-2xl hover:border-solar-navy/30 transition-all flex items-center justify-between group shadow-2xs"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-solar-subtle flex items-center justify-center text-solar-navy">
              <Package className="w-5 h-5 text-indigo-500" />
            </div>
            <div>
              <h3 className="font-display font-bold text-sm text-solar-navy group-hover:text-solar-gold transition-colors">
                Products Inventory
              </h3>
              <p className="text-[11px] text-solar-muted">Edit prices, specs & stock</p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-solar-muted group-hover:translate-x-1 transition-transform" />
        </Link>

        <Link
          href="/admin/projects"
          className="p-5 bg-white border border-solar-border rounded-2xl hover:border-solar-navy/30 transition-all flex items-center justify-between group shadow-2xs"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-solar-navy">
              <Layers className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <h3 className="font-display font-bold text-sm text-solar-navy group-hover:text-solar-gold transition-colors">
                Real Installations
              </h3>
              <p className="text-[11px] text-solar-muted">Add photos & site capacities</p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-solar-muted group-hover:translate-x-1 transition-transform" />
        </Link>

        <Link
          href="/admin/blogs"
          className="p-5 bg-white border border-solar-border rounded-2xl hover:border-solar-navy/30 transition-all flex items-center justify-between group shadow-2xs"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-solar-navy">
              <BookOpen className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h3 className="font-display font-bold text-sm text-solar-navy group-hover:text-solar-gold transition-colors">
                Solar Guides & Blog
              </h3>
              <p className="text-[11px] text-solar-muted">Publish educational articles</p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-solar-muted group-hover:translate-x-1 transition-transform" />
        </Link>

        <Link
          href="/admin/packages"
          className="p-5 bg-white border border-solar-border rounded-2xl hover:border-solar-navy/30 transition-all flex items-center justify-between group shadow-2xs"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-solar-subtle flex items-center justify-center text-solar-navy">
              <Zap className="w-5 h-5 text-solar-amber" />
            </div>
            <div>
              <h3 className="font-display font-bold text-sm text-solar-navy group-hover:text-solar-gold transition-colors">
                Turnkey Packages
              </h3>
              <p className="text-[11px] text-solar-muted">Configure 4kW to 20kW systems</p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-solar-muted group-hover:translate-x-1 transition-transform" />
        </Link>

        <Link
          href="/admin/categories"
          className="p-5 bg-white border border-solar-border rounded-2xl hover:border-solar-navy/30 transition-all flex items-center justify-between group shadow-2xs"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-solar-subtle flex items-center justify-center text-solar-navy">
              <FolderTree className="w-5 h-5 text-solar-navy" />
            </div>
            <div>
              <h3 className="font-display font-bold text-sm text-solar-navy group-hover:text-solar-gold transition-colors">
                Hardware Categories
              </h3>
              <p className="text-[11px] text-solar-muted">Organize catalog taxonomies</p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-solar-muted group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      {/* Recent Inventory Table */}
      <div className="bg-white border border-solar-border rounded-3xl p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-solar-border">
          <div>
            <h2 className="font-display font-bold text-base text-solar-navy">
              Recent Products in Catalog
            </h2>
            <p className="text-xs text-solar-muted">
              Quick view of active inventory items
            </p>
          </div>
          <Link
            href="/admin/products"
            className="text-xs font-bold text-solar-navy hover:text-solar-gold transition-colors"
          >
            View All ({products.length}) &rarr;
          </Link>
        </div>

        <div className="divide-y divide-solar-border/60">
          {products.slice(0, 6).map((p) => (
            <div
              key={p.id}
              className="py-3 flex items-center justify-between gap-4 text-xs"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                <div>
                  <p className="font-display font-bold text-solar-navy truncate">
                    {p.name}
                  </p>
                  <p className="text-[11px] text-solar-muted">
                    {p.category} &bull; {p.brand}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 shrink-0">
                <span className="font-mono font-bold text-solar-navy">
                  {p.price}
                </span>
                <Link
                  href={`/products/${p.slug}`}
                  target="_blank"
                  className="text-solar-muted hover:text-solar-navy p-1"
                  title="View on store"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
