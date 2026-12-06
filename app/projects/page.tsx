import React from "react";
import { Metadata } from "next";
import Link from "next/link";
import { Zap, MessageSquare } from "lucide-react";
import PageHero from "@/components/ui/PageHero";
import ProjectsFilterable from "@/components/sections/ProjectsFilterable";
import { fetchProjects } from "@/lib/data/projects";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Our Projects & Solar Portfolio | Dream Solar Energy",
  description:
    "Explore our portfolio of verified solar installations in Vehari, Burewala, Multan, and South Punjab: residential hybrid rooftops, commercial plazas, and solar tubewells.",
};

export default async function ProjectsPage() {
  const projects = await fetchProjects();

  return (
    <div className="bg-solar-alabaster min-h-screen">
      {/* Page Hero */}
      <PageHero
        variant="architectural"
        crumb="Our Projects"
        eyebrow="Proven Engineering Deployments"
        title="Our Projects Across"
        accent="South Punjab"
        description={
          <p>
            Browse our documented field deployments. Every residential rooftop, commercial shopping mall, and agricultural solar tube well is engineered with Tier-1 bifacial panels, certified inverters, and MEPCO Net-Metering compliance.
          </p>
        }
        visualTone="navy"
        visualKicker="Verified Track Record"
        visualBody="Over 500+ kW installed capacity across Vehari, Burewala & Multan"
        photoSrc="/images/residential-solar.jpg"
        photoAlt="Commercial and residential solar rooftop systems"
        stats={[
          { value: "500+ kW", label: "Installed Capacity" },
          { value: "100%", label: "MEPCO Compliant" },
        ]}
        actions={
          <>
            <a
              href="https://wa.me/923202200884?text=Hello%20Dream%20Solar%2C%20I%20want%20to%20view%20your%20completed%20solar%20projects%20and%20discuss%20my%20site."
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-display font-semibold text-xs sm:text-sm px-6 py-3.5 rounded-xl shadow-md transition-all cursor-pointer"
            >
              <MessageSquare className="w-4 h-4" />
              <span>WhatsApp Our Engineers</span>
            </a>
            <Link
              href="/services#packages"
              className="inline-flex items-center justify-center gap-2 bg-solar-deep hover:bg-solar-navy text-white font-display font-semibold text-xs sm:text-sm px-6 py-3.5 rounded-xl shadow-md transition-all"
            >
              <Zap className="w-4 h-4 text-solar-amber" />
              <span>View Turnkey Packages</span>
            </Link>
          </>
        }
      />

      {/* Main Filterable Projects Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <ProjectsFilterable initialProjects={projects} />
      </section>
    </div>
  );
}
