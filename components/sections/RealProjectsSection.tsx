import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MapPin, Zap, Calendar, ShieldCheck } from "lucide-react";
import { fetchProjects } from "@/lib/data/projects";

export default async function RealProjectsSection() {
  const allProjects = await fetchProjects();
  const featured = allProjects.slice(0, 3);
  if (featured.length === 0) return null;

  return (
    <section className="py-20 sm:py-28 bg-solar-alabaster relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-solar-emerald/15 border border-solar-emerald/30 text-solar-emerald text-xs font-bold uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Proven Track Record</span>
            </div>
            <h2 className="font-display font-black text-3xl sm:text-4xl lg:text-5xl text-solar-navy tracking-tight">
              Our Projects Across Punjab
            </h2>
            <p className="text-xs sm:text-sm text-solar-muted leading-relaxed">
              Explore recent residential rooftops, commercial shopping plazas, and agricultural solar tube wells executed by our certified engineering team.
            </p>
          </div>

          <Link
            href="/projects"
            className="inline-flex items-center gap-2 bg-solar-navy hover:bg-solar-deep text-white font-display font-bold text-xs sm:text-sm px-5 py-3 rounded-xl transition-all self-start md:self-auto shrink-0 shadow-sm"
          >
            <span>View All Projects</span>
            <ArrowRight className="w-4 h-4 text-solar-amber" />
          </Link>
        </div>

        {/* Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {featured.map((proj) => (
            <div
              key={proj.id}
              className="group bg-white rounded-3xl border border-solar-navy/10 overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col"
            >
              {/* Image Frame */}
              <div className="relative h-60 w-full overflow-hidden bg-solar-navy/5">
                <Image
                  src={proj.coverImage}
                  alt={proj.title}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-solar-deep/80 via-transparent to-transparent opacity-80" />

                {/* Capacity badge */}
                <div className="absolute top-4 left-4">
                  <span className="inline-flex items-center gap-1.5 bg-solar-amber text-solar-deep text-xs font-black px-3 py-1 rounded-full shadow-sm">
                    <Zap className="w-3.5 h-3.5 fill-current" />
                    <span>{proj.systemSize}</span>
                  </span>
                </div>

                {/* Location */}
                <div className="absolute bottom-3 left-4 right-4 flex items-center gap-1.5 text-white/90 text-xs font-semibold">
                  <MapPin className="w-3.5 h-3.5 text-solar-amber shrink-0" />
                  <span className="truncate">{proj.location}</span>
                </div>
              </div>

              {/* Details */}
              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-solar-muted">
                    <span className="uppercase font-bold tracking-wider text-solar-amber">
                      {proj.systemType}
                    </span>
                    {proj.completionDate && (
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        <span>{proj.completionDate}</span>
                      </span>
                    )}
                  </div>

                  <h3 className="font-display font-bold text-base sm:text-lg text-solar-navy line-clamp-2 leading-snug group-hover:text-solar-amber transition-colors">
                    {proj.title}
                  </h3>

                  <p className="text-xs text-solar-muted line-clamp-2 leading-relaxed">
                    {proj.summary}
                  </p>
                </div>

                <div className="pt-4 border-t border-solar-navy/10 flex items-center justify-between text-xs">
                  <span className="text-[11px] text-solar-muted font-medium">
                    {proj.clientName ? `Client: ${proj.clientName}` : "Verified Installation"}
                  </span>
                  <Link
                    href={`/projects/${proj.slug}`}
                    className="font-bold text-solar-navy group-hover:text-solar-amber inline-flex items-center gap-1 text-xs"
                  >
                    <span>Read Details</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
