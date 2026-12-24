/* SPEC-12 §13–21 — Case Study content sections
/* Sub-components rendered in order by CaseStudyPanel per SPEC-13 §7.
/* Kept in a dedicated module so the panel shell stays small and readable. */

import { motion } from "framer-motion";
import { Calendar, Users, Clock, Database, Layers, ExternalLink } from "lucide-react";
import { fadeInUp } from "@/styles/motion";
import { useMotionVariants } from "@/hooks/useMotionVariants";

/* ------------------------------------------------------------------ */
/* 2. Overview Section — SPEC-12 §13                                  */
/* 5 metadata cards max: Role, Duration, Team Size, Status, Database    */
/* ------------------------------------------------------------------ */

export function OverviewSection({ overview }) {
  const [sectionVariants] = useMotionVariants(fadeInUp);
  if (!overview) return null;

  const cards = [
    { label: "Role", value: overview.role, icon: Layers },
    { label: "Duration", value: overview.duration, icon: Clock },
    { label: "Team Size", value: overview.teamSize && `${overview.teamSize} members`, icon: Users },
    { label: "Status", value: overview.status, icon: Calendar },
    { label: "Database", value: overview.database, icon: Database },
  ];

  return (
    <motion.section variants={sectionVariants} className="space-y-4">
      <h3 className="text-xl font-semibold text-text-heading md:text-2xl">Overview</h3>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {cards.filter(({ value }) => value).map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="rounded-2xl border border-border bg-bg-surface p-4 text-center"
          >
            <Icon size={16} strokeWidth={1.5} className="mx-auto mb-2 text-accent-primary" aria-hidden="true" />
            <p className="text-xs text-text-body uppercase tracking-wider">{label}</p>
            <p className="mt-1 text-sm font-medium text-text-heading">{value}</p>
          </div>
        ))}
      </div>
      {/* Primary Technologies */}
      <div className="rounded-2xl border border-border bg-bg-surface p-4">
        <p className="text-xs text-text-body uppercase tracking-wider mb-3">Technologies</p>
        <div className="flex flex-wrap gap-2">
          {(overview.technologies || []).map((tech) => (
            <span
              key={tech}
              className="inline-block px-3 py-1 text-xs font-medium text-accent-primary bg-bg-primary border border-border rounded-full"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>
    </motion.section>
  );
}

/* ------------------------------------------------------------------ */
/* 2b. Demo / Walkthrough — visual verification medium                 */
/* Rendered right after Overview so a recruiter can SEE the product    */
/* (live demo link, captured walkthrough video, and screenshot        */
/* gallery) even when no hosted deployment is available.              */
/* ------------------------------------------------------------------ */

export function DemoSection({ demoUrl, demoMedia }) {
  const [sectionVariants] = useMotionVariants(fadeInUp);
  if (!demoUrl && !demoMedia) return null;

  const { status, walkthroughUrl, poster, note, gallery } = demoMedia || {};
  const hasGallery = Array.isArray(gallery) && gallery.length > 0;

  const heading = demoUrl ? "Live Demo" : walkthroughUrl ? "Walkthrough" : "Visual Verification";

  return (
    <motion.section variants={sectionVariants} className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <h3 className="text-xl font-semibold text-text-heading md:text-2xl">
          {heading}
        </h3>
        {status && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-accent-primary/40 bg-accent-primary/10 px-3 py-1 text-[11px] font-mono font-bold uppercase tracking-wider text-accent-primary">
            <span className="h-1.5 w-1.5 rounded-full bg-accent-primary" aria-hidden="true" />
            {status}
          </span>
        )}
      </div>

      {demoUrl && (
        <a
          href={demoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-lg bg-accent-primary px-5 py-2.5 text-sm font-semibold text-[#141412] transition-colors duration-300 hover:bg-accent-primary/90"
        >
          <ExternalLink size={16} strokeWidth={2} aria-hidden="true" />
          Open live demo
        </a>
      )}

      {walkthroughUrl && (
        <div className="overflow-hidden rounded-2xl border border-border bg-black">
          <video
            controls
            playsInline
            preload="metadata"
            poster={poster || undefined}
            aria-label="Recorded product walkthrough"
            className="mx-auto max-h-[70vh] w-full bg-black object-contain"
          >
            <source src={walkthroughUrl} type="video/mp4" />
            Your browser does not support the video tag.
          </video>
        </div>
      )}

      {note && <p className="text-sm leading-relaxed text-text-body">{note}</p>}

      {hasGallery && (
        <div className="space-y-3">
          <p className="text-xs uppercase tracking-wider text-text-body">
            Screens ({gallery.length})
          </p>
          <div className="columns-1 gap-4 sm:columns-2">
            {gallery.map((shot, index) => (
              <figure
                key={index}
                className="mb-4 break-inside-avoid overflow-hidden rounded-2xl border border-border bg-bg-surface"
              >
                <a href={shot.src} target="_blank" rel="noopener noreferrer" className="block">
                  <img
                    src={shot.src}
                    alt={shot.title}
                    loading="lazy"
                    className="w-full bg-black/40 object-contain transition-opacity duration-300 hover:opacity-90"
                  />
                </a>
                <figcaption className="space-y-1 p-4">
                  <h4 className="text-sm font-semibold text-text-heading">{shot.title}</h4>
                  {shot.description && (
                    <p className="text-xs leading-relaxed text-text-body">{shot.description}</p>
                  )}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      )}
    </motion.section>
  );
}

/* ------------------------------------------------------------------ */
/* 3 & 9. Generic SectionGroup (Problem, Reflection)                  */
/* SPEC-12 §14 Problem, §20 Reflection                                 */
/* ------------------------------------------------------------------ */

export function SectionGroup({ title, content }) {
  const [sectionVariants] = useMotionVariants(fadeInUp);
  if (!content) return null;
  return (
    <motion.section variants={sectionVariants} className="space-y-4">
      <h3 className="text-xl font-semibold text-text-heading md:text-2xl">{title}</h3>
      <p className="text-text-body leading-relaxed">{content}</p>
    </motion.section>
  );
}

/* ------------------------------------------------------------------ */
/* 6. Architecture Section — Structured System Architecture Cards     */
/* Organizes dataflow pipeline into layered system stages             */
/* ------------------------------------------------------------------ */

export function ArchitectureSection({ content }) {
  const [sectionVariants] = useMotionVariants(fadeInUp);
  if (!content) return null;

  const rawSteps = typeof content === "string" && content.includes(" → ")
    ? content.split(" → ")
    : null;

  return (
    <motion.section variants={sectionVariants} className="space-y-4">
      <h3 className="text-xl font-semibold text-text-heading md:text-2xl">System Architecture</h3>

      {rawSteps ? (
        <div className="rounded-2xl border border-border bg-bg-surface p-5 md:p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {rawSteps.map((step, idx) => (
              <div
                key={idx}
                className="relative rounded-xl border border-border bg-bg-primary/80 p-4 transition-all duration-300 hover:border-accent-primary/30 flex flex-col justify-between gap-3 group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono uppercase tracking-widest text-accent-primary">
                    Stage 0{idx + 1}
                  </span>
                  {idx < rawSteps.length - 1 && (
                    <span className="text-text-body/30 text-xs font-mono group-hover:text-accent-primary transition-colors">
                      ↓ next
                    </span>
                  )}
                </div>
                <p className="text-sm font-medium text-text-heading leading-snug">
                  {step}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <p className="text-text-body leading-relaxed">{content}</p>
      )}
    </motion.section>
  );
}

/* ------------------------------------------------------------------ */
/* 4. Challenges — SPEC-12 §15                                        */
/* Format: Challenge → Why difficult → Solution → Outcome              */
/* Max 4 cards                                                         */
/* ------------------------------------------------------------------ */

export function ChallengesSection({ challenges }) {
  const [sectionVariants] = useMotionVariants(fadeInUp);
  if (!challenges || challenges.length === 0) return null;

  const visible = challenges.slice(0, 4);

  return (
    <motion.section variants={sectionVariants} className="space-y-4">
      <h3 className="text-xl font-semibold text-text-heading md:text-2xl">Challenges</h3>
      <div className="space-y-4">
        {visible.map((item, index) => (
          <div
            key={index}
            className="rounded-2xl border border-border bg-bg-surface p-5 space-y-3"
          >
            <div className="flex items-start gap-3">
              <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent-primary/10 text-xs font-bold text-accent-primary">
                {index + 1}
              </span>
              <p className="text-sm font-semibold text-text-heading">{item.challenge}</p>
            </div>
            {item.why && (
              <p className="pl-8 text-xs text-text-body">
                <span className="font-medium text-accent-primary">Why: </span>
                {item.why}
              </p>
            )}
            {(item.response || item.outcome) && (
              <div className="pl-8 border-l-2 border-border space-y-2">
                {item.response && (
                  <p className="text-xs text-text-body">
                    <span className="font-medium text-text-heading">Response: </span>
                    {item.response}
                  </p>
                )}
                {item.outcome && (
                  <p className="text-xs text-text-body">
                    <span className="font-medium text-text-heading">Outcome: </span>
                    {item.outcome}
                  </p>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </motion.section>
  );
}

/* ------------------------------------------------------------------ */
/* 5. Engineering Decisions — SPEC-12 §16                              */
/* Format: Technology → Reason → Trade-off → Contribution             */
/* Max 6 cards                                                         */
/* ------------------------------------------------------------------ */

export function DecisionCards({ decisions }) {
  const [sectionVariants] = useMotionVariants(fadeInUp);
  if (!decisions || decisions.length === 0) return null;

  const items = decisions.slice(0, 6);

  return (
    <motion.section variants={sectionVariants} className="space-y-4">
      <h3 className="text-xl font-semibold text-text-heading md:text-2xl">Engineering Decisions</h3>
      <div className="grid gap-4 md:grid-cols-2">
        {items.map((item, index) => (
          <div
            key={index}
            className="rounded-2xl border border-border bg-bg-surface p-5 space-y-2"
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-accent-primary">
              {item.area || (Array.isArray(item.technology) ? item.technology.join(", ") : item.technology)}
            </p>
            <div className="space-y-1">
              {item.area && item.technology && (
                <p className="text-sm font-medium text-text-heading">
                  {Array.isArray(item.technology) ? item.technology.join(", ") : item.technology}
                </p>
              )}
              {item.reason && (
                <p className="text-sm font-medium text-text-heading">
                  {item.reason}
                </p>
              )}
              {(item.responsibility || item.contribution) && (
                <p className="text-sm text-text-body leading-relaxed">
                  {item.responsibility || item.contribution}
                </p>
              )}
              {item.tradeoff && (
                <p className="text-xs text-text-body/70 italic">
                  Tradeoff: {item.tradeoff}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </motion.section>
  );
}

/* ------------------------------------------------------------------ */
/* 7. Implementation — SPEC-12 §18                                     */
/* Accordion per area: What → How → Why                                */
/* ------------------------------------------------------------------ */

export function ImplementationSection({ implementation }) {
  const [sectionVariants] = useMotionVariants(fadeInUp);
  if (!implementation || implementation.length === 0) return null;

  return (
    <motion.section variants={sectionVariants} className="space-y-4">
      <h3 className="text-xl font-semibold text-text-heading md:text-2xl">Implementation</h3>
      <div className="grid gap-3 md:grid-cols-2">
        {implementation.map((item, index) => (
          <div
            key={index}
            className="rounded-2xl border border-border bg-bg-surface p-5 space-y-2"
          >
            <p className="text-sm font-semibold text-text-heading">{item.area}</p>
            {item.technology && (
              <p className="text-xs text-accent-primary font-medium">
                {Array.isArray(item.technology) ? item.technology.join(", ") : item.technology}
              </p>
            )}
            {item.responsibility && (
              <p className="text-sm text-text-body leading-relaxed">{item.responsibility}</p>
            )}
          </div>
        ))}
      </div>
    </motion.section>
  );
}

/* ------------------------------------------------------------------ */
/* 8. Gallery / Artifacts — SPEC-12 §19                              */
/* Renders image/diagram grid if available, clean fallback if empty   */
/* ------------------------------------------------------------------ */

export function GallerySection({ artifacts, projectId }) {
  const [sectionVariants] = useMotionVariants(fadeInUp);
  if (!artifacts || artifacts.length === 0) {
    return (
      <motion.section variants={sectionVariants} className="space-y-4">
        <h3 className="text-xl font-semibold text-text-heading md:text-2xl">Project Artifacts</h3>
        <div className="rounded-2xl border border-border bg-bg-surface p-6 text-center">
          <p className="text-sm text-text-body mb-2">
            Technical architecture & system deliverables for <span className="text-accent-primary font-medium">{projectId}</span>.
          </p>
          <p className="text-xs text-text-body/60">
            Detailed flowcharts, API endpoints, and database schemas available upon request.
          </p>
        </div>
      </motion.section>
    );
  }

  return (
    <motion.section variants={sectionVariants} className="space-y-4">
      <h3 className="text-xl font-semibold text-text-heading md:text-2xl">Project Artifacts</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {artifacts.map((art, index) => (
          <div key={index} className="rounded-2xl border border-border bg-bg-surface overflow-hidden group transition-all duration-300 hover:border-accent-primary/40">
            {art.image && (
              <div className="relative aspect-video bg-bg-primary overflow-hidden">
                <img
                  src={art.image}
                  alt={art.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
              </div>
            )}
            <div className="p-4 space-y-1">
              <h4 className="text-sm font-semibold text-text-heading">{art.title}</h4>
              {art.description && <p className="text-xs text-text-body leading-relaxed">{art.description}</p>}
            </div>
          </div>
        ))}
      </div>
    </motion.section>
  );
}

/* ------------------------------------------------------------------ */
/* 10. Future Work — SPEC-12 §21                                       */
/* Max 4 items                                                         */
/* ------------------------------------------------------------------ */

export function FutureWorkSection({ items }) {
  const [sectionVariants] = useMotionVariants(fadeInUp);
  if (!items || items.length === 0) return null;

  const visible = items.slice(0, 4);

  return (
    <motion.section variants={sectionVariants} className="space-y-4">
      <h3 className="text-xl font-semibold text-text-heading md:text-2xl">Future Improvements</h3>
      <ul className="space-y-2 rounded-2xl border border-border bg-bg-surface p-5">
        {visible.map((item, index) => (
          <li key={index} className="flex items-start gap-3 text-sm text-text-body">
            <span className="mt-0.5 shrink-0 text-accent-primary" aria-hidden="true">→</span>
            {item}
          </li>
        ))}
      </ul>
    </motion.section>
  );
}
