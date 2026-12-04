"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";

type Stat = { value: string; label: string };

export default function PageHero({
  crumb,
  eyebrow,
  title,
  accent,
  description,
  actions,
  variant = "architectural",
  photoSrc,
  photoAlt,
  photoPosition,
  stats,
}: {
  crumb: string;
  eyebrow: React.ReactNode;
  title: string;
  accent: string;
  description: React.ReactNode;
  actions?: React.ReactNode;
  variant?: "architectural" | "dark" | "editorial" | "split";
  visualTone?: "navy" | "light";
  visualKicker?: string;
  visualBody?: string;
  photoSrc?: string;
  photoAlt?: string;
  photoPosition?: string;
  stats?: Stat[];
}) {
  // Variant 1: Deep Engineering Banner (e.g. Services & Turnkey Packages)
  if (variant === "dark") {
    return (
      <section className="pt-28 pb-14 sm:pt-32 sm:pb-16 px-5 sm:px-6 lg:px-8 border-b border-white/10 relative overflow-hidden"
        style={{ background: "linear-gradient(135deg, #0a1628 0%, #0f2347 45%, #1a3a6b 100%)" }}
      >
        {/* Animated dot grid */}
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.8) 1px, transparent 0)",
            backgroundSize: "28px 28px",
          }}
        />
        {/* Amber glow top-right */}
        <div className="absolute -top-24 right-0 w-[500px] h-[500px] bg-solar-amber/20 rounded-full blur-3xl pointer-events-none" />
        {/* Subtle bottom emerald glow */}
        <div className="absolute bottom-0 left-1/4 w-96 h-48 bg-emerald-500/8 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="flex items-center gap-2 text-xs font-medium text-white/55 mb-5">
            <Link href="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-solar-amber font-semibold">{crumb}</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
            <div className="lg:col-span-8 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-bold tracking-wider uppercase text-solar-amber">
                <span className="w-6 h-0.5 bg-solar-amber rounded-full" />
                <span>{eyebrow}</span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-display font-black text-white leading-[1.1] tracking-tight">
                {title} <span className="text-solar-amber">{accent}</span>
              </h1>
              <div className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-2xl font-sans [&_strong]:text-white">
                {description}
              </div>
            </div>

            {stats && stats.length > 0 && (
              <div className="lg:col-span-4 grid grid-cols-3 lg:grid-cols-1 gap-2 sm:gap-3">
                {stats.map((s) => (
                  <div
                    key={s.label}
                    className="bg-white/5 border border-white/10 rounded-2xl px-2.5 py-3 sm:px-4 sm:py-3.5 flex flex-col items-center text-center lg:flex-row lg:items-baseline lg:justify-between lg:text-left gap-1 lg:gap-3 backdrop-blur-xs min-w-0"
                  >
                    <span className="font-display font-black text-base sm:text-xl text-solar-amber whitespace-nowrap">
                      {s.value}
                    </span>
                    <span className="text-[10px] sm:text-[11px] uppercase tracking-wide text-slate-300 font-semibold leading-tight lg:text-right">
                      {s.label}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {actions && (
            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 mt-7 pt-6 border-t border-white/10">
              {actions}
            </div>
          )}
        </div>
      </section>
    );
  }

  // Variant 2: Clean Editorial Knowledge Header (e.g. Blog)
  if (variant === "editorial") {
    return (
      <section className="pt-28 pb-12 sm:pt-32 sm:pb-14 px-5 sm:px-6 lg:px-8 border-b border-solar-border relative overflow-hidden"
        style={{ background: "linear-gradient(135deg, #fdfaf4 0%, #fff9ed 50%, #fdf6e3 100%)" }}
      >
        {/* Warm honeycomb pattern */}
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: "radial-gradient(circle at 2px 2px, #d97706 1.5px, transparent 0)",
            backgroundSize: "32px 32px",
          }}
        />
        {/* Amber right-glow */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-solar-amber/15 rounded-full blur-3xl pointer-events-none" />
        {/* Thin top amber line accent */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-solar-amber via-solar-gold to-transparent" />
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-2 text-xs font-medium text-solar-muted mb-5">
            <Link href="/" className="hover:text-solar-navy transition-colors">
              Home
            </Link>
            <span className="text-solar-border">/</span>
            <span className="text-solar-navy font-semibold">{crumb}</span>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="max-w-3xl space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-bold tracking-wider uppercase text-solar-amber">
                <span className="w-5 h-0.5 bg-solar-amber rounded-full" />
                <span>{eyebrow}</span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-display font-black text-solar-navy leading-[1.12] tracking-tight">
                {title} <span className="text-solar-amber">{accent}</span>
              </h1>
              <div className="text-solar-muted text-sm sm:text-base leading-relaxed max-w-2xl font-sans">
                {description}
              </div>
            </div>

            <div className="flex flex-col items-start lg:items-end gap-4 shrink-0">
              {stats && stats.length > 0 && (
                <div className="flex items-center gap-6">
                  {stats.map((s) => (
                    <div key={s.label} className="text-left lg:text-right">
                      <p className="font-display font-black text-2xl text-solar-navy">
                        {s.value}
                      </p>
                      <p className="text-[11px] uppercase tracking-wider text-solar-muted font-semibold">
                        {s.label}
                      </p>
                    </div>
                  ))}
                </div>
              )}
              {actions && <div className="flex flex-wrap gap-2.5">{actions}</div>}
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Variant 3: Crisp Architectural Header (e.g. Projects, Calculator, Contact)
  if (variant === "architectural") {
    return (
      <section
        className="pt-28 pb-12 sm:pt-32 sm:pb-14 px-5 sm:px-6 lg:px-8 border-b border-solar-border relative overflow-hidden"
        style={{ background: "linear-gradient(135deg, #f0f7ff 0%, #e8f4fd 50%, #f5f9ff 100%)" }}
      >
        {/* Subtle grid lines */}
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage: "linear-gradient(#1e3a5f 1px, transparent 1px), linear-gradient(to right, #1e3a5f 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
        {/* Navy glow top-right */}
        <div className="absolute -top-20 right-0 w-96 h-96 bg-solar-navy/8 rounded-full blur-3xl pointer-events-none" />
        {/* Amber accent bottom-left */}
        <div className="absolute bottom-0 left-0 w-72 h-36 bg-solar-amber/10 rounded-full blur-3xl pointer-events-none" />
        {/* Top accent bar */}
        <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-solar-amber/60 via-solar-navy/30 to-transparent" />
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="flex items-center gap-2 text-xs font-medium text-solar-muted mb-5">
            <Link href="/" className="hover:text-solar-navy transition-colors">
              Home
            </Link>
            <span className="text-solar-border">/</span>
            <span className="text-solar-navy font-semibold">{crumb}</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-bold tracking-wider uppercase text-solar-amber">
                <span className="w-6 h-0.5 bg-solar-amber rounded-full" />
                <span>{eyebrow}</span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-display font-black text-solar-navy leading-[1.12] tracking-tight">
                {title} <span className="text-solar-amber">{accent}</span>
              </h1>
              <div className="text-solar-muted text-sm sm:text-base leading-relaxed max-w-2xl font-sans">
                {description}
              </div>

              {actions && (
                <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-2">
                  {actions}
                </div>
              )}
            </div>

            {stats && stats.length > 0 && (
              <div className="lg:col-span-4 grid grid-cols-2 gap-3">
                {stats.map((s) => (
                  <div
                    key={s.label}
                    className="bg-white border border-solar-border rounded-2xl p-3.5 sm:p-4 shadow-2xs min-w-0"
                  >
                    <p className="text-xl sm:text-2xl font-display font-black text-solar-navy">
                      {s.value}
                    </p>
                    <p className="text-[10px] sm:text-[11px] uppercase tracking-wider text-solar-muted font-semibold mt-1 leading-tight">
                      {s.label}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  // Variant 4: Refined Clean Split with unobstructed photo (e.g. About)
  return (
    <section
      className="pt-28 pb-14 sm:pt-32 sm:pb-16 px-5 sm:px-6 lg:px-8 border-b border-solar-border relative overflow-hidden"
      style={{ background: "linear-gradient(135deg, #f8fafc 0%, #eef2f7 60%, #f4f7fb 100%)" }}
    >
      {/* Subtle radial glow */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-solar-amber/8 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-solar-navy/5 rounded-full blur-3xl pointer-events-none" />
      {/* Top amber accent */}
      <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-solar-amber/50 via-solar-navy/20 to-transparent" />
      <div className="max-w-7xl mx-auto relative z-10">
        <div className="flex items-center gap-2 text-xs font-medium text-solar-muted mb-5">
          <Link href="/" className="hover:text-solar-navy transition-colors">
            Home
          </Link>
          <span className="text-solar-border">/</span>
          <span className="text-solar-navy font-semibold">{crumb}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 text-xs font-bold tracking-wider uppercase text-solar-amber">
              <span className="w-6 h-0.5 bg-solar-amber rounded-full" />
              <span>{eyebrow}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-display font-black text-solar-navy leading-[1.12] tracking-tight">
              {title} <span className="text-solar-amber">{accent}</span>
            </h1>

            <div className="text-solar-muted text-sm sm:text-base leading-relaxed max-w-xl font-sans">
              {description}
            </div>

            {stats && stats.length > 0 && (
              <div className="flex flex-wrap gap-6 pt-2 border-t border-solar-border/80">
                {stats.map((s) => (
                  <div key={s.label}>
                    <p className="text-xl sm:text-2xl font-display font-black text-solar-navy">
                      {s.value}
                    </p>
                    <p className="text-[11px] uppercase tracking-wider text-solar-muted font-semibold">
                      {s.label}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {actions && (
              <div className="flex flex-wrap items-center gap-3 pt-1">
                {actions}
              </div>
            )}
          </div>

          {photoSrc && (
            <div className="lg:col-span-5">
              <div className="relative w-full aspect-[4/3] rounded-3xl overflow-hidden border border-solar-border shadow-md">
                <Image
                  src={photoSrc}
                  alt={photoAlt || "Dream Solar Energy"}
                  fill
                  className="object-cover"
                  style={{ objectPosition: photoPosition || "center" }}
                  sizes="(max-width: 1024px) 100vw, 480px"
                  priority
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
