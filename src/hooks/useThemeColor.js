/* Syncs <meta name="theme-color"> with the active section's ground.
 *
 * The page is a three-act "bookend" layout — dark Hero, warm-white middle
 * sections, dark Contact/Footer — so a single pinned theme-color is always
 * wrong for two of the three acts. We watch which section crosses a thin
 * band just under the fixed navbar and repaint the browser chrome to match.
 *
 * 09_SEO_Accessibility_Spec.md — browser chrome / theme-color
 */

import { useEffect } from "react";
import { rafThrottle } from "../utils/performance";

/* id -> the ground colour that section paints. */
const ACT_GROUNDS = {
  hero: "#0d0d0c",
  projects: "#f8f8f6",
  skills: "#f8f8f6",
  experience: "#f8f8f6",
  contact: "#0d0d0c",
};

/* Probe just below the fixed navbar, where the "current" act visually starts. */
const PROBE_OFFSET = 72;

export function useThemeColor() {
  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    const meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) return undefined;

    const setColor = (color) => {
      if (color && meta.getAttribute("content") !== color) {
        meta.setAttribute("content", color);
      }
    };

    /* Resolve section elements live on every update: Projects/Skills/
       Experience/Contact are lazy-loaded, so they are not in the DOM at
       mount time and must be picked up once they appear. */
    const update = () => {
      let active = null;
      for (const id of Object.keys(ACT_GROUNDS)) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= PROBE_OFFSET) {
          active = id;
        }
      }
      setColor(ACT_GROUNDS[active || "hero"]);
    };

    const onScroll = rafThrottle(update);
    update();

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);
}
