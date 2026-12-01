import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Home, Building2, Sprout, CheckCircle2 } from "lucide-react";

export default function SolarSolutionsSection() {
  const solutions = [
    {
      title: "Residential Solar Systems",
      subtitle: "3 kW to 15 kW Turnkey Rooftop",
      description:
        "Protect your home from surging WAPDA electricity tariffs. Enjoy 24/7 uninterrupted power with hybrid battery backup and zero electricity bills via MEPCO Net-Metering.",
      image: "/images/residential-solar.jpg",
      icon: Home,
      features: [
        "Run 1–4 Inverter ACs without tripping",
        "Export extra units to MEPCO (Green Meter)",
        "Lithium LiFePO4 or Tubular battery backup",
        "25-Year performance panel warranty",
      ],
      link: "/services#residential",
      badge: "Most Popular in Punjab",
    },
    {
      title: "Commercial & Industrial Solar",
      subtitle: "20 kW to 250 kW+ Grid-Tied",
      description:
        "Slash operational overhead for factories, plazas, hospitals, and schools. Rapid payback period under 2.5 years with commercial net-metering and maximum daytime yield.",
      image: "/images/commercial-solar.jpg",
      icon: Building2,
      features: [
        "Cut commercial peak electricity bills by up to 85%",
        "Three-phase industrial grid-tied inverters",
        "Heavy-duty galvanized L2/L3 steel framing",
        "AEDB & MEPCO documentation support",
      ],
      link: "/services#commercial",
      badge: "High ROI Solution",
    },
    {
      title: "Agricultural Solar Tubewells",
      subtitle: "10 HP to 50 HP Solar VFD Pumping",
      description:
        "Eliminate diesel fuel costs forever. Run heavy water turbines and submersible pumps directly from sunlight from morning to evening with soft-start VFD controllers.",
      image: "/images/agricultural-tubewell.jpg",
      icon: Sprout,
      features: [
        "100% free irrigation without diesel or grid",
        "High-voltage solar VFD with AC/DC auto switch",
        "Ground-mounted reinforced concrete structures",
        "Operates 8 to 10 hours daily on sun",
      ],
      link: "/services#agricultural",
      badge: "Zero Diesel Cost",
    },
  ];

  return (
    <section id="solutions" className="py-16 sm:py-24 bg-white border-b border-solar-navy/10 relative overflow-hidden scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center space-y-4 mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-solar-amber/15 border border-solar-amber/30 text-solar-deep text-xs font-bold uppercase tracking-wider">
            <span>Tailored Energy Solutions</span>
          </div>
          <h2 className="font-display font-black text-3xl sm:text-4xl lg:text-5xl text-solar-navy tracking-tight">
            Engineered Solar Systems for Homes, Businesses & Farms
          </h2>
          <p className="text-sm sm:text-base text-solar-muted leading-relaxed">
            Dream Solar Energy delivers customized turnkey solar installations designed specifically for the climate, grid reliability, and power demands of Vehari and South Punjab.
          </p>
        </div>

        {/* 3 Pillars Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {solutions.map((sol, index) => {
            const Icon = sol.icon;
            return (
              <div
                key={index}
                className="group flex flex-col bg-solar-alabaster/60 rounded-3xl border border-solar-navy/10 overflow-hidden hover:border-solar-amber/40 hover:shadow-xl transition-all duration-300"
              >
                {/* Visual Header */}
                <div className="relative h-56 w-full overflow-hidden">
                  <Image
                    src={sol.image}
                    alt={sol.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-solar-deep/80 via-solar-deep/20 to-transparent" />
                  
                  {/* Badge */}
                  <div className="absolute top-4 left-4">
                    <span className="inline-block bg-solar-amber text-solar-deep text-[11px] font-black px-3 py-1 rounded-full shadow-sm">
                      {sol.badge}
                    </span>
                  </div>

                  {/* Icon & Title Overlay */}
                  <div className="absolute bottom-4 left-4 right-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/95 text-solar-navy flex items-center justify-center shrink-0 shadow-sm">
                      <Icon className="w-5 h-5 text-solar-amber" />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-lg text-white leading-tight">
                        {sol.title}
                      </h3>
                      <p className="text-[11px] text-white/80 font-medium">
                        {sol.subtitle}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between space-y-6">
                  <p className="text-xs sm:text-sm text-solar-muted leading-relaxed">
                    {sol.description}
                  </p>

                  <div className="space-y-2.5 pt-2 border-t border-solar-navy/10">
                    {sol.features.map((feat, fIdx) => (
                      <div key={fIdx} className="flex items-start gap-2 text-xs text-solar-navy">
                        <CheckCircle2 className="w-4 h-4 text-solar-emerald shrink-0 mt-0.5" />
                        <span className="font-medium">{feat}</span>
                      </div>
                    ))}
                  </div>

                  <Link
                    href={sol.link}
                    className="inline-flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl bg-solar-navy hover:bg-solar-deep text-white font-display font-bold text-xs tracking-wide shadow-sm hover:shadow-md transition-all cursor-pointer group-hover:bg-solar-deep"
                  >
                    <span>View System Packages</span>
                    <ArrowRight className="w-4 h-4 text-solar-amber group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
