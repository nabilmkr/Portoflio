/* 04_Component_Spec.md §6 — ExperienceSection */
/* White Editorial Canvas (High-Contrast Clean Exhibition) */
/* Tab shell + ARIA tablist; the four panel bodies live in ./experience/ExperiencePanels */

import { useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Award, BriefcaseBusiness, GraduationCap, Sparkles, Users } from "lucide-react";
import SectionWrapper from "@/components/ui/SectionWrapper";
import Waves from "@/components/reactbits/Waves";
import { fadeInUp, motionConfig } from "@/styles/motion";
import { useMotionVariants } from "@/hooks/useMotionVariants";
import {
  WorkPanel,
  LeadershipPanel,
  EducationPanel,
  CertificationPanel,
} from "@/components/experience/ExperiencePanels";

const TABS = [
  { id: "work", label: "IT Work Experience", icon: BriefcaseBusiness },
  { id: "leadership", label: "Leadership", icon: Users },
  { id: "education", label: "Education", icon: GraduationCap },
  { id: "certifications", label: "Certs & Bootcamp", icon: Award },
];

const PANELS = {
  work: WorkPanel,
  leadership: LeadershipPanel,
  education: EducationPanel,
  certifications: CertificationPanel,
};

export default function ExperienceSection() {
  const [activeTab, setActiveTab] = useState("work");
  const tabListId = useId();
  const shouldReduceMotion = useReducedMotion();
  const [headerVariants] = useMotionVariants(fadeInUp);
  const activePanelId = `${tabListId}-${activeTab}-panel`;
  const ActivePanel = PANELS[activeTab] || WorkPanel;

  const handleTabKeyDown = (event, index) => {
    const direction = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!direction) return;
    event.preventDefault();
    const nextIndex = (index + direction + TABS.length) % TABS.length;
    setActiveTab(TABS[nextIndex].id);
    document.getElementById(`${tabListId}-${TABS[nextIndex].id}`)?.focus();
  };

  return (
    <SectionWrapper
      id="experience"
      className="bg-canvas-white text-ink relative overflow-hidden py-16 sm:py-24"
    >
      {/* Subtle Architectural Waves Contour Pattern */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-75" aria-hidden="true">
        <Waves
          lineColor="rgba(17, 17, 16, 0.05)"
          backgroundColor="transparent"
          waveSpeedX={0.012}
          waveSpeedY={0.005}
          waveAmpX={32}
          waveAmpY={18}
          xGap={24}
          yGap={48}
          friction={0.92}
          tension={0.007}
          maxCursorMove={120}
        />
      </div>

      {/* Subtle ambient warm radial wash */}
      <div
        className="pointer-events-none absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-[radial-gradient(circle,rgba(232,97,58,0.03),transparent_60%)]"
        aria-hidden="true"
      />

      <div className="relative z-10">
        <motion.div variants={headerVariants} className="mb-12 sm:mb-16">
          <div className="flex items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 text-xs font-mono font-bold uppercase tracking-[0.22em] text-white bg-ink rounded-full shadow-[0_2px_8px_rgba(0,0,0,0.12)]">
              <Sparkles size={13} className="text-[#e8613a]" />
              Trajectory // 03
            </span>
            <span className="text-xs uppercase tracking-[0.22em] text-[#73716a] font-mono font-bold hidden sm:inline-block">
              Professional &amp; Academic Journey
            </span>
          </div>
          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-[-0.04em] text-ink-heading leading-[1.08] mb-3">
            Experience &amp; Growth
          </h2>
          <p className="text-sm sm:text-base lg:text-lg text-ink-body font-normal leading-relaxed max-w-2xl mt-3">
            The engineering roles, organizational leadership, and academic path shaping how I build software products.
          </p>
        </motion.div>

        {/* Tab bar */}
        <div
          role="tablist"
          aria-label="Experience categories"
          className="flex w-full overflow-x-auto p-1.5 mb-10 rounded-2xl bg-canvas-alt border border-border-warm-soft gap-1.5 scrollbar-none shadow-sm"
        >
          {TABS.map((tab, index) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`${tabListId}-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls={`${tabListId}-${tab.id}-panel`}
                tabIndex={isActive ? 0 : -1}
                onClick={() => setActiveTab(tab.id)}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
                className={`relative inline-flex min-w-max flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs sm:text-sm font-semibold transition-all duration-300 ${
                  isActive
                    ? "text-white font-bold"
                    : "text-[#5e5c54] hover:text-ink hover:bg-black/[0.04]"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="experience-active-tab"
                    transition={shouldReduceMotion ? { duration: 0 } : motionConfig.spring.gentle}
                    className="absolute inset-0 rounded-xl bg-ink shadow-[0_4px_14px_rgba(0,0,0,0.22)]"
                  />
                )}
                <Icon
                  size={16}
                  strokeWidth={2}
                  className={`relative z-10 ${isActive ? "text-[#e8613a]" : "text-[#5e5c54]"}`}
                />
                <span className="relative z-10">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>

        <div
          id={activePanelId}
          role="tabpanel"
          aria-labelledby={`${tabListId}-${activeTab}`}
          tabIndex={0}
          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8613a]/40 rounded-3xl"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={activeTab}>
              <ActivePanel />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </SectionWrapper>
  );
}
