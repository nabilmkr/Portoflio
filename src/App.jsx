/* Main App — 05_Tech_Spec.md §4 */
/* SPA, smooth-scroll navigation — 01_PRD.md §4 */
/* 05_Tech_Spec.md §2 — No routing lib, anchor tags + scroll-behavior: smooth */
/* 05_Tech_Spec.md §9 — Lazy-load non-critical sections via React.lazy() + Suspense */

import { Suspense, lazy, useEffect } from "react";
import { useReducedMotion } from "framer-motion";
import Lenis from "lenis";
import { ErrorBoundary } from "@/components/ErrorBoundary";

import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import StackPanel from "@/components/ui/StackPanel";
import { Analytics } from "@vercel/analytics/react";
import { useThemeColor } from "@/hooks/useThemeColor";

const ProjectsSection = lazy(() => import("@/components/ProjectsSection"));
const SkillsSection = lazy(() => import("@/components/SkillsSection"));
const ExperienceSection = lazy(() => import("@/components/ExperienceSection"));
const ContactSection = lazy(() => import("@/components/ContactSection"));

function SectionSkeleton() {
  return (
    <div data-loading className="py-16 md:py-24 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full animate-pulse">
      <div className="h-10 w-48 bg-ink/10 rounded-lg mb-4"></div>
      <div className="h-4 w-96 max-w-full bg-ink/10 rounded mt-2 mb-10"></div>
      <div className="h-64 bg-ink/10 rounded-2xl w-full"></div>
    </div>
  );
}

export default function App() {
  const shouldReduceMotion = useReducedMotion();
  useThemeColor();

  useEffect(() => {
    // Sections are lazy: positions are only final once every skeleton is gone.
    const id = window.location.hash.slice(1);
    if (!id) return undefined;
    const scrollToTarget = () => {
      const section = document.getElementById(id);
      if (!section) return true;
      if (document.querySelector("[data-loading]")) return false;
      section.scrollIntoView();
      return true;
    };
    if (scrollToTarget()) return undefined;
    const observer = new MutationObserver(() => {
      if (scrollToTarget()) observer.disconnect();
    });
    observer.observe(document.querySelector("main"), { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (shouldReduceMotion) {
      return undefined;
    }

    // Initialize Lenis for smooth scrolling. `autoRaf` lets Lenis drive its
    // own requestAnimationFrame loop, so smooth scrolling never depends on
    // GSAP being present on the critical path.
    const lenis = new Lenis({
      autoRaf: true,
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      syncTouch: false,
      touchMultiplier: 2,
    });

    let cancelled = false;
    let disposeScrollTrigger = () => {};

    // GSAP + ScrollTrigger are only needed to keep ScrollTrigger's internal
    // scroll position in sync with Lenis. They are imported in a separate,
    // lazily-fetched chunk *after* first paint so they never block the
    // initial render/parse of the entry bundle.
    const loadScrollTriggerBridge = async () => {
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled) return;

      gsap.registerPlugin(ScrollTrigger);

      const onScroll = () => ScrollTrigger.update();
      lenis.on("scroll", onScroll);

      disposeScrollTrigger = () => {
        lenis.off("scroll", onScroll);
        ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
      };
    };

    // Prefer idle time; fall back to a short timer on browsers without it.
    let idleHandle;
    let timerHandle;
    if ("requestIdleCallback" in window) {
      idleHandle = window.requestIdleCallback(loadScrollTriggerBridge, {
        timeout: 2500,
      });
    } else {
      timerHandle = window.setTimeout(loadScrollTriggerBridge, 1200);
    }

    return () => {
      cancelled = true;
      if (idleHandle && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleHandle);
      }
      if (timerHandle) {
        window.clearTimeout(timerHandle);
      }
      disposeScrollTrigger();
      lenis.destroy();
    };
  }, [shouldReduceMotion]);

  return (
    <div className="min-h-screen bg-canvas-white">
      <Navbar />
      <main className="bg-bg-primary">
        <StackPanel id="hero" first className="bg-bg-primary">
          <Hero />
        </StackPanel>
        <StackPanel id="projects" className="bg-canvas-white">
          <ErrorBoundary>
            <Suspense fallback={<SectionSkeleton />}>
              <ProjectsSection />
            </Suspense>
          </ErrorBoundary>
        </StackPanel>
        <StackPanel id="skills" className="bg-canvas-white">
          <ErrorBoundary>
            <Suspense fallback={<SectionSkeleton />}>
              <SkillsSection />
            </Suspense>
          </ErrorBoundary>
        </StackPanel>
        <StackPanel id="experience" className="bg-canvas-white">
          <ErrorBoundary>
            <Suspense fallback={<SectionSkeleton />}>
              <ExperienceSection />
            </Suspense>
          </ErrorBoundary>
        </StackPanel>
        <StackPanel id="contact" last className="bg-bg-primary">
          <ErrorBoundary>
            <Suspense fallback={<SectionSkeleton />}>
              <ContactSection />
            </Suspense>
          </ErrorBoundary>
        </StackPanel>
      </main>
      <Analytics />
    </div>
  );
}

