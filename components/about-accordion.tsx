"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { T } from "@/components/language";

export type AboutAccordionItem = { id: string; titleAr: string; titleEn: string; bodyAr: string; bodyEn: string };

export function AboutAccordion({ items }: { items: AboutAccordionItem[] }) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);
  const reduced = useReducedMotion();
  return <div className="about-accordion">
    {items.map(item => {
      const open = openId === item.id;
      return <div className={`about-accordion-item${open ? " is-open" : ""}`} key={item.id}>
        <button type="button" className="about-accordion-trigger" aria-expanded={open} aria-controls={`about-panel-${item.id}`} onClick={() => setOpenId(open ? null : item.id)}>
          <span className="about-accordion-title"><T ar={item.titleAr} en={item.titleEn} /></span>
          <span className="about-accordion-icon" aria-hidden="true">
            <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d="M2 8h11M9 4l4 4-4 4" /></svg>
          </span>
        </button>
        <AnimatePresence initial={false}>
          {open && <motion.div
            id={`about-panel-${item.id}`}
            className="about-accordion-panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: reduced ? 0.01 : 0.55, ease: [0.22, 1, 0.36, 1] }}
          ><p><T ar={item.bodyAr} en={item.bodyEn} /></p></motion.div>}
        </AnimatePresence>
      </div>;
    })}
  </div>;
}
