"use client";

import React, { useState } from "react";
import Image from "next/image";
import { CheckCircle2, MessageSquare } from "lucide-react";
import { SolarPackage } from "@/content/packages";

export default function PackagesManager({
  initialPackages,
}: {
  initialPackages: SolarPackage[];
}) {
  const [packages] = useState(initialPackages);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {packages.map((pkg) => (
          <div
            key={pkg.id}
            className="bg-white border border-solar-border rounded-3xl overflow-hidden shadow-xs flex flex-col justify-between"
          >
            <div>
              <div className="relative h-44 w-full bg-solar-deep">
                <Image
                  src={pkg.image}
                  alt={pkg.name}
                  fill
                  className="object-cover opacity-90"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
                <div className="absolute top-3 left-3">
                  <span className="bg-solar-amber text-solar-deep text-[10px] font-black uppercase px-2.5 py-1 rounded-md shadow-xs">
                    {pkg.badge}
                  </span>
                </div>
                <div className="absolute top-3 right-3">
                  <span className="bg-solar-navy/90 text-white text-[10px] font-bold px-2 py-0.5 rounded">
                    {pkg.type}
                  </span>
                </div>
              </div>

              <div className="p-5 space-y-3">
                <h3 className="font-display font-bold text-base text-solar-navy">
                  {pkg.name}
                </h3>
                <p className="text-xs text-solar-muted">{pkg.idealFor}</p>

                <div className="p-3 bg-solar-alabaster border border-solar-border rounded-xl space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-solar-muted">Monthly Units:</span>
                    <span className="font-bold text-solar-navy">{pkg.unitsMonthly}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-solar-muted">Est. Turnkey Price:</span>
                    <span className="font-bold text-solar-navy">{pkg.priceEstimate || "Inquire"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-solar-muted">Bill Savings:</span>
                    <span className="font-bold text-emerald-600">{pkg.billSavings}</span>
                  </div>
                </div>

                <div className="space-y-1 pt-1">
                  <p className="text-[10px] uppercase font-bold text-solar-navy">Loads Handled:</p>
                  {pkg.loads.slice(0, 3).map((l, i) => (
                    <div key={i} className="flex items-center gap-1.5 text-xs text-solar-muted">
                      <CheckCircle2 className="w-3 h-3 text-solar-emerald shrink-0" />
                      <span className="truncate">{l}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-5 pt-0">
              <a
                href={`https://wa.me/923202200884?text=${encodeURIComponent(pkg.whatsappMessage)}`}
                target="_blank"
                rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold text-xs py-2.5 px-4 rounded-xl transition-all"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Test WhatsApp Inquiry</span>
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
