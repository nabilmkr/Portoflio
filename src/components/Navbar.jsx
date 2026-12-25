/* 04_Component_Spec.md §1 — Navbar
 * Links double as a chapter timeline: the current section
 * widens and its line fills with real scroll progress. */

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { rafThrottle } from "@/utils/performance";
import navLens from "@/styles/nav-lens.png";

const NAV_LINKS = [
  { label: "Projects", id: "projects" },
  { label: "Skills", id: "skills" },
  { label: "Experience", id: "experience" },
  { label: "Contact", id: "contact" },
];


/* Opaque on purpose: the bar is translucent, so the lines carry their own ground. */
function ChapterLine({ id, isActive }) {
  return (
    <span aria-hidden="true" className={`chapter-line absolute inset-x-0 bottom-0 h-[3px] transition-colors duration-300 ${
        isActive
          ? "bg-[color-mix(in_srgb,currentColor_32%,var(--nav-ground))]"
          : "bg-[color-mix(in_srgb,currentColor_18%,var(--nav-ground))]"
      }`}
    >
      <span
        className="block h-full origin-left bg-[var(--nav-fill)]"
        style={{ transform: `scaleX(var(--read-${id}, 0))` }}
      />
    </span>
  );
}

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const [isDark, setIsDark] = useState(true);
  const [isTop, setIsTop] = useState(true);
  const [chapters, setChapters] = useState({});
  const headerRef = useRef(null);
  const toggleRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const update = rafThrottle(() => {
      const header = headerRef.current;
      if (!header) return;
      const line = window.innerHeight / 2;
      /* Sections are lazy-loaded, so look them up on every update. */
      const tops = NAV_LINKS.map(({ id }) => document.getElementById(id)?.getBoundingClientRect().top ?? Infinity);
      const pageEnd = document.documentElement.getBoundingClientRect().bottom - window.innerHeight + line;
      NAV_LINKS.forEach(({ id }, i) => {
        const length = Math.max(1, (tops[i + 1] ?? pageEnd) - tops[i]);
        const read = Math.min(1, Math.max(0, (line - tops[i]) / length)) || 0;
        header.style.setProperty(`--read-${id}`, read.toFixed(4));
      });
      setActiveSection(NAV_LINKS.filter((_, i) => tops[i] <= line).at(-1)?.id ?? "");
      setIsTop(window.scrollY < 8);
      const middle = header.offsetTop + header.offsetHeight / 2;
      setIsDark(tops[0] > middle || tops[3] <= middle);
    });
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  useEffect(() => {
    const onChapter = ({ detail: { section, name } }) =>
      setChapters((prev) => (prev[section] === name ? prev : { ...prev, [section]: name }));
    window.addEventListener("chapterchange", onChapter);
    return () => window.removeEventListener("chapterchange", onChapter);
  }, []);

  useEffect(() => {
    if (!isMenuOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key !== "Escape") return;
      setIsMenuOpen(false);
      toggleRef.current?.focus();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isMenuOpen]);

  const handleNavClick = (e, id) => {
    setIsMenuOpen(false);
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    history.pushState(null, "", `#${id}`);
    target.scrollIntoView({ behavior: shouldReduceMotion ? "instant" : "smooth" });
  };

  const solid = isDark ? "bg-bg-primary text-text-heading" : "bg-canvas-white text-ink";
  const glass = `backdrop-blur-md ${isDark ? "bg-bg-primary/80 text-text-heading" : "bg-canvas-white/80 text-ink"}`;
  const bar = isMenuOpen ? solid : isTop && isDark ? "bg-transparent text-text-heading" : glass;

  return (
    <header
      ref={headerRef}
      style={{ "--nav-ground": isDark ? "#0d0d0c" : "#f8f8f6", "--nav-fill": isDark ? "#e8613a" : "#b8401c" }}
      data-tone={isDark ? "dark" : "light"}
      className={`chapter-bar fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${bar}`}
    >
      {/* A static displacement map bends the backdrop, never the text. No size on feImage:
          percentages resolve against this 0x0 svg and shift the whole backdrop. */}
      <svg aria-hidden="true" width="0" height="0" className="absolute pointer-events-none">
        <filter id="nav-lens" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feImage href={navLens} preserveAspectRatio="none" result="rim" />
          <feDisplacementMap in="SourceGraphic" in2="rim" scale="34" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <nav aria-label="Main navigation" className="relative mx-auto flex h-16 md:h-14 max-w-7xl items-stretch justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <a
          href="#"
          onClick={() => setIsMenuOpen(false)}
          className="flex shrink-0 items-center font-display text-lg font-extrabold leading-5 tracking-[-0.03em] md:items-end md:pb-3"
        >
          Nabil Makarim
        </a>

        <ul className="hidden w-[min(64%,46rem)] items-stretch gap-2 md:flex">
          {NAV_LINKS.map(({ label, id }) => {
            const isActive = activeSection === id;
            const detail = isActive ? chapters[id] : "";
            return (
              <li
                key={id}
                className="min-w-0 basis-0 transition-[flex-grow] duration-500 ease-out"
                style={{ flexGrow: detail ? 2.2 : isActive ? 1.35 : 1 }}
              >
                <a
                  href={`#${id}`}
                  aria-current={isActive ? "location" : undefined}
                  onClick={(e) => handleNavClick(e, id)}
                  className="group relative flex h-full items-end gap-2.5 whitespace-nowrap pb-3 text-[15px] leading-5"
                >
                  <span
                    className={`transition-opacity duration-300 group-hover:opacity-100 ${
                      isActive ? "font-bold" : "font-medium opacity-75"
                    }`}
                  >
                    {label}
                  </span>
                  <AnimatePresence mode="wait" initial={false}>
                    {detail && (
                      <motion.span
                        key={detail}
                        data-nav-chapter
                        aria-hidden="true"
                        initial={{ opacity: 0, x: 14 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                        transition={{ duration: 0.16, ease: "easeOut" }}
                        className="min-w-0 truncate font-medium"
                      >
                        <span className="opacity-75">{detail}</span>
                      </motion.span>
                    )}
                  </AnimatePresence>
                  <ChapterLine id={id} isActive={isActive} />
                </a>
              </li>
            );
          })}
        </ul>

        <button
          ref={toggleRef}
          type="button"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="-mr-2 min-h-11 min-w-11 self-center px-2 text-sm font-semibold md:hidden"
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={isMenuOpen}
        >
          {isMenuOpen ? "Close" : "Menu"}
        </button>

        <div aria-hidden="true" className="absolute inset-x-4 bottom-0 flex gap-1.5 sm:inset-x-6 md:hidden">
          {NAV_LINKS.map(({ id }) => (
            <span key={id} className="relative h-[3px] flex-1">
              <ChapterLine id={id} isActive={activeSection === id} />
            </span>
          ))}
        </div>
      </nav>

      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={shouldReduceMotion ? false : { height: 0 }}
            animate={{ height: "auto" }}
            exit={{ height: 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.35, ease: [0.16, 1, 0.3, 1] }}
            className={`absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-[color-mix(in_srgb,currentColor_25%,transparent)] shadow-[0_16px_32px_rgba(0,0,0,0.14)] transition-colors duration-300 md:hidden ${solid}`}
          >
            <ul className="px-4 pb-8 pt-6 sm:px-6">
              {NAV_LINKS.map(({ label, id }) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    aria-current={activeSection === id ? "location" : undefined}
                    onClick={(e) => handleNavClick(e, id)}
                    className={`block py-2.5 font-display text-4xl font-extrabold tracking-[-0.04em] ${
                      activeSection === id ? "underline decoration-accent-primary decoration-[3px] underline-offset-8" : ""
                    }`}
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
