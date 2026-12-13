import { useReducedMotion } from "framer-motion";
import { reducedMotionVariants } from "@/styles/motion";

/**
 * Resolve one or more framer-motion variant sets against the user's
 * `prefers-reduced-motion` setting in a single call.
 *
 * Every value passed in is returned unchanged when motion is allowed, or the
 * shared `reducedMotionVariants` no-op set when reduced motion is preferred —
 * so components never re-declare their own reduced-motion guard.
 *
 * @param {...object} variants one or more variant objects to guard
 * @returns {object[]} the guarded variants, in the same order
 *
 * @example
 * const [container, item] = useMotionVariants(staggerContainer, fadeInUp);
 */
export function useMotionVariants(...variants) {
  const shouldReduceMotion = useReducedMotion();
  const resolved = variants.map((variant) =>
    shouldReduceMotion ? reducedMotionVariants : variant
  );
  return resolved;
}

export default useMotionVariants;
