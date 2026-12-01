"use client";

import React from "react";
import Image from "next/image";
import {
  Zap,
  CheckCircle2,
  Cpu,
  ShieldCheck,
  TrendingUp,
  MessageSquare,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { SolarPackage } from "@/content/packages";
import { useQuoteModal } from "@/components/providers/QuoteModalContext";

interface TurnkeyPackagesSectionProps {
  packages: SolarPackage[];
}

export default function TurnkeyPackagesSection({
  packages,
}: TurnkeyPackagesSectionProps) {
  const { openModal } = useQuoteModal();

  return (
    <section id="packages" className="py-16 sm:py-24 bg-white border-y border-solar-navy/10 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center space-y-3 mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-solar-amber/15 border border-solar-amber/30 text-solar-deep text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-solar-amber fill-current" />
            <span>Complete Turnkey Systems</span>
          </div>
          <h2 className="font-display font-black text-3xl sm:text-4xl lg:text-5xl text-solar-navy tracking-tight">
            Turnkey Solar Packages with Zero Hidden Costs
          </h2>
          <p className="text-sm sm:text-base text-solar-muted leading-relaxed">
            Every package includes Tier-1 N-Type solar panels, smart hybrid/on-grid inverters, 14-gauge elevated galvanized framing, certified copper cabling, lightning protection, earthing bore, and full MEPCO Net-Metering processing.
          </p>
        </div>

        {/* Packages Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-6 items-stretch">
          {packages.map((pkg) => {
            const isPopular = pkg.badge?.toLowerCase().includes("popular") || pkg.name.includes("6 kW");

            return (
              <div
                key={pkg.id}
                className={`flex flex-col bg-solar-alabaster/60 rounded-3xl border transition-all duration-300 relative overflow-hidden ${
                  isPopular
                    ? "border-solar-amber shadow-xl ring-2 ring-solar-amber/30 bg-white"
                    : "border-solar-navy/10 hover:border-solar-navy/30 hover:shadow-lg"
                }`}
              >
                {/* Visual Header */}
                <div className="relative h-48 w-full overflow-hidden bg-solar-navy/5">
                  <Image
                    src={pkg.image}
                    alt={pkg.name}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-solar-deep/85 via-solar-deep/30 to-transparent" />

                  {/* Badge */}
                  {pkg.badge && (
                    <div className="absolute top-3 left-3">
                      <span className="bg-solar-amber text-solar-deep text-[10px] font-black uppercase px-2.5 py-1 rounded-full tracking-wider shadow-sm">
                        {pkg.badge}
                      </span>
                    </div>
                  )}

                  {/* Capacity & Type Title */}
                  <div className="absolute bottom-3 left-4 right-4">
                    <span className="text-white/80 text-[11px] font-medium block">
                      {pkg.type}
                    </span>
                    <h3 className="font-display font-bold text-base text-white leading-tight">
                      {pkg.name}
                    </h3>
                  </div>
                </div>

                {/* Body Content */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-5">
                  {/* Generation & Savings Highlight Box */}
                  <div className="bg-white rounded-2xl p-3.5 border border-solar-navy/10 space-y-2 shadow-2xs">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-solar-muted font-medium flex items-center gap-1">
                        <Zap className="w-3.5 h-3.5 text-solar-amber" />
                        Generation:
                      </span>
                      <strong className="text-solar-navy font-bold text-[11px]">
                        {pkg.unitsMonthly}
                      </strong>
                    </div>

                    <div className="flex items-center justify-between text-xs pt-1.5 border-t border-solar-navy/5">
                      <span className="text-solar-muted font-medium flex items-center gap-1">
                        <TrendingUp className="w-3.5 h-3.5 text-solar-emerald" />
                        Bill Savings:
                      </span>
                      <strong className="text-solar-emerald font-bold text-[11px]">
                        {pkg.billSavings}
                      </strong>
                    </div>

                    {pkg.priceEstimate && (
                      <div className="pt-2 border-t border-solar-navy/10 text-center">
                        <span className="text-[10px] text-solar-muted uppercase font-bold tracking-wider block">
                          Turnkey Estimate
                        </span>
                        <div className="font-display font-black text-sm text-solar-navy mt-0.5">
                          {pkg.priceEstimate}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Appliance Load Capacity */}
                  <div className="space-y-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-solar-navy block">
                      Appliances Supported
                    </span>
                    <div className="space-y-1.5">
                      {pkg.loads.slice(0, 4).map((load, lIdx) => (
                        <div key={lIdx} className="flex items-start gap-1.5 text-[11px] text-solar-navy/90">
                          <CheckCircle2 className="w-3.5 h-3.5 text-solar-emerald shrink-0 mt-0.5" />
                          <span className="line-clamp-1">{load}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Hardware Specs */}
                  <div className="space-y-2 pt-2 border-t border-solar-navy/10">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-solar-navy block">
                      Hardware Included
                    </span>
                    <div className="space-y-1.5">
                      {pkg.hardware.slice(0, 3).map((hw, hIdx) => (
                        <div key={hIdx} className="flex items-start gap-1.5 text-[11px] text-solar-muted">
                          <Cpu className="w-3 h-3 text-solar-amber shrink-0 mt-0.5" />
                          <span className="line-clamp-1">{hw}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Warranty statement */}
                  <div className="text-[10px] text-solar-muted flex items-center gap-1.5 bg-solar-navy/5 p-2 rounded-xl">
                    <ShieldCheck className="w-3.5 h-3.5 text-solar-emerald shrink-0" />
                    <span className="line-clamp-1">{pkg.warranty}</span>
                  </div>

                  {/* Actions */}
                  <div className="space-y-2 pt-2">
                    <button
                      onClick={() => openModal(pkg.name)}
                      className="w-full inline-flex items-center justify-center gap-1.5 bg-solar-navy hover:bg-solar-deep text-white font-display font-bold text-xs py-2.5 px-3 rounded-xl transition-all shadow-xs cursor-pointer"
                    >
                      <span>Inquire / Book Survey</span>
                      <ArrowRight className="w-3.5 h-3.5 text-solar-amber" />
                    </button>

                    <a
                      href={`https://wa.me/923202200884?text=${encodeURIComponent(
                        pkg.whatsappMessage || `Hello Dream Solar Energy, I want details and quotation for the ${pkg.name}.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold text-xs py-2 px-3 rounded-xl transition-colors cursor-pointer"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>WhatsApp Quote</span>
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
