import { useSyncExternalStore } from "react";

/* Pinned stacking needs room for a whole card; everything else scrolls normally. */
const desktop = window.matchMedia("(min-width: 1280px) and (min-height: 640px)");
const subscribe = (notify) => {
  desktop.addEventListener("change", notify);
  return () => desktop.removeEventListener("change", notify);
};

export const useStacked = () => useSyncExternalStore(subscribe, () => desktop.matches);
