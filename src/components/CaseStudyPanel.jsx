/* SPEC-12/13 — Case Study Panel
/* Renders 10 sections per SPEC-12 §7 Information Hierarchy
/* SPEC-12 §29 — Component mapping: Hero, Overview, Problem, Challenges, DecisionCards, ArchitectureFlow, ImplementationSection, GallerySection, ReflectionSection, FutureWorkSection
/* SPEC-13 §7 — Content hierarchy order */

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { motionConfig, staggerGroup, withReducedMotion } from "@/styles/motion";
import caseStudies from "@/data/projectCaseStudies";
import {
  OverviewSection,
  DemoSection,
  SectionGroup,
  ChallengesSection,
  DecisionCards,
  ArchitectureSection,
  ImplementationSection,
  GallerySection,
  FutureWorkSection,
} from "@/components/caseStudy/CaseStudySections";

/* ------------------------------------------------------------------ */
/* Main Panel                                                          */
/* ------------------------------------------------------------------ */

export default function CaseStudyPanel({ projectId, demoUrl, demoMedia, open, onClose, opener }) {
  const shouldReduceMotion = useReducedMotion();
  const caseStudy = projectId ? caseStudies[projectId] : null;
  const dialogRef = useRef(null);
  const openerRef = useRef(null);
  const closeButtonRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    openerRef.current = opener || document.activeElement;
    closeButtonRef.current?.focus();
    document.body.classList.add("overflow-hidden");
    const onKeyDown = (event) => {
      if (event.key === "Escape") { event.stopPropagation(); onClose(); return; }
      if (event.key !== "Tab") return;
      const items = [...(dialogRef.current?.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])') || [])];
      if (!items.length) { event.preventDefault(); dialogRef.current?.focus(); return; }
      const first = items[0], last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.classList.remove("overflow-hidden");
      openerRef.current?.focus?.();
    };
  }, [open, onClose, opener]);

  return createPortal(
    <AnimatePresence>
      {open && caseStudy && (
        <motion.div
          ref={dialogRef}
          className="fixed inset-0 z-[10000] overflow-y-auto bg-bg-primary/90 px-4 py-8 md:px-10 md:py-12"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            tabIndex={-1}
            aria-modal="true"
            aria-labelledby="case-study-title"
            className="mx-auto min-h-[80vh] max-w-6xl overflow-hidden rounded-[2rem] border border-border bg-bg-primary shadow-[0_30px_150px_rgba(0,0,0,0.65)]"
            initial={shouldReduceMotion ? { opacity: 1 } : { y: 40, opacity: 0 }}
            animate={shouldReduceMotion ? { opacity: 1 } : { y: 0, opacity: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { y: 40, opacity: 0 }}
            transition={{ duration: motionConfig.duration.normal, ease: motionConfig.ease.entrance }}
            onClick={(event) => event.stopPropagation()}
          >
            {/* ── Header ────────────────────────────────────────────── */}
            <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-border bg-bg-primary/95 backdrop-blur-sm border-border px-6 py-5 md:px-8 md:py-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-accent-primary">
                  Project Case Study
                </p>
                <h2 id="case-study-title" className="mt-2 text-2xl font-bold text-text-heading md:text-3xl lg:text-4xl">
                  {caseStudy.title}
                </h2>
                <p className="mt-2 max-w-2xl text-sm text-text-body md:text-base">
                  {caseStudy.tagline}
                </p>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border bg-bg-surface text-text-body transition hover:border-accent-primary hover:text-accent-primary focus-visible:outline-2 focus-visible:outline-accent-primary focus-visible:outline-offset-2"
                aria-label="Close case study"
              >
                <X size={20} strokeWidth={1.5} />
              </button>
            </div>

            {/* ── Content (spec order: §7 Information Hierarchy) ─────── */}
            <motion.div
              initial="hidden"
              animate="visible"
              variants={withReducedMotion(staggerGroup, shouldReduceMotion)}
              className="space-y-12 p-6 md:p-8 lg:p-10"
            >
              {caseStudy.logos?.length > 0 && (
                <div className="flex flex-wrap gap-3">
                  {caseStudy.logos.map(({ src, name }) => (
                    <img key={src} src={src} alt={name} width={128} height={56}
                      className="h-14 w-32 max-w-full rounded-lg bg-white p-2 object-contain" />
                  ))}
                </div>
              )}

              {/* 2. Overview — metadata cards per SPEC-12 §13 */}
              <OverviewSection overview={caseStudy.overview} />

              {/* 2b. Demo / Walkthrough — visual verification medium */}
              <DemoSection demoUrl={demoUrl} demoMedia={demoMedia} />

              {/* 3. Problem — SPEC-12 §14 */}
              <SectionGroup title="Problem" content={caseStudy.problem} />

              {/* 4. Challenges — SPEC-12 §15 */}
              <ChallengesSection challenges={caseStudy.challenges} />

              {/* 5. Engineering Decisions — SPEC-12 §16 */}
              <DecisionCards decisions={caseStudy.decisions || caseStudy.implementation} />

              {/* 6. Architecture — SPEC-12 §17 */}
              <ArchitectureSection content={caseStudy.architecture} />

              {/* 7. Implementation — SPEC-12 §18 */}
              <ImplementationSection implementation={caseStudy.implementation} />

              {/* 8. Gallery — SPEC-12 §19 */}
              {(caseStudy.artifacts?.length || !demoMedia?.gallery?.length) && (
                <GallerySection artifacts={caseStudy.artifacts} projectId={projectId} />
              )}

              {/* 9. Reflection — SPEC-12 §20 */}
              <SectionGroup title="Reflection" content={caseStudy.reflection} />

              {/* 10. Future Improvements — SPEC-12 §21 */}
              <FutureWorkSection items={caseStudy.futureImprovements} />
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
