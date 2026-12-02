import React from "react";
import { fetchPackages } from "@/lib/data/products";
import PackagesManager from "@/components/admin/PackagesManager";

export const dynamic = "force-dynamic";

export default async function AdminPackagesPage() {
  const packages = await fetchPackages();

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-solar-amber">
          Turnkey Solar Systems
        </span>
        <h1 className="font-display font-black text-2xl sm:text-3xl text-solar-navy tracking-tight mt-0.5">
          Solar Packages Management
        </h1>
        <p className="text-xs text-solar-muted mt-1">
          Turnkey residential, commercial and agricultural solar systems featured alongside store hardware.
        </p>
      </div>

      <PackagesManager initialPackages={packages} />
    </div>
  );
}
