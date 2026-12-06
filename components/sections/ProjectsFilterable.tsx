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
  Play,
  ImageIcon,
  Layers,
} from "lucide-react";
import { ProjectItem } from "@/content/projects";

interface Props {
  initialProjects: ProjectItem[];
}

function ProjectCard({ proj }: { proj: ProjectItem }) {
  const [showVideo, setShowVideo] = useState(false);

  return (
    <div className="group bg-white rounded-3xl border border-solar-navy/10 overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between">
      <div>
        {/* Media Frame (Photo + Optional Video) */}
        <div className="relative h-64 w-full overflow-hidden bg-solar-navy/5">
          {showVideo && proj.videoUrl ? (
            <video
              src={proj.videoUrl}
              poster={
                proj.slug === "8kw-residential-solar-solis-vehari-city"
                  ? "/images/projects/solis-8kw-vehari-video-thumb.jpg"
                  : proj.coverImage
              }
              controls
              autoPlay
              playsInline
              preload="metadata"
              className="w-full h-full object-cover bg-black"
            />
          ) : (
            <>
              <Image
                src={proj.coverImage}
                alt={proj.title}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-500"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-solar-deep/85 via-solar-deep/20 to-transparent pointer-events-none" />
            </>
          )}

          {/* Capacity badge */}
          {!showVideo && (
            <div className="absolute top-4 left-4 pointer-events-none">
              <span className="inline-flex items-center gap-1.5 bg-solar-amber text-solar-deep text-xs font-black px-3.5 py-1 rounded-full shadow-sm">
                <Zap className="w-3.5 h-3.5 fill-current" />
                <span>{proj.systemSize}</span>
              </span>
            </div>
          )}

          {/* Photo / Video Switcher */}
          {proj.videoUrl && (
            <button
              type="button"
              onClick={() => setShowVideo((v) => !v)}
              className="absolute top-4 right-4 z-10 inline-flex items-center gap-1.5 bg-solar-deep/90 hover:bg-solar-navy text-white text-[11px] font-bold px-3 py-1.5 rounded-full border border-white/20 backdrop-blur-md shadow-md cursor-pointer"
              aria-label={showVideo ? "Show installation photo" : "Play installation video"}
            >
              {showVideo ? (
                <>
                  <ImageIcon className="w-3.5 h-3.5 text-solar-amber" />
                  <span>Photo</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 text-solar-amber fill-current" />
                  <span>Play Video</span>
                </>
              )}
            </button>
          )}

          {/* Location */}
          {!showVideo && (
            <div className="absolute bottom-3 left-4 right-4 flex items-center gap-1.5 text-white/95 text-xs font-semibold pointer-events-none">
              <MapPin className="w-3.5 h-3.5 text-solar-amber shrink-0" />
              <span className="truncate">{proj.location}</span>
            </div>
          )}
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
            {proj.hardwareSpecs.slice(0, 3).map((hw, i) => (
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
  );
}

export default function ProjectsFilterable({ initialProjects }: Props) {
  if (initialProjects.length === 0) {
    return (
      <div className="bg-white rounded-3xl border border-dashed border-solar-navy/20 p-14 text-center space-y-3">
        <Layers className="w-10 h-10 text-solar-muted mx-auto stroke-1" />
        <h3 className="font-display font-bold text-lg text-solar-navy">
          No projects published yet
        </h3>
        <p className="text-xs text-solar-muted max-w-md mx-auto">
          New solar installations from our field engineering team will appear here shortly.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {initialProjects.map((proj) => (
        <ProjectCard key={proj.id} proj={proj} />
      ))}
    </div>
  );
}
