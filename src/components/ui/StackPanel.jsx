import { useEffect, useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useStacked } from "@/hooks/useStacked";

/* One page section in the scroll stack. The panel scrolls through its content,
 * pins when its bottom edge reaches the viewport bottom, then recedes while the
 * next panel slides over it. The outer element never sticks, so #hash links and
 * the scroll-spy keep reading its true position. */
export default function StackPanel({ id, className = "", first = false, last = false, children }) {
  const stacked = useStacked();
  const pinned = stacked && !last;
  const sectionRef = useRef(null);
  const panelRef = useRef(null);
  const runwayRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: runwayRef, offset: ["start end", "end end"] });
  const { scrollYProgress: entry } = useScroll({ target: sectionRef, offset: ["start end", "start 0.12"] });
  // Tilt away from the top edge so long sections never cross the perspective plane.
  const transform = useTransform(() => {
    const remaining = first ? 0 : 1 - entry.get();
    const exit = last ? 0 : scrollYProgress.get();
    if (remaining > 0) return `perspective(1800px) rotateX(${-16 * remaining}deg) scale(${1 - 0.16 * remaining})`;
    return exit > 0 ? `scale(${1 - exit * 0.07})` : "none";
  });
  const origin = useTransform(entry, (p) => p < 1 && !first ? "50% 0%" : "50% calc(100% - 50vh)");
  const dim = useTransform(scrollYProgress, [0, 1], [0, 0.6]);
  /* Hidden until the panel recedes, or it would square off the rounded top corners. */
  const backdrop = useTransform(scrollYProgress, (p) => (p > 0 ? "visible" : "hidden"));

  useEffect(() => {
    const panel = panelRef.current;
    if (!pinned) return undefined;
    const observer = new ResizeObserver(() => {
      panel.style.top = `calc(100vh - ${panel.offsetHeight}px)`;
    });
    observer.observe(panel);
    return () => {
      observer.disconnect();
      panel.style.top = "";
    };
  }, [pinned]);

  /* Keyboard focus must not land underneath the panel that is sliding over. */
  const revealFocus = (event) => {
    if (!pinned || !event.target.matches(":focus-visible")) return;
    const covered = window.innerHeight - runwayRef.current.getBoundingClientRect().top;
    if (covered <= 0) return;
    window.scrollBy({ top: -covered, behavior: "instant" });
    event.target.scrollIntoView({ block: "nearest", behavior: "instant" });
  };

  return (
    <div
      ref={sectionRef}
      id={id}
      data-stack-panel
      className={`relative ${stacked ? (first ? "" : "-mt-[100vh]") : "scroll-mt-16"}`}
    >
      {pinned && (
        <motion.div
          data-backdrop
          aria-hidden="true"
          style={{ visibility: backdrop }}
          className={`pointer-events-none absolute inset-0 ${className}`}
        />
      )}
      <motion.div
        ref={panelRef}
        data-panel
        onFocus={revealFocus}
        style={stacked ? { transform, transformOrigin: origin } : { transform: "none" }}
        className={`isolate overflow-clip ${pinned ? "sticky" : "relative"} ${
          stacked ? "min-h-screen" : ""
        } ${stacked && !first ? "rounded-t-[2rem] ring-1 ring-white/20 shadow-[0_-24px_60px_rgba(0,0,0,0.35)]" : ""} ${className}`}
      >
        {/* The navbar floats 14px down from 1200px up; without this, text shows in the gap above it.
            It lives in the panel so it dims and scales along, and extends up to cover the scaling.
            Light sections only: on the dark ones it would visibly cut the contour lines. */}
        {!first && !last && (
          <div aria-hidden="true" className="pointer-events-none sticky top-0 z-40 hidden h-0 bg-inherit min-[1200px]:block">
            <div className="absolute inset-x-0 -top-24 h-[calc(6rem+14px)] bg-inherit" />
          </div>
        )}
        {children}
        {pinned && (
          <motion.div
            aria-hidden="true"
            style={{ opacity: dim }}
            className="pointer-events-none absolute inset-0 z-50 bg-black"
          />
        )}
      </motion.div>
      <div ref={runwayRef} aria-hidden="true" className={pinned ? "h-screen" : "hidden"} />
    </div>
  );
}
