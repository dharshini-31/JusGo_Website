"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ContactForm } from "@/components/ContactForm";
import { CONTACT_EMAIL } from "@/lib/contact";
import { EASE_EXPO } from "@/lib/motion";

/**
 * JusGo's own "email us" popup: a branded dialog holding the contact form. Messages go through /api/contact
 * to CONTACT_EMAIL, so visitors don't need Gmail or a mail app. Rendered in a portal on <body> so that
 * transformed ancestors (magnetic buttons, hero motion) can't break its fixed positioning.
 */
export function ContactModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const reduceMotion = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus?.();
    };
  }, [open, onClose]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open ? (
        <motion.div
          key="contact-modal"
          data-lenis-prevent
          className="fixed inset-0 z-[200] flex items-end justify-center p-0 sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.25 }}
        >
          {/* backdrop */}
          <button
            type="button"
            aria-label="Close"
            tabIndex={-1}
            onClick={onClose}
            className="absolute inset-0 cursor-default bg-[#04170F]/70 backdrop-blur-sm"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="contact-modal-title"
            initial={reduceMotion ? false : { opacity: 0, y: 40, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 30, scale: 0.97 }}
            transition={{ duration: 0.45, ease: EASE_EXPO }}
            className="relative max-h-[92vh] w-full overflow-y-auto rounded-t-[28px] bg-white shadow-[0_40px_120px_-30px_rgba(4,23,15,0.8)] sm:max-w-[560px] sm:rounded-[28px]"
          >
            {/* header */}
            <div className="relative overflow-hidden bg-[#04170F] px-6 pb-6 pt-6 text-white sm:px-8">
              <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[#B6FF3B]/25 blur-3xl" />
              <div className="relative flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/assets/jusgo-logo.png" alt="JusGo" className="h-10 w-10 rounded-xl bg-white/10 object-contain p-1" />
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#B6FF3B]">Get in touch</p>
                    <h2 id="contact-modal-title" className="mt-0.5 font-display text-2xl font-extrabold tracking-[-0.04em]">
                      Email the JusGo team
                    </h2>
                  </div>
                </div>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Close"
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-[#B6FF3B] hover:text-[#04170F]"
                >
                  <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                    <path d="M5 5l10 10M15 5L5 15" />
                  </svg>
                </button>
              </div>
              <div className="relative mt-5 flex items-center gap-2 rounded-2xl bg-white/[0.07] px-4 py-3 text-xs ring-1 ring-white/10">
                <span className="font-bold text-white/50">To</span>
                <span className="truncate font-semibold text-white">{CONTACT_EMAIL}</span>
              </div>
            </div>

            {/* form */}
            <div className="px-6 pb-7 pt-6 sm:px-8">
              <p className="mb-5 text-sm leading-6 text-ink-900/60">
                Tell us about your venue, your booking app or your idea. We&apos;ll reply to the email you enter below.
              </p>
              <ContactForm email={CONTACT_EMAIL} idPrefix="modal" title={null} />
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
