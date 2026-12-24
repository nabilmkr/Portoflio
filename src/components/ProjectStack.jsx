import { useEffect, useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import ProjectCard from "@/components/ProjectCard";

const STEP = 1.35; // viewport heights of scroll per project
const HOLD = 0.3; // share of a step, at each end, where the card rests (60% rest, 40% slide)

const settle = (raw) => {
  const index = Math.floor(raw);
  const t = Math.min(1, Math.max(0, (raw - index - HOLD) / (1 - 2 * HOLD)));
  return index + t * t * (3 - 2 * t);
};

function SlideCard({ index, position, onReveal, children }) {
  /* 1 = waiting on the right, 0 = on top, -1 = covered. */
  const offset = useTransform(position, (p) => index - p);
  /* 50vw + 50% clears the viewport at any width; the extra 4vw covers the shadow. */
  const x = useTransform(offset, (d) => (d > 0 ? `calc(${d * 54}vw + ${d * 50}%)` : `${Math.max(-1, d) * 6}%`));
  const scale = useTransform(offset, [-1, 0], [0.92, 1]);
  const veil = useTransform(offset, [-1, 0], [0.5, 0]);
  const rotate = useTransform(offset, (d) => (d > 0 && d < 1 ? Math.sin(Math.PI * d) * (index % 2 ? 3 : -3) : 0));
  /* Tilt around the top corner that would otherwise swing up into the navbar. */
  const originX = useTransform(offset, (d) => (d > 0 ? (index % 2 ? 0 : 1) : 0.5));
  const originY = useTransform(offset, (d) => (d > 0 ? 0 : 0.5));
  const shift = useTransform(offset, [0, 1], ["0%", "-12%"]);
  /* 0 = off screen, 1 = arrived. globals.css staggers the card copy from it. */
  const enter = useTransform(offset, [0, 1], [1, 0]);

  return (
    <motion.div
      data-stack-card
      style={{ x, scale, rotate, originX, originY, "--shift": shift, "--enter": enter }}
      className="absolute inset-0 rounded-3xl ring-2 ring-canvas-white [&_img]:[translate:var(--shift)_0]"
      onFocus={(event) => event.target.matches(":focus-visible") && onReveal(index)}
    >
      {children}
      <motion.div
        aria-hidden="true"
        style={{ opacity: veil }}
        className="pointer-events-none absolute inset-0 z-30 rounded-3xl bg-ink"
      />
    </motion.div>
  );
}

/* Desktop deck: the stage pins and vertical scroll slides projects in from the right. */
export default function ProjectStack({ projects, onOpen, onPrefetch }) {
  const listRef = useRef(null);
  const [current, setCurrent] = useState(0);
  const { scrollY } = useScroll();
  const last = projects.length - 1;

  const measure = () => {
    const list = listRef.current;
    const step = window.innerHeight * STEP;
    // Read from the panel's unpinned, unscaled wrapper so this stays linear in scroll.
    const wrapper = list.closest("[data-stack-panel]");
    const panel = wrapper.querySelector("[data-panel]");
    const box = panel.getBoundingClientRect();
    const offset = (list.getBoundingClientRect().top - box.top) / (box.width / panel.offsetWidth);
    const listTop = wrapper.getBoundingClientRect().top + offset;
    return { step, raw: (parseFloat(getComputedStyle(list.firstElementChild).top) - listTop) / step };
  };

  /* Which card is on top, as a float: 1.5 = third card halfway over the second. */
  const position = useTransform(scrollY, () =>
    listRef.current ? settle(Math.min(last, Math.max(0, measure().raw))) : 0
  );
  useMotionValueEvent(position, "change", (p) => setCurrent(Math.round(p)));

  /* The dots would sit on top of an incoming card, so they only show while one rests. */
  const dotsOpacity = useTransform(position, (p) => Math.max(0, 1 - Math.abs(p - Math.round(p)) * 12));
  const dotsEvents = useTransform(dotsOpacity, (o) => (o > 0.5 ? "auto" : "none"));

  /* The navbar shows which project is on top. */
  const title = projects[current]?.title ?? "";
  useEffect(() => {
    const announce = (name) =>
      window.dispatchEvent(new CustomEvent("chapterchange", { detail: { section: "projects", name } }));
    announce(title.match(/\((.+)\)$/)?.[1] ?? title);
    return () => announce("");
  }, [title]);

  const goTo = (index, behavior) => {
    const { step, raw } = measure();
    if (Math.abs(index - raw) > 0.02) window.scrollBy({ top: (index - raw) * step, behavior });
  };

  return (
    <div
      style={{
        "--card-h": "min(38rem, calc(100vh - 10.5rem))",
        "--card-top": "max(5.25rem, calc((100vh - var(--card-h)) / 2 + 1rem))",
      }}
    >
      <div ref={listRef} style={{ height: `calc(var(--card-h) + ${(last + HOLD) * STEP * 100}vh)` }}>
        <div data-stack-stage className="sticky top-[var(--card-top)] h-[var(--card-h)]">
          {projects.map((project, index) => (
            <SlideCard key={project.id} index={index} position={position} onReveal={(i) => goTo(i, "instant")}>
              <ProjectCard {...project} onOpen={onOpen} onPrefetch={onPrefetch} isFeatured inStack />
            </SlideCard>
          ))}
          <motion.div
            role="group"
            aria-label="Projects"
            style={{ opacity: dotsOpacity, pointerEvents: dotsEvents }}
            className="absolute left-full top-1/2 z-40 -translate-y-1/2 has-[:focus-visible]:!opacity-100"
          >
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
          </motion.div>
        </div>
      </div>
      {/* Room for the last card to rest before the section itself pins. */}
      <div aria-hidden="true" style={{ height: "calc(100vh - var(--card-top) - var(--card-h))" }} />
    </div>
  );
}
