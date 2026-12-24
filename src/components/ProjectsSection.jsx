/* 04_Component_Spec.md §4 — ProjectsSection */
/* White Editorial Canvas (High-Contrast Clean Exhibition) */

import { lazy, Suspense, useCallback, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import ProjectCard from "@/components/ProjectCard";
import ProjectStack from "@/components/ProjectStack";
import { useDeckSize, useStacked } from "@/hooks/useStacked";
import ClickSpark from "@/components/reactbits/ClickSpark";
import Magnet from "@/components/reactbits/Magnet";
import Waves from "@/components/reactbits/Waves";
import projects from "@/data/projects";
import { Layers, Cpu, Globe } from "lucide-react";

// The case-study modal (panel UI + ~40 kB of narrative data) is only ever
// needed after a card is opened, so it lives in its own lazily-fetched chunk.
const CaseStudyPanel = lazy(() => import("./CaseStudyPanel"));

/* Filter categories are derived from the project data (`p.category`), so
   adding/removing a project never requires editing a hardcoded id list. */
const FILTER_META = {
  all: { label: "All Systems", icon: Layers },
  ai: { label: "Applied AI & CV", icon: Cpu },
  web: { label: "Full-Stack Web", icon: Globe },
};

const CATEGORY_ORDER = ["ai", "web"];

const FILTER_OPTIONS = [
  { id: "all", ...FILTER_META.all, count: projects.length },
  ...CATEGORY_ORDER.map((id) => ({
    id,
    ...FILTER_META[id],
    count: projects.filter((p) => p.category === id).length,
  })).filter((option) => option.count > 0),
];

/* Bento column spans applied positionally to the "All" grid, so the layout
   stays data-driven instead of indexing projects by hardcoded id. */
const BENTO_SPANS = ["lg:col-span-12", "lg:col-span-6", "lg:col-span-6", "lg:col-span-6", "lg:col-span-6"];

export default function ProjectsSection() {
  const [selectedProject, setSelectedProject] = useState(null);
  const [hasOpenedPanel, setHasOpenedPanel] = useState(false);
  const openerRef = useRef(null);
  const [activeFilter, setActiveFilter] = useState("all");
  const reduceMotion = useReducedMotion();
  const canSlide = useDeckSize() && activeFilter === "all";
  const defaultSlides = useStacked();
  const [view, setView] = useState(() => {
    try { return localStorage.getItem("project-view"); }
    catch { return null; }
  });
  const showStack = canSlide && (view === "slides" || (view !== "grid" && defaultSlides));
  const switchView = () => {
    const next = showStack ? "grid" : "slides";
    setView(next);
    try { localStorage.setItem("project-view", next); }
    catch { /* Storage blocked: keep the selection for this page. */ }
  };

  /* Pass project id from card, find full object in projects array */
  const openProject = useCallback((projectId, opener) => {
    openerRef.current = opener;
    const project = projects.find((p) => p.id === projectId);
    if (project) {
      setHasOpenedPanel(true);
      setSelectedProject(project);
    }
  }, []);

  /* Warm the lazily-loaded case-study chunk on hover/focus so opening feels instant */
  const preloadCaseStudy = useCallback(() => {
    import("./CaseStudyPanel");
  }, []);

  const closeProject = useCallback(() => {
    setSelectedProject(null);
  }, []);


  if (!projects || projects.length === 0) return null;

  /* Filter logic — category-based, never keyed to hardcoded project ids */
  const filteredProjects =
    activeFilter === "all"
      ? projects
      : projects.filter((p) => p.category === activeFilter);

  return (
    <section className="relative border-t border-border-warm">
      {/* ── Main Section Ground: Pure Warm White Canvas with ClickSpark Interactivity ── */}
      <ClickSpark sparkColor="#e8613a" sparkSize={11} sparkRadius={22} sparkCount={9} duration={400}>
        <div className={`relative bg-canvas-white text-ink pt-14 sm:pt-24 overflow-clip ${showStack ? "" : "pb-16 sm:pb-20"}`}>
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

          {/* Subtle Architectural Warm Radial Wash */}
          <div
            className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-6xl h-[600px] bg-[radial-gradient(ellipse_70%_45%_at_50%_0%,rgba(232,97,58,0.04),transparent_70%)]"
            aria-hidden="true"
          />

          {/* Ambient Corner Atmosphere */}
          <div
            className="pointer-events-none absolute bottom-10 right-0 w-[500px] h-[500px] bg-[radial-gradient(circle,rgba(0,0,0,0.02),transparent_60%)]"
            aria-hidden="true"
          />

          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 z-10">
            {/* Section Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 sm:mb-16">
              <div>
                <div className="flex items-center gap-6">
                  <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-[-0.04em] text-ink-heading leading-[1.08]">
                    Featured Works
                  </h2>
                  {canSlide && (
                    <button
                      type="button"
                      onClick={switchView}
                      className="min-h-11 cursor-pointer whitespace-nowrap text-sm font-semibold text-[#a03b20] underline underline-offset-4 hover:text-ink active:underline-offset-2 focus-visible:outline-ink"
                    >
                      {showStack ? "Grid view" : "Enable slides"}
                    </button>
                  )}
                </div>
                <p className="text-sm sm:text-base lg:text-lg text-ink-body font-normal leading-relaxed max-w-2xl mt-3">
                  Case studies covering the problem, implementation decisions, and what each project delivered.
                </p>
              </div>

              {/* Filter Tabs Capsule with React Bits Magnet */}
              <div className="flex items-center gap-1.5 p-1.5 rounded-2xl bg-canvas-alt border border-border-warm-soft self-start md:self-auto shadow-sm">
                {FILTER_OPTIONS.map((tab) => {
                  const isActive = activeFilter === tab.id;
                  const Icon = tab.icon;
                  return (
                    <Magnet key={tab.id} padding={20} magnetStrength={3}>
                      <button
                        onClick={() => setActiveFilter(tab.id)}
                        aria-pressed={isActive}
                        className={`relative flex items-center gap-1.5 lg:whitespace-nowrap px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all duration-300 ${
                          isActive
                            ? "text-white font-bold"
                            : "text-[#5e5c54] hover:text-ink hover:bg-black/[0.04]"
                        }`}
                      >
                        {isActive && (
                          <motion.div
                            layoutId={reduceMotion ? undefined : "activeFilterPill"}
                            className="absolute inset-0 rounded-xl bg-ink shadow-[0_4px_14px_rgba(0,0,0,0.22)]"
                            transition={{ type: "spring", stiffness: 420, damping: 32 }}
                          />
                        )}
                        <span className="relative z-10 flex items-center gap-1.5">
                          <Icon size={14} className={isActive ? "text-[#e8613a]" : ""} />
                          <span>{tab.label}</span>
                          <span
                            className={`text-[10px] px-1.5 py-0.5 rounded-md font-mono transition-colors ${
                              isActive
                                ? "bg-white/20 text-white font-black"
                                : "bg-black/[0.06] text-[#5e5c54]"
                            }`}
                          >
                            {tab.count}
                          </span>
                        </span>
                      </button>
                    </Magnet>
                  );
                })}
              </div>
            </div>

          {/* Asymmetric Bento Magazine Exhibition Grid */}
          <motion.div layout={!reduceMotion && !showStack} className="space-y-6 sm:space-y-8">
            <AnimatePresence mode={reduceMotion ? undefined : "popLayout"} initial={!reduceMotion}>
              {showStack ? (
                <motion.div key="all-stack" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <ProjectStack projects={projects} onOpen={openProject} onPrefetch={preloadCaseStudy} />
                </motion.div>
              ) : activeFilter === "all" ? (
                /* ── Full Editorial Bento Layout ── */
                <motion.div
                  key="all-bento"
                  initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                  animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
                  exit={reduceMotion ? undefined : { opacity: 0, y: -16 }}
                  transition={reduceMotion ? undefined : { duration: 0.35 }}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch"
                >
                  {projects.map((project, index) => {
                    const span = BENTO_SPANS[index % BENTO_SPANS.length];
                    return (
                      <div key={project.id} className={span}>
                        <ProjectCard
                          {...project}
                          onOpen={openProject}
                          onPrefetch={preloadCaseStudy}
                          isFeatured={span.includes("col-span-12")}
                          reduceMotion={reduceMotion}
                        />
                      </div>
                    );
                  })}
                </motion.div>
              ) : (
                /* ── Filtered Layout (Clean Grid of matching items) ── */
                <motion.div
                  key={activeFilter}
                  initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                  animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
                  exit={reduceMotion ? undefined : { opacity: 0, y: -16 }}
                  transition={reduceMotion ? undefined : { duration: 0.35 }}
                  className={`grid gap-6 sm:gap-8 ${
                    filteredProjects.length === 1
                      ? "grid-cols-1 max-w-4xl mx-auto"
                      : "grid-cols-1 lg:grid-cols-2"
                  }`}
                >
                  {filteredProjects.map((project) => (
                    <ProjectCard
                      key={project.id}
                      {...project}
                      onOpen={openProject}
                      onPrefetch={preloadCaseStudy}
                      isFeatured={filteredProjects.length === 1}
                      reduceMotion={reduceMotion}
                    />
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
          </div>
        </div>
      </ClickSpark>

      {/* Case Study Full-Screen Modal (lazy chunk, warmed on card hover) */}
      {hasOpenedPanel && (
        <Suspense fallback={null}>
          <CaseStudyPanel
            projectId={selectedProject?.id}
            demoUrl={selectedProject?.demoUrl}
            demoMedia={selectedProject?.demoMedia}
            open={Boolean(selectedProject)}
            onClose={closeProject}
            opener={openerRef.current}
          />
        </Suspense>
      )}
    </section>
  );
}
