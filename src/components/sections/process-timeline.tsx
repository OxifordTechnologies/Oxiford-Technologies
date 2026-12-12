"use client";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { processSteps } from "@/data/site";

export function ProcessTimeline() {
  const ref = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 60%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <ol ref={ref} className="relative ml-4 border-l border-mist pl-8 sm:ml-6 sm:pl-12">
      <motion.span aria-hidden style={{ scaleY: reduce ? 1 : progress }} className="absolute -left-px top-0 h-full w-0.5 origin-top bg-cyan" />
      {processSteps.map((step, i) => (
          <li key={step.title} className="group relative pb-8 last:pb-0">
            <span className="absolute -left-[2.9rem] flex size-9 items-center justify-center rounded-full border-4 border-white bg-navy text-sm font-semibold text-white shadow-md transition duration-300 group-hover:scale-110 group-hover:bg-blue motion-reduce:transform-none sm:-left-[4.1rem] sm:size-10">{i + 1}</span>
            <div className="rounded-2xl border border-mist bg-white p-5 shadow-sm transition duration-300 group-hover:-translate-y-0.5 group-hover:border-blue/25 group-hover:shadow-md motion-reduce:transform-none sm:p-6">
              <h3 className="text-xl font-semibold text-navy">{step.title}</h3>
              <p className="mt-1 max-w-xl text-charcoal/75">{step.text}</p>
            </div>
        </li>
      ))}
    </ol>
  );
}
