import { useSyncExternalStore } from "react";

/* Pinned stacking needs room for a whole card; everything else scrolls normally. */
const desktop = window.matchMedia("(min-width: 1280px) and (min-height: 640px)");
const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
const subscribe = (notify) => {
  desktop.addEventListener("change", notify);
  motion.addEventListener("change", notify);
  return () => {
    desktop.removeEventListener("change", notify);
    motion.removeEventListener("change", notify);
  };
};

export const useDeckSize = () => useSyncExternalStore(subscribe, () => desktop.matches);
export const useStacked = () => useSyncExternalStore(subscribe, () => desktop.matches && motion.matches);
