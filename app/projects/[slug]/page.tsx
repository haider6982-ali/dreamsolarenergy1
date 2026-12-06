import React from "react";
import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  MapPin,
  Zap,
  Calendar,
  CheckCircle2,
  ArrowLeft,
  MessageSquare,
  Cpu,
  UserCheck,
  Video,
} from "lucide-react";
import { fetchProjectBySlug } from "@/lib/data/projects";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await fetchProjectBySlug(slug);

  if (!project) {
    return { title: "Project Not Found | Dream Solar Energy" };
  }

  return {
    title: `${project.title} | Dream Solar Energy`,
    description: project.summary,
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await fetchProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  return (
    <div className="bg-solar-alabaster min-h-screen py-10 sm:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between">
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 text-xs font-bold text-solar-navy hover:text-solar-amber transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Installations</span>
          </Link>

          <span className="text-xs font-semibold text-solar-muted uppercase tracking-wider">
            {project.systemType} Solar
          </span>
        </div>

        {/* Project Header */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 bg-solar-amber text-solar-deep text-xs font-black px-3.5 py-1 rounded-full shadow-2xs">
              <Zap className="w-3.5 h-3.5 fill-current" />
              <span>{project.systemSize}</span>
            </span>

            <span className="inline-flex items-center gap-1.5 bg-solar-navy/10 text-solar-navy text-xs font-bold px-3 py-1 rounded-full">
              <MapPin className="w-3.5 h-3.5 text-solar-amber" />
              <span>{project.location}</span>
            </span>

            {project.completionDate && (
              <span className="inline-flex items-center gap-1.5 bg-white border border-solar-navy/10 text-solar-muted text-xs font-medium px-3 py-1 rounded-full">
                <Calendar className="w-3.5 h-3.5" />
                <span>Completed: {project.completionDate}</span>
              </span>
            )}
          </div>

          <h1 className="font-display font-black text-2xl sm:text-4xl text-solar-navy tracking-tight leading-tight">
            {project.title}
          </h1>

          <p className="text-sm sm:text-base text-solar-muted leading-relaxed max-w-3xl">
            {project.summary}
          </p>
        </div>

        {/* Media Frame & Hardware Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Visual */}
          <div className="lg:col-span-7 space-y-5">
            <div className="relative aspect-16/10 w-full rounded-3xl overflow-hidden bg-solar-navy/5 border border-solar-navy/10 shadow-lg">
              <Image
                src={project.coverImage}
                alt={project.title}
                fill
                priority
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 700px"
              />
            </div>

            {project.videoUrl && (
              <div className="bg-white p-3 sm:p-4 rounded-3xl border border-solar-navy/10 shadow-md space-y-2.5">
                <div className="flex items-center justify-between px-1">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-solar-navy">
                    <Video className="w-4 h-4 text-solar-amber" />
                    <span>Installation Walkthrough Video</span>
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-solar-amber bg-solar-amber/10 px-2.5 py-0.5 rounded-full">
                    1.25x Speed
                  </span>
                </div>
                <div className="relative aspect-16/9 w-full rounded-2xl overflow-hidden bg-black">
                  <video
                    src={project.videoUrl}
                    poster={project.coverImage}
                    controls
                    playsInline
                    preload="metadata"
                    className="w-full h-full object-contain"
                  />
                </div>
              </div>
            )}

            {project.gallery && project.gallery.length > 1 && (
              <div className="grid grid-cols-3 gap-3">
                {project.gallery.map((img, idx) => (
                  <div
                    key={idx}
                    className="relative aspect-4/3 rounded-2xl overflow-hidden bg-solar-navy/5 border border-solar-navy/10"
                  >
                    <Image
                      src={img}
                      alt={`Installation angle ${idx + 1}`}
                      fill
                      className="object-cover"
                      sizes="200px"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Technical Specs & Metadata */}
          <div className="lg:col-span-5 space-y-6">
            {/* Specs Card */}
            <div className="bg-white p-6 rounded-3xl border border-solar-navy/10 shadow-sm space-y-5">
              <h3 className="font-display font-bold text-base text-solar-navy flex items-center gap-2">
                <Cpu className="w-4 h-4 text-solar-amber" />
                <span>Installed Hardware Specs</span>
              </h3>

              <div className="space-y-2.5">
                {project.hardwareSpecs.map((spec, i) => (
                  <div key={i} className="flex items-start gap-2.5 text-xs text-solar-navy">
                    <CheckCircle2 className="w-4 h-4 text-solar-emerald shrink-0 mt-0.5" />
                    <span className="leading-relaxed font-medium">{spec}</span>
                  </div>
                ))}
              </div>

              {project.clientName && (
                <div className="pt-4 border-t border-solar-navy/10 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-solar-navy/5 flex items-center justify-center text-solar-navy">
                    <UserCheck className="w-5 h-5 text-solar-amber" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-solar-muted block">
                      Client / Organization
                    </span>
                    <strong className="text-xs text-solar-navy font-bold">
                      {project.clientName}
                    </strong>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Action Card */}
            <div className="bg-solar-deep text-white p-6 rounded-3xl space-y-4 shadow-md">
              <h4 className="font-display font-bold text-base text-white">
                Need a Similar System?
              </h4>
              <p className="text-xs text-white/70 leading-relaxed">
                Our certified solar engineers can conduct a free roof survey and calculate your exact generation potential.
              </p>

              <a
                href={`https://wa.me/923202200884?text=${encodeURIComponent(
                  `Hello Dream Solar Energy, I saw your installation project: ${project.title}. I want a similar solar system quote for my property.`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold text-xs py-3 rounded-xl transition-all shadow-sm"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Inquire on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>

        {/* Detailed Narrative */}
        <div className="bg-white p-8 rounded-3xl border border-solar-navy/10 space-y-4">
          <h2 className="font-display font-black text-xl text-solar-navy">
            Technical Execution & Engineering Outcome
          </h2>
          <div className="prose prose-sm text-solar-muted max-w-none leading-relaxed font-sans">
            <p>{project.description}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
