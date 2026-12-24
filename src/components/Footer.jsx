/* 04_Component_Spec.md §8 — Footer */
/* Editorial obsidian footer with smooth back-to-top and refined social links */

import { ArrowUp, Github, Linkedin, Mail, Phone, Sparkles } from "lucide-react";

/* lucide has no Fiverr mark. It is a wordmark, so it needs more width than the other icons. */
function FiverrIcon() {
  return (
    <svg viewBox="0 0 24 24" width={30} height={30} fill="currentColor" aria-hidden="true">
      <path d="M23.004 15.588a.995.995 0 1 0 .002-1.99.995.995 0 0 0-.002 1.99zm-.996-3.705h-.85c-.546 0-.84.41-.84 1.092v2.466h-1.61v-3.558h-.684c-.547 0-.84.41-.84 1.092v2.466h-1.61v-4.874h1.61v.74c.264-.574.626-.74 1.163-.74h1.972v.74c.264-.574.625-.74 1.162-.74h.527v1.316zm-6.786 1.501h-3.359c.088.546.43.858 1.006.858.43 0 .732-.175.83-.487l1.425.4c-.351.848-1.22 1.364-2.255 1.364-1.748 0-2.549-1.355-2.549-2.515 0-1.14.703-2.505 2.45-2.505 1.856 0 2.471 1.384 2.471 2.408 0 .224-.01.37-.02.477zm-1.562-.945c-.04-.42-.342-.81-.889-.81-.508 0-.81.225-.908.81h1.797zM7.508 15.44h1.416l1.767-4.874h-1.62l-.86 2.837-.878-2.837H5.72l1.787 4.874zm-6.6 0H2.51v-3.558h1.524v3.558h1.591v-4.874H2.51v-.302c0-.332.235-.536.606-.536h.918V8.412H2.85c-1.162 0-1.943.712-1.943 1.755v.4H0v1.316h.908v3.558z" />
    </svg>
  );
}

const SOCIAL_LINKS = [
  {
    icon: Github,
    href: "https://github.com/nabilmkr",
    ariaLabel: "GitHub profile",
  },
  {
    icon: Linkedin,
    href: "https://linkedin.com/in/nabil-makarim16",
    ariaLabel: "LinkedIn profile",
  },
  {
    icon: FiverrIcon,
    href: "https://www.fiverr.com/nabil_makarim16",
    ariaLabel: "Fiverr profile",
  },
  {
    icon: Mail,
    href: "mailto:nabilmkr16@gmail.com",
    ariaLabel: "Send email",
  },
  {
    icon: Phone,
    href: "https://wa.me/6285111310547",
    ariaLabel: "Contact via WhatsApp",
  },
];

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative text-white/70 z-10">
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-4 sm:pt-8 pb-12 md:pb-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center pb-10 border-b border-white/10 pt-8 border-t border-white/[0.08]">
          {/* Col 1: Identity & Motto */}
          <div className="md:col-span-6 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-accent-primary">
              <Sparkles size={13} />
              <span>Nabil Makarim</span>
            </div>
            <p className="text-base sm:text-lg font-bold text-text-heading">
              Building useful software for complex ideas.
            </p>
            <p className="text-xs text-white/60 italic">
              &ldquo;Aut viam inveniam, Aut Faciam&rdquo; · I shall either find a way or make one.
            </p>
          </div>

          {/* Col 2: Socials & Back to Top */}
          <div className="md:col-span-6 flex flex-wrap items-center justify-start md:justify-end gap-3">
            {SOCIAL_LINKS.map((link) => {
              const Icon = link.icon;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={link.ariaLabel}
                  className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-[#141412] border border-white/10 text-white/70 hover:text-white hover:border-accent-primary/40 hover:bg-accent-soft transition-all duration-300 shadow-md"
                >
                  <Icon size={18} strokeWidth={1.75} />
                </a>
              );
            })}

            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Back to top of page"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#141412] border border-white/10 text-xs font-semibold text-white/70 hover:text-white hover:border-white/30 transition-all duration-300 sm:ml-2"
            >
              <ArrowUp size={14} />
              <span>Top</span>
            </button>
          </div>
        </div>

        {/* Bottom metadata row */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/60">
          <p>
            Designed &amp; built with React, Vite &amp; Tailwind. Hosted in Indonesia.
          </p>
          <div className="flex items-center gap-4">
            <span>Makassar, ID (UTC+8)</span>
            <span>&copy; {new Date().getFullYear()} Nabil Makarim</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
