"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X } from "lucide-react";

import { AI_CTA, AI_NAV, APPLY_ANCHOR } from "@/lib/site/ai-engineering";
import { cn } from "@/lib/utils";

/**
 * The AI engineering page's own bar: same glass bar as the company site, but
 * it links to sections of this page, so it works on any host it is served on.
 */
export function AiNav({ homeHref }: { homeHref: string }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobile, setMobile] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobile(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = mobile ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [mobile]);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
        <div
          className={cn(
            "mx-auto flex h-14 max-w-[1200px] items-center justify-between rounded-2xl pr-2 pl-4 transition-all duration-300 sm:pl-5",
            scrolled || mobile
              ? "border border-[#9a88fc]/15 bg-[#12101a]/80 shadow-[0_20px_50px_-30px_rgba(0,0,0,0.9)] backdrop-blur-xl"
              : "border border-transparent",
          )}
        >
          <a
            href={homeHref}
            aria-label="Divine Acquisition"
            className="flex shrink-0 items-center rounded-md outline-none focus-visible:ring-2 focus-visible:ring-[#9a88fc]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/site/brand/da-wordmark.png"
              alt="Divine Acquisition"
              width={900}
              height={138}
              className="h-[22px] w-auto sm:h-6"
            />
          </a>
          <nav
            aria-label="Page sections"
            className="hidden items-center gap-0.5 lg:flex"
          >
            {AI_NAV.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="flex h-9 items-center rounded-full px-3.5 text-sm font-medium text-white/70 transition-colors outline-none hover:text-white focus-visible:ring-2 focus-visible:ring-[#9a88fc]"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <a
              href={APPLY_ANCHOR}
              className="da-btn-primary hidden h-10 items-center rounded-xl px-4 text-sm font-medium text-white sm:inline-flex"
            >
              <span className="relative z-[1]">{AI_CTA}</span>
            </a>
            <button
              type="button"
              aria-label={mobile ? "Close menu" : "Open menu"}
              aria-expanded={mobile}
              onClick={() => setMobile((value) => !value)}
              className="flex size-10 items-center justify-center rounded-xl text-white/80 outline-none hover:bg-[#251f36] focus-visible:ring-2 focus-visible:ring-[#9a88fc] lg:hidden"
            >
              {mobile ? (
                <X className="size-5" aria-hidden />
              ) : (
                <Menu className="size-5" aria-hidden />
              )}
            </button>
          </div>
        </div>
      </header>
      <AnimatePresence>
        {mobile ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-40 overflow-y-auto bg-[#0b0a11]/97 px-4 pt-24 pb-10 backdrop-blur-xl lg:hidden"
          >
            <nav aria-label="Mobile" className="mx-auto max-w-md space-y-1">
              {AI_NAV.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobile(false)}
                  className="da-display block rounded-xl px-3 py-3 text-xl font-medium text-white/85 hover:bg-[#211c30]"
                >
                  {link.label}
                </a>
              ))}
              <a
                href={APPLY_ANCHOR}
                onClick={() => setMobile(false)}
                className="da-btn-primary mt-6 flex h-12 items-center justify-center rounded-xl text-[15px] font-medium text-white"
              >
                <span className="relative z-[1]">{AI_CTA}</span>
              </a>
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
