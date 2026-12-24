/* 04_Component_Spec.md §1 — Navbar
 * Edge-to-edge bar whose links double as a chapter timeline: the current section
 * widens and its line fills with real scroll progress. */

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { rafThrottle } from "@/utils/performance";

const NAV_LINKS = [
  { label: "Projects", id: "projects" },
  { label: "Skills", id: "skills" },
  { label: "Experience", id: "experience" },
  { label: "Contact", id: "contact" },
];
const BAR_MIDDLE = 32;

function ChapterLine({ id }) {
  return (
    <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[3px] bg-[color-mix(in_srgb,currentColor_20%,transparent)]">
      <span
        className="block h-full origin-left bg-accent-primary"
        style={{ transform: `scaleX(var(--read-${id}, 0))` }}
      />
    </span>
  );
}

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const [isDark, setIsDark] = useState(true);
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
      setIsDark(tops[0] > BAR_MIDDLE || tops[3] <= BAR_MIDDLE);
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

  const tone = isDark ? "bg-bg-primary text-text-heading" : "bg-canvas-white text-ink";

  return (
    <header ref={headerRef} className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${tone}`}>
      <nav aria-label="Main navigation" className="relative mx-auto flex h-16 max-w-7xl items-stretch justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <a
          href="#"
          onClick={() => setIsMenuOpen(false)}
          className="flex shrink-0 items-center font-display text-lg font-extrabold tracking-[-0.03em]"
        >
          Nabil Makarim
        </a>

        <ul className="hidden w-[min(64%,46rem)] items-stretch gap-2 md:flex">
          {NAV_LINKS.map(({ label, id }) => {
            const isActive = activeSection === id;
            return (
              <li
                key={id}
                className="min-w-0 basis-0 transition-[flex-grow] duration-500 ease-out"
                style={{ flexGrow: isActive ? 2.2 : 1 }}
              >
                <a
                  href={`#${id}`}
                  aria-current={isActive ? "location" : undefined}
                  onClick={(e) => handleNavClick(e, id)}
                  className={`relative flex h-full items-center text-sm transition-opacity duration-300 hover:opacity-100 ${
                    isActive ? "font-semibold" : "font-medium opacity-75"
                  }`}
                >
                  {label}
                  <ChapterLine id={id} />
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
              <ChapterLine id={id} />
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
            className={`absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-[color-mix(in_srgb,currentColor_25%,transparent)] shadow-[0_16px_32px_rgba(0,0,0,0.14)] transition-colors duration-300 md:hidden ${tone}`}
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
