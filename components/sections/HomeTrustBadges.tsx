import React from "react";
import { ShieldCheck, Award, Wrench, Zap, CheckCircle2 } from "lucide-react";

export default function HomeTrustBadges() {
  const badges = [
    {
      icon: Award,
      title: "MEPCO Net-Metering",
      desc: "Authorized green meter documentation & licensing support",
    },
    {
      icon: Zap,
      title: "Tier-1 Solar Panels",
      desc: "Bloomberg NEF certified N-Type & Bifacial modules",
    },
    {
      icon: ShieldCheck,
      title: "25-Year Warranty",
      desc: "Official brand warranty with guaranteed power degradation",
    },
    {
      icon: Wrench,
      title: "Turnkey Installation",
      desc: "Heavy galvanized framing, earthing pits & surge protection",
    },
  ];

  return (
    <div className="bg-solar-deep text-white py-10 border-y border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {badges.map((b, i) => {
            const Icon = b.icon;
            return (
              <div key={i} className="flex items-start gap-4 p-2">
                <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center shrink-0 border border-white/10">
                  <Icon className="w-6 h-6 text-solar-amber" />
                </div>
                <div>
                  <h4 className="font-display font-bold text-sm text-white flex items-center gap-1.5">
                    <span>{b.title}</span>
                    <CheckCircle2 className="w-3.5 h-3.5 text-solar-emerald inline" />
                  </h4>
                  <p className="text-xs text-white/60 mt-1 leading-relaxed">
                    {b.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
