import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import ProjectCard from "@/components/ProjectCard";

const GAP = 32; // px between cards before they stack
const PEEK = 12; // px of each covered card left visible

function StackCard({ index, position, onReveal, children }) {
  const depth = useTransform(position, (p) => Math.max(0, p - index));
  const scale = useTransform(depth, (d) => 1 - d * 0.03);
  const veil = useTransform(depth, (d) => Math.min(0.5, d * 0.18));

  return (
    <div
      data-stack-card
      className="sticky h-[var(--card-h)]"
      style={{ top: `calc(var(--card-top) + ${index * PEEK}px)`, marginTop: index ? GAP : 0 }}
      onFocus={(event) => event.target.matches(":focus-visible") && onReveal(index)}
    >
      <motion.div style={{ scale }} className="relative h-full origin-top">
        {children}
        <motion.div
          aria-hidden="true"
          style={{ opacity: veil }}
          className="pointer-events-none absolute inset-0 z-30 rounded-3xl bg-ink"
        />
      </motion.div>
    </div>
  );
}

/* Desktop deck: each card pins and the next one slides over it. */
export default function ProjectStack({ projects, onOpen, onPrefetch }) {
  const listRef = useRef(null);
  const [current, setCurrent] = useState(0);
  const { scrollY } = useScroll();
  const last = projects.length - 1;

  const measure = () => {
    const list = listRef.current;
    const card = list.firstElementChild;
    const step = card.offsetHeight + GAP - PEEK;
    // Read from the panel's unpinned, unscaled wrapper so this stays linear in scroll.
    const wrapper = list.closest("[data-stack-panel]");
    const panel = wrapper.firstElementChild;
    const box = panel.getBoundingClientRect();
    const offset = (list.getBoundingClientRect().top - box.top) / (box.width / panel.offsetWidth);
    const listTop = wrapper.getBoundingClientRect().top + offset;
    return { step, raw: (parseFloat(getComputedStyle(card).top) - listTop) / step };
  };

  /* Which card is on top, as a float: 1.5 = third card halfway over the second. */
  const position = useTransform(scrollY, () => {
    if (!listRef.current) return 0;
    return Math.min(last, Math.max(0, measure().raw));
  });
  useMotionValueEvent(position, "change", (p) => setCurrent(Math.round(p)));

  const goTo = (index, behavior) => {
    const { step, raw } = measure();
    if (Math.abs(index - raw) > 0.02) window.scrollBy({ top: (index - raw) * step, behavior });
  };

  return (
    <div
      style={{
        "--card-h": "min(38rem, calc(100vh - 10.5rem))",
        "--card-top": "max(5.25rem, calc((100vh - var(--card-h)) / 2 - 1rem))",
      }}
    >
      <div ref={listRef} className="relative">
        {projects.map((project, index) => (
          <StackCard key={project.id} index={index} position={position} onReveal={(i) => goTo(i, "instant")}>
            <ProjectCard {...project} onOpen={onOpen} onPrefetch={onPrefetch} isFeatured inStack />
          </StackCard>
        ))}
        <div className="absolute inset-y-0 left-full w-7">
          <div role="group" aria-label="Projects" className="sticky top-1/2 -translate-y-1/2">
            {projects.map((project, index) => (
              <button
                key={project.id}
                type="button"
                aria-label={`Go to ${project.title}`}
                aria-current={index === current}
                onClick={() => goTo(index, "smooth")}
                className="group/dot flex h-9 w-7 items-center justify-center"
              >
                <span
                  className={`w-1.5 rounded-full transition-all duration-300 group-hover/dot:bg-ink ${
                    index === current ? "h-6 bg-accent-primary" : "h-1.5 bg-[#8f8c82]"
                  }`}
                />
              </button>
            ))}
          </div>
        </div>
      </div>
      {/* Room for the last card to reach its pin before the section itself pins. */}
      <div
        aria-hidden="true"
        style={{ height: `calc(100vh - var(--card-top) - var(--card-h) - ${last * PEEK}px)` }}
      />
    </div>
  );
}
