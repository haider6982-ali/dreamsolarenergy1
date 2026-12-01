import React from "react";
import { Metadata } from "next";
import Link from "next/link";
import { MessageSquare, Zap } from "lucide-react";
import PageHero from "@/components/ui/PageHero";
import BlogListFilterable from "@/components/sections/BlogListFilterable";
import { fetchBlogs } from "@/lib/data/blogs";

export const metadata: Metadata = {
  title: "Solar Guides, MEPCO Net Metering & Energy Insights | Dream Solar Energy",
  description:
    "Authoritative guides on MEPCO green net metering regulations, solar tubewell payback analyses, and hybrid solar inverter reviews in Pakistan.",
};

export default async function BlogIndexPage() {
  const blogs = await fetchBlogs();

  return (
    <div className="bg-solar-alabaster min-h-screen">
      {/* Page Hero */}
      <PageHero
        variant="editorial"
        crumb="Blog & Solar Knowledge Base"
        eyebrow="Educational Guides & Solar Policies"
        title="Solar Knowledge, Policy Updates &"
        accent="Consumer Guides"
        description={
          <p>
            Learn how MEPCO Green Net-Metering works, calculate return on investment for agricultural tube wells, and make informed hardware decisions for your home and business.
          </p>
        }
        visualTone="navy"
        visualKicker="Technical Advisory"
        visualBody="Authored by certified Pakistani solar engineers & renewable specialists"
        photoSrc="/images/smart-hybrid-inverter.jpg"
        photoAlt="Solar engineering guides and inverter technology"
        stats={[
          { value: `${blogs.length}+`, label: "Published Guides" },
          { value: "Free", label: "Consultation" },
        ]}
        actions={
          <>
            <a
              href="https://wa.me/923202200884?text=Hello%20Dream%20Solar%2C%20I%20have%20a%20technical%20question%20regarding%20solar%20installation."
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-display font-semibold text-xs sm:text-sm px-6 py-3.5 rounded-xl shadow-md transition-all cursor-pointer"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Ask Engineer on WhatsApp</span>
            </a>
            <Link
              href="/services#packages"
              className="inline-flex items-center justify-center gap-2 bg-solar-deep hover:bg-solar-navy text-white font-display font-semibold text-xs sm:text-sm px-6 py-3.5 rounded-xl shadow-md transition-all"
            >
              <Zap className="w-4 h-4 text-solar-amber" />
              <span>Explore Turnkey Packages</span>
            </Link>
          </>
        }
      />

      {/* Main Articles Content */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <BlogListFilterable initialBlogs={blogs} />
      </section>
    </div>
  );
}
