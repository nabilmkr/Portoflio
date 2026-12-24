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
  const panelRef = useRef(null);
  const runwayRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: runwayRef, offset: ["start end", "end end"] });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.93]);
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
        style={pinned ? { scale, transformOrigin: "50% calc(100% - 50vh)" } : { scale: 1 }}
        className={`isolate overflow-clip ${pinned ? "sticky" : "relative"} ${
          stacked ? "min-h-screen" : ""
        } ${stacked && !first ? "rounded-t-[2rem] ring-1 ring-white/20 shadow-[0_-24px_60px_rgba(0,0,0,0.35)]" : ""} ${className}`}
      >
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
