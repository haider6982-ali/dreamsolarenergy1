import React from "react";
import HeroScene from "@/components/scenes/HeroScene";
import HomeTrustBadges from "@/components/sections/HomeTrustBadges";
import SolarSolutionsSection from "@/components/sections/SolarSolutionsSection";
import YieldSimulatorScene from "@/components/scenes/YieldSimulatorScene";
import StandardsScene from "@/components/scenes/StandardsScene";
import HomeBlogPreview from "@/components/sections/HomeBlogPreview";
import ConversionScene from "@/components/scenes/ConversionScene";

export default function HomePage() {
  return (
    <div className="flex flex-col w-full">
      {/* 1. High-Impact Solar Company Hero */}
      <HeroScene />

      {/* 2. Authority & Certifications Trust Bar */}
      <HomeTrustBadges />

      {/* 3. Core Solutions: Residential, Commercial & Agricultural Solar Tubewells */}
      <SolarSolutionsSection />

      {/* 4. Interactive ROI & Solar Savings Calculator */}
      <YieldSimulatorScene />

      {/* 5. Engineering Precision & Quality Guarantees */}
      <StandardsScene />

      {/* 6. Solar Knowledge Base & Educational Articles */}
      <HomeBlogPreview />

      {/* 7. Direct Consultation & Free Survey CTA */}
      <ConversionScene />
    </div>
  );
}
