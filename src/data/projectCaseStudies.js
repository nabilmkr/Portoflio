/* SPEC-13 — Project Content Specification
 * Source of truth for all project narratives.
 * Priority: SPEC-13 > SPEC-12 > SPEC-11 > SPEC-10 > ... > SPEC-01 (per 05_Tech_Spec.md source priority)
 *
 * Narrative data is split per project under ./caseStudies and composed here
 * into a single id-keyed map consumed by CaseStudyPanel.
 */

import { gapSense } from "@/data/caseStudies/gapSense";
import { cuanify } from "@/data/caseStudies/cuanify";
import { luxeNews } from "@/data/caseStudies/luxeNews";
import { smartFanControl } from "@/data/caseStudies/smartFanControl";

import { qid } from "@/data/caseStudies/qid";

const caseStudies = {
  qid,
  "gap-sense": gapSense,
  cuanify,
  "luxe-news": luxeNews,
  "smart-fan-control": smartFanControl,
};

export default caseStudies;
