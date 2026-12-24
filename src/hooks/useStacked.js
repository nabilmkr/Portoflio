import { useSyncExternalStore } from "react";

/* Pinned stacking needs room for a whole card; everything else scrolls normally. */
const query = window.matchMedia(
  "(min-width: 1280px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)"
);
const subscribe = (notify) => {
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
};

export const useStacked = () => useSyncExternalStore(subscribe, () => query.matches);
