/* 04_Component_Spec.md §3 — ProjectCard */
/* White Editorial Canvas (High-Contrast Clean Exhibition) */

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, ExternalLink, Github, Play } from "lucide-react";
import Tag from "@/components/ui/Tag";
import SpotlightCard from "@/components/reactbits/SpotlightCard";
import Magnet from "@/components/reactbits/Magnet";

export default function ProjectCard({
  id,
  title,
  subtitle,
  focusDescription,
  highlights,
  techTags,
  thumbnail,
  demoUrl,
  demoMedia,
  repoUrl,
  onOpen,
  onPrefetch,
  isFeatured = false,
  reduceMotion = false,
  inStack = false,
}) {
  const [imgError, setImgError] = useState(false);
  const isInteractive = typeof onOpen === "function";
  const morph = isInteractive && !reduceMotion && !inStack;

  /* Warm the case-study chunk as soon as the user shows intent */
  const handlePrefetch = () => {
    if (typeof onPrefetch === "function") onPrefetch();
  };

  return (
    <motion.article
      layout={morph}
      layoutId={morph ? `project-card-${id}` : undefined}
      className={`group relative rounded-3xl border border-border-warm hover:border-ink/40 bg-white text-ink transition-all duration-400 ease-out overflow-hidden shadow-[0_4px_24px_rgba(0,0,0,0.05),0_1px_3px_rgba(0,0,0,0.03)] hover:shadow-[0_24px_55px_rgba(0,0,0,0.11),0_4px_16px_rgba(0,0,0,0.05)] ${reduceMotion || inStack ? "" : "hover:-translate-y-1.5"} h-full flex ${
        isFeatured ? "flex-col lg:flex-row" : "flex-col"
      } focus-within:ring-2 focus-within:ring-ink/70 ${isInteractive ? "cursor-pointer" : ""}`}
      onMouseEnter={handlePrefetch}
      onTouchStart={handlePrefetch}
    >
      {isInteractive && <button type="button" onClick={(event) => onOpen(id, event.currentTarget)} onFocus={handlePrefetch} className="absolute inset-0 z-10 h-full w-full cursor-pointer rounded-3xl bg-transparent text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ink" aria-label={`Open details for ${title}`} />}
      <SpotlightCard
        className={`h-full w-full flex ${isFeatured ? "flex-col lg:flex-row" : "flex-col"}`}
        spotlightColor="rgba(232, 97, 58, 0.05)"
        borderColor="rgba(17, 17, 16, 0.18)"
      >
        {/* Thumbnail Area */}
        <div
          className={`relative overflow-hidden bg-[#0d0d0c] ${
            isFeatured
              ? "w-full lg:w-3/5 min-h-[260px] lg:min-h-[380px] border-b lg:border-b-0 lg:border-r border-border-warm"
              : "w-full aspect-video border-b border-border-warm"
          }`}
        >
          {!imgError ? (
            <motion.img
              layout={morph}
              layoutId={morph ? `project-image-${id}` : undefined}
              src={thumbnail}
              alt={`${title} project thumbnail`}
              className={`w-full h-full transition-transform duration-700 ease-out group-hover:scale-[1.02] group-focus-within:scale-[1.02] ${isFeatured ? "object-contain" : "object-cover object-top"}`}
              onError={() => setImgError(true)}
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-[#141412] p-6">
              <span className="text-white font-semibold text-lg">
                {title}
              </span>
            </div>
          )}

          <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100" />
          <div className="absolute bottom-0 left-0 right-0 p-4 opacity-0 transition-all duration-300 translate-y-3 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100">
            <div className="inline-block rounded-xl bg-ink text-white px-4 py-2 text-xs font-black uppercase tracking-wider shadow-[0_4px_16px_rgba(0,0,0,0.5)]">
              {isFeatured ? "Read full case study ↗" : "Read case study ↗"}
            </div>
          </div>
        </div>

        {/* Content Area on Pure White Ground */}
        <div
          data-copy
          className={`flex flex-col justify-between ${
            isFeatured ? "w-full lg:w-2/5 p-6 lg:p-8" : "w-full p-6"
          } gap-6 h-full bg-white`}
        >
          <div>
            <h3
              className={`font-black text-ink-heading tracking-tight mb-1 ${
                isFeatured ? "text-2xl lg:text-3xl" : "text-xl"
              }`}
            >
              {title}
            </h3>
            {subtitle && <p className="mb-3 text-sm font-semibold text-[#a03b20]">{subtitle}</p>}

            <p className="text-[#42403b] text-sm leading-relaxed mb-4">
              {focusDescription}
            </p>

            {highlights && highlights.length > 0 && (
              <ul className="space-y-1.5 mb-5">
                {highlights.map((h, i) => (
                  <li key={i} className="text-[#4e4c46] text-xs sm:text-sm flex gap-2 leading-relaxed font-sans">
                    <span className="text-[#e8613a] font-bold shrink-0">•</span>
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            )}

            <div className="flex flex-wrap gap-1.5 sm:gap-2 mb-4">
              {techTags.map((tag) => (
                <Tag
                  key={tag}
                  className="bg-canvas-alt text-ink font-mono text-[11px] font-bold border border-border-warm-soft hover:bg-ink hover:text-white hover:border-ink transition-all duration-200"
                >
                  {tag}
                </Tag>
              ))}
            </div>

          </div>

          {/* Action Links */}
          {(isInteractive || demoUrl || demoMedia?.walkthroughUrl || repoUrl) && (
            <div className="pointer-events-none relative z-20 flex flex-wrap items-center gap-2 pt-4 border-t border-black/[0.08] [&_a]:pointer-events-auto">
              {/* Visual only: clicks fall through to the card's full-size button. */}
              {isInteractive && (
                <span aria-hidden="true" className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-ink text-white">
                  Case study
                  <ArrowUpRight size={13} strokeWidth={2.5} />
                </span>
              )}
              {demoUrl && (
                <Magnet padding={20} magnetStrength={3.5}>
                  <a
                    href={demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold border border-black/25 text-ink hover:border-black hover:bg-black/5 transition-all duration-300"
                    aria-label={`View ${title} live demo`}
                  >
                    <ExternalLink size={13} strokeWidth={2.5} />
                    Demo
                  </a>
                </Magnet>
              )}
              {!demoUrl && demoMedia?.walkthroughUrl && (
                <Magnet padding={20} magnetStrength={3.5}>
                  <a
                    href={demoMedia.walkthroughUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold border border-black/25 text-ink hover:border-black hover:bg-black/5 transition-all duration-300"
                    aria-label={`Watch ${title} walkthrough`}
                  >
                    <Play size={13} strokeWidth={2.5} className="fill-current" />
                    Walkthrough
                  </a>
                </Magnet>
              )}
              {repoUrl && (
                <Magnet padding={20} magnetStrength={3.5}>
                  <a
                    href={repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold border border-black/25 text-ink hover:border-black hover:bg-black/5 transition-all duration-300"
                    aria-label={`View ${title} source code on GitHub`}
                  >
                    <Github size={13} strokeWidth={2.5} />
                    Code
                  </a>
                </Magnet>
              )}
              {!demoUrl && demoMedia?.walkthroughUrl && demoMedia.gallery?.length > 0 && (
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#7a7870]">
                  +{demoMedia.gallery.length} screens
                </span>
              )}
            </div>
          )}
        </div>
      </SpotlightCard>
    </motion.article>
  );
}