/* 04_Component_Spec.md §6 — ExperienceSection
 * Desktop: the chapter list stays put on the left while all four chapters scroll
 * past on the right. Below lg the chapters simply stack. */

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import SectionWrapper from "@/components/ui/SectionWrapper";
import Waves from "@/components/reactbits/Waves";
import { fadeInUp } from "@/styles/motion";
import { useMotionVariants } from "@/hooks/useMotionVariants";
import { rafThrottle } from "@/utils/performance";
import {
  WorkPanel,
  LeadershipPanel,
  EducationPanel,
  CertificationPanel,
} from "@/components/experience/ExperiencePanels";

const CHAPTERS = [
  { id: "experience-work", label: "Work", Panel: WorkPanel },
  { id: "experience-leadership", label: "Leadership", Panel: LeadershipPanel },
  { id: "experience-education", label: "Education", Panel: EducationPanel },
  { id: "experience-certifications", label: "Certifications", Panel: CertificationPanel },
];
const READING_LINE = 0.45; // share of the viewport height a chapter must reach to count as current
const STICKY_TOP = 112; // px, matches lg:top-28 on the list

export default function ExperienceSection() {
  const [current, setCurrent] = useState(0);
  const shouldReduceMotion = useReducedMotion();
  const [headerVariants] = useMotionVariants(fadeInUp);

  useEffect(() => {
    const update = rafThrottle(() => {
      const line = window.innerHeight * READING_LINE;
      const passed = CHAPTERS.filter(({ id }) => document.getElementById(id)?.getBoundingClientRect().top <= line);
      const index = Math.max(0, passed.length - 1);
      setCurrent(index);
      /* The navbar names the current chapter, but only where the list itself is shown. */
      const name = window.innerWidth >= 1024 ? CHAPTERS[index].label : "";
      window.dispatchEvent(new CustomEvent("chapterchange", { detail: { section: "experience", name } }));
    });
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const goTo = (id) => {
    const chapter = document.getElementById(id);
    // Measure from the unpinned, unscaled wrapper, and stop before the next section slides over.
    const wrapper = chapter.closest("[data-stack-panel]");
    const panel = wrapper.querySelector("[data-panel]");
    const box = panel.getBoundingClientRect();
    const offset = (chapter.getBoundingClientRect().top - box.top) / (box.width / panel.offsetWidth);
    const start = wrapper.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({
      top: start + Math.min(offset - STICKY_TOP, panel.offsetHeight - window.innerHeight),
      behavior: shouldReduceMotion ? "instant" : "smooth",
    });
  };

  return (
    <SectionWrapper className="bg-canvas-white text-ink relative overflow-clip py-16 sm:py-24">
      {/* Subtle Architectural Waves Contour Pattern */}
      <div className="absolute inset-0 pointer-events-none opacity-75" aria-hidden="true">
        <div className="sticky top-0 h-screen">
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
      </div>

      <div className="relative z-10">
        <motion.div variants={headerVariants} className="mb-12 sm:mb-16">
          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-[-0.04em] text-ink-heading leading-[1.08] mb-3">
            Experience &amp; Growth
          </h2>
          <p className="text-sm sm:text-base lg:text-lg text-ink-body font-normal leading-relaxed max-w-2xl mt-3">
            The engineering roles, organizational leadership, and academic path shaping how I build software products.
          </p>
        </motion.div>

        <div className="lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-16">
          <ul aria-label="Experience chapters" className="hidden self-start lg:sticky lg:top-28 lg:block">
            {CHAPTERS.map(({ id, label }, index) => (
              <li key={id}>
                <button
                  type="button"
                  aria-current={index === current ? "location" : undefined}
                  onClick={() => goTo(id)}
                  className={`group relative block w-full py-3 text-left text-xl tracking-[-0.02em] transition-colors duration-300 hover:text-ink ${
                    index === current ? "font-bold text-ink" : "font-medium text-[#5e5c54]"
                  }`}
                >
                  {label}
                  <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[3px] bg-ink/10">
                    <span
                      className={`block h-full origin-left bg-[#b8401c] transition-transform duration-500 ease-out ${
                        index === current ? "scale-x-100" : "scale-x-0"
                      }`}
                    />
                  </span>
                </button>
              </li>
            ))}
          </ul>

          <div className="space-y-20 lg:space-y-24">
            {CHAPTERS.map(({ id, Panel }, index) => (
              /* The last chapter is tall enough for its top to reach READING_LINE on any screen. */
              <div
                key={id}
                id={id}
                className={`transition-opacity duration-500 lg:last:min-h-[calc(60vh-6rem)] ${
                  index < current ? "lg:opacity-75" : ""
                }`}
              >
                <Panel />
              </div>
            ))}
          </div>
        </div>
      </div>
    </SectionWrapper>
  );
}
