"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  MapPin,
  Zap,
  Calendar,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { ProjectItem } from "@/content/projects";

interface Props {
  initialProjects: ProjectItem[];
}

export default function ProjectsFilterable({ initialProjects }: Props) {
  const [filter, setFilter] = useState<string>("all");

  const filtered =
    filter === "all"
      ? initialProjects
      : initialProjects.filter((p) => p.systemType === filter);

  const categories = [
    { label: "All Installations", val: "all" },
    { label: "Residential Rooftop", val: "residential" },
    { label: "Commercial Plazas", val: "commercial" },
    { label: "Agricultural Tubewells", val: "agricultural" },
  ];

  return (
    <div className="space-y-10">
      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {categories.map((cat) => (
          <button
            key={cat.val}
            onClick={() => setFilter(cat.val)}
            className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-display font-bold transition-all cursor-pointer ${
              filter === cat.val
                ? "bg-solar-navy text-white shadow-sm"
                : "bg-white text-solar-navy border border-solar-navy/10 hover:border-solar-navy/30"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filtered.map((proj) => (
          <div
            key={proj.id}
            className="group bg-white rounded-3xl border border-solar-navy/10 overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
          >
            <div>
              {/* Image Frame */}
              <div className="relative h-64 w-full overflow-hidden bg-solar-navy/5">
                <Image
                  src={proj.coverImage}
                  alt={proj.title}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-solar-deep/85 via-solar-deep/20 to-transparent" />

                {/* Capacity badge */}
                <div className="absolute top-4 left-4">
                  <span className="inline-flex items-center gap-1.5 bg-solar-amber text-solar-deep text-xs font-black px-3.5 py-1 rounded-full shadow-sm">
                    <Zap className="w-3.5 h-3.5 fill-current" />
                    <span>{proj.systemSize}</span>
                  </span>
                </div>

                {/* Location */}
                <div className="absolute bottom-3 left-4 right-4 flex items-center gap-1.5 text-white/95 text-xs font-semibold">
                  <MapPin className="w-3.5 h-3.5 text-solar-amber shrink-0" />
                  <span className="truncate">{proj.location}</span>
                </div>
              </div>

              {/* Content */}
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between text-[11px] text-solar-muted">
                  <span className="uppercase font-bold tracking-wider text-solar-amber">
                    {proj.systemType} Solar
                  </span>
                  {proj.completionDate && (
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      <span>{proj.completionDate}</span>
                    </span>
                  )}
                </div>

                <h3 className="font-display font-bold text-lg text-solar-navy group-hover:text-solar-amber transition-colors line-clamp-2 leading-snug">
                  <Link href={`/projects/${proj.slug}`}>
                    {proj.title}
                  </Link>
                </h3>

                <p className="text-xs text-solar-muted line-clamp-2 leading-relaxed">
                  {proj.summary}
                </p>

                {/* Hardware specs preview */}
                <div className="space-y-1.5 pt-2 border-t border-solar-navy/5">
                  {proj.hardwareSpecs.slice(0, 2).map((hw, i) => (
                    <div key={i} className="flex items-start gap-1.5 text-[11px] text-solar-navy/80">
                      <CheckCircle2 className="w-3.5 h-3.5 text-solar-emerald shrink-0 mt-0.5" />
                      <span className="line-clamp-1">{hw}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Card Footer */}
            <div className="p-6 pt-0 border-t border-solar-navy/5 mt-4">
              <div className="flex items-center justify-between pt-3">
                <span className="text-[11px] text-solar-muted">
                  {proj.clientName ? `Client: ${proj.clientName}` : "Verified Field Deploy"}
                </span>
                <Link
                  href={`/projects/${proj.slug}`}
                  className="inline-flex items-center gap-1 text-xs font-bold text-solar-navy hover:text-solar-amber transition-colors"
                >
                  <span>Project Specs</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
