"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { industries } from "@/data/industries";
import { ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

export function IndustrySelector({ dark = true }: { dark?: boolean }) {
  const [id, setId] = useState(industries[0]!.id);
  const current = industries.find((i) => i.id === id)!;

  return (
    <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
      <div role="tablist" aria-label="Industries" aria-orientation="vertical"
        className="-mx-5 flex gap-1 overflow-x-auto px-5 pb-2 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0 lg:pb-0">
        {industries.map((i) => (
          <button key={i.id} role="tab" id={`tab-${i.id}`} aria-selected={i.id === id} aria-controls="industry-panel"
            onClick={() => setId(i.id)}
            className={cn("min-h-11 shrink-0 whitespace-nowrap rounded-full border px-5 py-2 text-left text-sm font-semibold transition duration-200 lg:rounded-xl lg:text-base",
              i.id === id
                ? dark ? "border-cyan/50 bg-cyan/10 text-cyan shadow-sm" : "border-blue/20 bg-blue/5 text-blue shadow-sm"
                : dark ? "border-white/10 text-softwhite/70 hover:border-cyan/40 hover:text-white" : "border-mist bg-white/70 text-charcoal/65 hover:border-blue/30 hover:text-blue")}>
            {i.name}
          </button>
        ))}
      </div>

      <div id="industry-panel" role="tabpanel" aria-labelledby={`tab-${id}`} className={cn("min-h-[22rem] rounded-3xl border p-6 sm:p-9", dark ? "border-white/10 bg-white/5" : "border-mist bg-white shadow-sm")}>
        <AnimatePresence mode="wait">
          <motion.div key={id} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            <h3 className="text-2xl font-semibold text-white sm:text-3xl">{current.name}</h3>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-softwhite/85">{current.solution}</p>
            <div className="mt-8 grid gap-8 sm:grid-cols-2">
              <div className={cn("rounded-2xl p-5", dark ? "bg-white/5" : "bg-paper")}>
                <h4 className="text-base font-semibold text-cyan">Problems we address</h4>
                <ul className="mt-3 space-y-2 text-softwhite/80">{current.problems.map((p) => <li key={p}>{p}</li>)}</ul>
              </div>
              <div className={cn("rounded-2xl p-5", dark ? "bg-white/5" : "bg-paper")}>
                <h4 className="text-base font-semibold text-cyan">Features we would build</h4>
                <ul className="mt-3 space-y-2 text-softwhite/80">{current.features.map((f) => <li key={f}>{f}</li>)}</ul>
              </div>
            </div>
            <ButtonLink href="/contact" variant="primary" className="mt-9">Discuss your {current.name.toLowerCase()} project</ButtonLink>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
