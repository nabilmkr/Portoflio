/* 04_Component_Spec.md §5 — SkillsSection
 * Desktop: normal scrolling, and the category at the reading line lights up while its
 * tools slide into place. Below lg everything is a plain list at full contrast. */

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import SectionWrapper from "@/components/ui/SectionWrapper";
import Waves from "@/components/reactbits/Waves";
import { fadeInUp } from "@/styles/motion";
import { useMotionVariants } from "@/hooks/useMotionVariants";
import { rafThrottle } from "@/utils/performance";
import skills from "@/data/skills";

const LINE = [0.42, 0.72]; // reading line at the section's start and end, as a share of the viewport

export default function SkillsSection() {
  const listRef = useRef(null);
  const [headerVariants] = useMotionVariants(fadeInUp);

  useEffect(() => {
    const update = rafThrottle(() => {
      const list = listRef.current;
      if (!list) return;
      const rows = [...list.children];
      const desktop = window.innerWidth >= 1024;
      const view = window.innerHeight;
      const wrapper = list.closest("[data-stack-panel]");
      const length = Math.max(1, wrapper.querySelector("[data-panel]").offsetHeight - view);
      const progress = Math.min(1, Math.max(0, -wrapper.getBoundingClientRect().top / length));
      /* The line drifts down so the first and last rows both get their turn. */
      const line = view * (LINE[0] + (LINE[1] - LINE[0]) * progress);
      const distances = rows.map((row) => {
        const { top, height } = row.getBoundingClientRect();
        return Math.abs(top + height / 2 - line) / (height / 2);
      });
      const current = distances.indexOf(Math.min(...distances));
      rows.forEach((row, i) => {
        /* Fully lit through the middle of a row, crossfading with its neighbour at the edge. */
        const t = Math.min(1, Math.max(0, (1.35 - distances[i]) / 0.7));
        if (desktop) row.style.setProperty("--focus", (t * t * (3 - 2 * t)).toFixed(3));
        else row.style.removeProperty("--focus");
        row.toggleAttribute("data-current", desktop && i === current);
      });
      window.dispatchEvent(
        new CustomEvent("chapterchange", { detail: { section: "skills", name: desktop ? skills[current].short : "" } })
      );
    });
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <SectionWrapper className="bg-canvas-white text-ink relative overflow-clip py-16 sm:py-24">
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
        <motion.div variants={headerVariants} className="mb-10 lg:mb-6">
          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-[-0.04em] text-ink-heading leading-[1.08] mb-3">
            Tech Stack &amp; Skills
          </h2>
          <p className="text-sm sm:text-base lg:text-lg text-ink-body font-normal leading-relaxed max-w-2xl mt-3">
            The tools behind each project, from web interfaces and APIs to applied machine learning.
          </p>
        </motion.div>

        <ul ref={listRef} data-skill-list>
          {skills.map(({ id, category, focus, uses }) => (
            <li
              key={id}
              className={`skill-row relative grid content-center gap-5 border-t border-ink/15 py-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center lg:gap-16 ${
                focus ? "lg:min-h-[58vh]" : "lg:min-h-[34vh]"
              }`}
            >
              <span aria-hidden="true" className="skill-line absolute inset-x-0 -top-px hidden h-[3px] origin-left bg-[#b8401c] lg:block" />
              <h3
                className={`skill-name text-balance text-[1.75rem] font-extrabold leading-[1.05] tracking-[-0.04em] sm:text-4xl sm:leading-[1.05] ${
                  focus ? "lg:text-[clamp(3.5rem,5.6vw,5.25rem)]" : "lg:text-[clamp(2.75rem,4.2vw,4rem)]"
                }`}
              >
                {category}
              </h3>
              <ul className="space-y-4 lg:space-y-5 lg:pr-[4.5rem]">
                {uses.map(({ tools, where }, i) => (
                  <li key={where} className="skill-use" style={{ "--i": i }}>
                    <p className="text-base font-bold leading-snug tracking-[-0.01em] sm:text-lg lg:text-xl">{tools.join(", ")}</p>
                    <p className="skill-where mt-0.5 text-sm font-medium lg:text-base">{where}</p>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </SectionWrapper>
  );
}
