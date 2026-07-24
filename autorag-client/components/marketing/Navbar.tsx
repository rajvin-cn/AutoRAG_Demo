"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Sparkles,
  ArrowRight,
  Menu,
  X,
  ChevronDown,
  Headphones,
  Building2,
  Stethoscope,
  Scale,
  Code2,
  Users,
  Terminal,
  Box,
  BookOpen,
  TrendingUp,
  Layers,
  ShieldCheck,
  Zap,
  CheckCircle2,
} from "lucide-react";
import { SolutionsModal, DocsModal, AboutModal, ContactModal } from "./NavModals";
import { DOMAIN_VERTICALS } from "@/lib/marketing-data";

const domainIconMap: Record<string, React.ReactNode> = {
  Headphones: <Headphones className="w-4 h-4 text-indigo-600" />,
  Building2: <Building2 className="w-4 h-4 text-blue-600" />,
  Stethoscope: <Stethoscope className="w-4 h-4 text-emerald-600" />,
  Users: <Users className="w-4 h-4 text-amber-600" />,
  Terminal: <Terminal className="w-4 h-4 text-rose-600" />,
  Scale: <Scale className="w-4 h-4 text-purple-600" />,
  Box: <Box className="w-4 h-4 text-cyan-600" />,
  BookOpen: <BookOpen className="w-4 h-4 text-teal-600" />,
  TrendingUp: <TrendingUp className="w-4 h-4 text-orange-600" />,
  Code2: <Code2 className="w-4 h-4 text-slate-600" />,
};

interface NavbarProps {
  onOpenSandbox: () => void;
}

export function Navbar({ onOpenSandbox }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<string>("features");

  const [solutionsModalOpen, setSolutionsModalOpen] = useState(false);
  const [solutionsInitialTab, setSolutionsInitialTab] = useState(DOMAIN_VERTICALS[0].id);
  const [docsModalOpen, setDocsModalOpen] = useState(false);
  const [aboutModalOpen, setAboutModalOpen] = useState(false);
  const [contactModalOpen, setContactModalOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);

      const sections = ["architecture", "agents", "features", "techstack", "security", "pricing"];
      const scrollPosition = window.scrollY + 100;

      for (const section of sections) {
        const el = document.getElementById(section);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    setActiveDropdown(null);
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const handleOpenSolution = (tabId: string) => {
    setActiveDropdown(null);
    setMobileMenuOpen(false);
    setSolutionsInitialTab(tabId);
    setSolutionsModalOpen(true);
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          scrolled
            ? "bg-white/90 backdrop-blur-md border-b border-slate-200/90 shadow-sm py-2.5"
            : "bg-white/70 backdrop-blur-sm border-b border-slate-200/50 py-4"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="flex items-center gap-3 group shrink-0"
            >
              <Image
                src="/AutoRAG_logo.png"
                alt=""
                width={220}
                height={220}
                className="w-10 h-10 rounded-xl object-cover object-[50%_28%] shadow-sm ring-1 ring-slate-200 group-hover:ring-orange-300 transition-all duration-300 group-hover:scale-105"
              />
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-xl tracking-tight text-orange-500">AutoRAG</span>
                  <span className="font-extrabold text-xl tracking-tight text-slate-900">Architect</span>
                </div>
                <span className="text-[10px] font-bold text-slate-500 tracking-wider uppercase">
                  Autonomous RAG Platform
                </span>
              </div>
            </a>

            {/* Center Nav */}
            <nav className="hidden lg:flex items-center gap-1">
              <div className="relative" onMouseEnter={() => setActiveDropdown("features")} onMouseLeave={() => setActiveDropdown(null)}>
                <button
                  onClick={() => scrollToSection("features")}
                  className={`px-3 py-2 text-xs font-bold transition-all duration-200 flex items-center gap-1 cursor-pointer relative group ${
                    ["features", "agents", "security"].includes(activeSection) ? "text-slate-900" : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <span>Features</span>
                  <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${activeDropdown === "features" ? "rotate-180 text-orange-500" : ""}`} />
                  <span
                    className={`absolute bottom-0 left-3 right-3 h-0.5 bg-gradient-to-r from-orange-500 to-amber-500 transition-all duration-200 rounded-full ${
                      ["features", "agents", "security"].includes(activeSection) ? "opacity-100 scale-x-100" : "opacity-0 scale-x-0 group-hover:opacity-100 group-hover:scale-x-100"
                    }`}
                  />
                </button>

                {activeDropdown === "features" && (
                  <div className="absolute top-full left-0 w-64 pt-2 animate-fade-in">
                    <div className="bg-white rounded-2xl shadow-xl border border-slate-200/90 p-2 space-y-1">
                      {[
                        { id: "agents", icon: <Zap className="w-3.5 h-3.5" />, iconWrap: "bg-orange-100 text-orange-600 group-hover:bg-orange-500 group-hover:text-white", label: "9-Agent Loop", desc: "LangGraph orchestration" },
                        { id: "features", icon: <Layers className="w-3.5 h-3.5" />, iconWrap: "bg-indigo-100 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white", label: "Hybrid Retrieval", desc: "Dense + BM25 + rerank" },
                        { id: "features", icon: <CheckCircle2 className="w-3.5 h-3.5" />, iconWrap: "bg-emerald-100 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white", label: "Evaluation", desc: "Unified Score gate" },
                        { id: "security", icon: <ShieldCheck className="w-3.5 h-3.5" />, iconWrap: "bg-amber-100 text-amber-600 group-hover:bg-amber-600 group-hover:text-white", label: "Security & Governance", desc: "PII masking, audit trail" },
                      ].map((item) => (
                        <button
                          key={item.label}
                          onClick={() => scrollToSection(item.id)}
                          className="w-full text-left p-2.5 rounded-xl hover:bg-orange-50/80 transition-colors flex items-center gap-2.5 group cursor-pointer"
                        >
                          <div className={`p-1.5 rounded-lg transition-colors ${item.iconWrap}`}>
                            {item.icon}
                          </div>
                          <div>
                            <div className="text-xs font-extrabold text-slate-900">{item.label}</div>
                            <div className="text-[10px] text-slate-500">{item.desc}</div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="relative" onMouseEnter={() => setActiveDropdown("architecture")} onMouseLeave={() => setActiveDropdown(null)}>
                <button
                  onClick={() => scrollToSection("architecture")}
                  className={`px-3 py-2 text-xs font-bold transition-all duration-200 flex items-center gap-1 cursor-pointer relative group ${
                    ["architecture", "techstack"].includes(activeSection) ? "text-slate-900" : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <span>Architecture</span>
                  <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${activeDropdown === "architecture" ? "rotate-180 text-orange-500" : ""}`} />
                </button>
              </div>

              <div className="relative" onMouseEnter={() => setActiveDropdown("solutions")} onMouseLeave={() => setActiveDropdown(null)}>
                <button
                  onClick={() => handleOpenSolution(DOMAIN_VERTICALS[0].id)}
                  className="px-3 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 transition-all duration-200 flex items-center gap-1 cursor-pointer relative group"
                >
                  <span>Domains</span>
                  <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${activeDropdown === "solutions" ? "rotate-180 text-orange-500" : ""}`} />
                </button>

                {activeDropdown === "solutions" && (
                  <div className="absolute top-full left-0 w-72 pt-2 animate-fade-in">
                    <div className="bg-white rounded-2xl shadow-xl border border-slate-200/90 p-2 space-y-1 max-h-96 overflow-y-auto">
                      <div className="px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-slate-400">
                        10 Domains in the Test Corpus
                      </div>
                      {DOMAIN_VERTICALS.map((d) => (
                        <button
                          key={d.id}
                          onClick={() => handleOpenSolution(d.id)}
                          className="w-full text-left p-2 rounded-xl hover:bg-orange-50/80 transition-colors flex items-center gap-2.5 text-xs font-extrabold text-slate-800 hover:text-orange-600 cursor-pointer"
                        >
                          {domainIconMap[d.icon]} {d.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <button onClick={() => setDocsModalOpen(true)} className="px-3 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 transition-all duration-200">
                Documentation
              </button>
              <button onClick={() => setAboutModalOpen(true)} className="px-3 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 transition-all duration-200">
                About
              </button>
              <button onClick={() => setContactModalOpen(true)} className="px-3 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 transition-all duration-200">
                Contact
              </button>
            </nav>

            {/* Right Side */}
            <div className="hidden sm:flex items-center gap-3">
              <Link
                href="/login"
                className="px-4 py-2 text-xs font-bold text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-full transition-all duration-200"
              >
                Sign In
              </Link>

              <button
                onClick={onOpenSandbox}
                className="flex items-center gap-2 px-4 py-2 text-xs font-extrabold text-white rounded-full bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 hover:from-orange-600 hover:to-amber-600 shadow-md shadow-orange-500/20 hover:shadow-orange-500/35 transition-all duration-200"
              >
                <Sparkles className="w-3.5 h-3.5 text-white" />
                <span>See It Work</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Mobile Drawer */}
          {mobileMenuOpen && (
            <div className="lg:hidden mt-3 p-5 rounded-3xl bg-white border border-slate-200 shadow-2xl flex flex-col gap-3 animate-fade-in">
              <button onClick={() => scrollToSection("features")} className="px-3 py-2 text-left text-sm font-extrabold text-slate-800 hover:text-orange-600 hover:bg-orange-50 rounded-xl transition-colors">
                Features
              </button>
              <button onClick={() => scrollToSection("architecture")} className="px-3 py-2 text-left text-sm font-extrabold text-slate-800 hover:text-orange-600 hover:bg-orange-50 rounded-xl transition-colors">
                Architecture
              </button>
              <button onClick={() => handleOpenSolution(DOMAIN_VERTICALS[0].id)} className="px-3 py-2 text-left text-sm font-extrabold text-slate-800 hover:text-orange-600 hover:bg-orange-50 rounded-xl transition-colors">
                Domains
              </button>
              <button onClick={() => { setMobileMenuOpen(false); setDocsModalOpen(true); }} className="px-3 py-2 text-left text-sm font-extrabold text-slate-800 hover:text-orange-600 hover:bg-orange-50 rounded-xl transition-colors">
                Documentation
              </button>
              <button onClick={() => { setMobileMenuOpen(false); setAboutModalOpen(true); }} className="px-3 py-2 text-left text-sm font-extrabold text-slate-800 hover:text-orange-600 hover:bg-orange-50 rounded-xl transition-colors">
                About
              </button>
              <button onClick={() => { setMobileMenuOpen(false); setContactModalOpen(true); }} className="px-3 py-2 text-left text-sm font-extrabold text-slate-800 hover:text-orange-600 hover:bg-orange-50 rounded-xl transition-colors">
                Contact
              </button>

              <div className="my-1 border-t border-slate-200" />

              <div className="flex flex-col gap-2 pt-1">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-2.5 px-4 text-xs font-bold text-slate-800 border border-slate-300 rounded-xl hover:bg-slate-50 transition-colors text-center"
                >
                  Sign In
                </Link>
                <button
                  onClick={() => { setMobileMenuOpen(false); onOpenSandbox(); }}
                  className="w-full py-3 px-4 text-xs font-extrabold text-white bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 rounded-xl flex items-center justify-center gap-2 shadow-md shadow-orange-500/20"
                >
                  <Sparkles className="w-4 h-4 text-white" />
                  See It Work
                </button>
              </div>
            </div>
          )}
        </div>
      </header>

      <SolutionsModal isOpen={solutionsModalOpen} onClose={() => setSolutionsModalOpen(false)} initialTab={solutionsInitialTab} />
      <DocsModal isOpen={docsModalOpen} onClose={() => setDocsModalOpen(false)} />
      <AboutModal isOpen={aboutModalOpen} onClose={() => setAboutModalOpen(false)} />
      <ContactModal isOpen={contactModalOpen} onClose={() => setContactModalOpen(false)} />
    </>
  );
}
