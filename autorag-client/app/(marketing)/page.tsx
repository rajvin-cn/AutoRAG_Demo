"use client";

import { useState } from "react";
import { Navbar } from "@/components/marketing/Navbar";
import { HeroSection } from "@/components/marketing/HeroSection";
import { ArchitectureSection } from "@/components/marketing/ArchitectureSection";
import { AgentsSection } from "@/components/marketing/AgentsSection";
import { FeaturesSection } from "@/components/marketing/FeaturesSection";
import { StatsSection } from "@/components/marketing/StatsSection";
import { ScreensShowcase } from "@/components/marketing/ScreensShowcase";
import { TechStackSection } from "@/components/marketing/TechStackSection";
import { SecuritySection } from "@/components/marketing/SecuritySection";
import { PricingSection } from "@/components/marketing/PricingSection";
import { Footer } from "@/components/marketing/Footer";
import { RagSimulatorModal } from "@/components/marketing/RagSimulatorModal";
import { ContactModal } from "@/components/marketing/NavModals";

export default function MarketingHomePage() {
  const [simulatorOpen, setSimulatorOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-500 selection:text-white">
      <Navbar onOpenSandbox={() => setSimulatorOpen(true)} />

      <main>
        <HeroSection onOpenSandbox={() => setSimulatorOpen(true)} />
        <ArchitectureSection />
        <AgentsSection />
        <FeaturesSection />
        <StatsSection />
        <ScreensShowcase />
        <TechStackSection />
        <SecuritySection />
        <PricingSection onOpenContact={() => setContactOpen(true)} />
      </main>

      <Footer />

      <RagSimulatorModal isOpen={simulatorOpen} onClose={() => setSimulatorOpen(false)} />
      <ContactModal isOpen={contactOpen} onClose={() => setContactOpen(false)} />
    </div>
  );
}
