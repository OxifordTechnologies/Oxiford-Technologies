"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, Check, RotateCcw } from "lucide-react";
import type { Service } from "@/data/services";
import { ServiceIcon } from "@/components/ui/service-icon";

export function ServiceCard({ service }: { service: Service; index?: number }) {
  const [hovered, setHovered] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const backButton = useRef<HTMLButtonElement>(null);
  const frontButton = useRef<HTMLButtonElement>(null);
  const isFlipped = hovered || flipped;

  function showDetails(event: React.MouseEvent<HTMLButtonElement>) {
    setFlipped(true);
    if (event.detail === 0) requestAnimationFrame(() => backButton.current?.focus());
  }

  function hideDetails(event: React.MouseEvent<HTMLButtonElement>) {
    setHovered(false);
    setFlipped(false);
    if (event.detail === 0) requestAnimationFrame(() => frontButton.current?.focus());
  }

  return (
    <article
      className="service-flip h-auto md:h-[348px]"
      data-hovered={hovered}
      data-flipped={flipped}
      onPointerEnter={(event) => { if (event.pointerType === "mouse") setHovered(true); }}
      onPointerLeave={(event) => { if (event.pointerType === "mouse") setHovered(false); }}
    >
      <div className="service-flip__inner h-full">
        {/* Front Face */}
        <div
          className="service-flip__face relative flex h-full flex-col overflow-hidden rounded-[22px] border border-mist bg-white p-5 shadow-sm md:p-6"
          aria-hidden={isFlipped}
          inert={isFlipped}
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-navy via-blue to-cyan opacity-85"
          />

          <div className="relative flex items-start justify-between gap-3">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-navy text-cyan shadow-sm ring-1 ring-navy/10 md:size-12">
              <ServiceIcon name={service.icon} className="size-5 md:size-5.5" />
            </span>
          </div>

          <h3 className="relative mt-3 line-clamp-2 font-display text-[1.15rem] font-semibold leading-snug tracking-tight text-navy md:mt-4">
            {service.title}
          </h3>
          <p className="relative mt-1.5 line-clamp-2 text-sm leading-relaxed text-charcoal/75 md:mt-2">{service.short}</p>

          {service.features.length > 0 && (
            <ul className="relative mt-3 flex flex-wrap gap-1.5 md:mt-3.5" aria-label={`${service.title} highlights`}>
              {service.features.slice(0, 2).map((feature) => (
                <li
                  key={feature}
                  className="max-w-full truncate rounded-lg border border-navy/10 bg-white px-2.5 py-1 text-[11px] font-medium text-navy/80 shadow-2xs"
                >
                  {feature}
                </li>
              ))}
            </ul>
          )}

          <div className="relative mt-auto pt-3.5 md:pt-3">
            <button
              ref={frontButton}
              type="button"
              aria-expanded={isFlipped}
              aria-controls={`service-details-${service.slug}`}
              onMouseDown={(event) => event.preventDefault()}
              onClick={showDetails}
              className="group flex w-full items-center justify-between border-t border-navy/8 pt-3 text-sm font-semibold text-navy transition-colors hover:text-blue"
            >
              <span>Explore service</span>
              <span className="flex size-8 items-center justify-center rounded-full bg-blue/10 text-blue transition group-hover:bg-blue group-hover:text-white">
                <ArrowDownRight aria-hidden="true" className="size-4" />
              </span>
            </button>
          </div>
        </div>

        {/* Back Face */}
        <div
          id={`service-details-${service.slug}`}
          className="service-flip__face service-flip__back relative flex h-full flex-col overflow-hidden rounded-[22px] border border-white/15 bg-midnight p-5 text-white shadow-lg md:p-6"
          aria-hidden={!isFlipped}
          inert={!isFlipped}
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan/70 to-transparent"
          />

          <div className="relative flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-cyan">
                Overview
              </p>
              <h3 className="mt-1 line-clamp-2 font-display text-[1.05rem] font-semibold leading-snug text-white">
                {service.title}
              </h3>
            </div>
            <button
              ref={backButton}
              type="button"
              onClick={hideDetails}
              aria-label={`Flip ${service.title} card back`}
              tabIndex={isFlipped ? 0 : -1}
              className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white/85 transition hover:border-cyan/60 hover:bg-cyan/15 hover:text-cyan"
            >
              <RotateCcw aria-hidden="true" className="size-4" />
            </button>
          </div>

          <p className="relative mt-2 line-clamp-3 text-[13px] leading-relaxed text-softwhite/80 md:mt-2.5">{service.description}</p>

          <ul className="relative mt-2.5 space-y-1.5 text-[13px] text-softwhite/90 md:mt-3">
            {service.features.slice(0, 3).map((feature) => (
              <li key={feature} className="flex items-start gap-2.5">
                <span aria-hidden className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-cyan/20 text-cyan">
                  <Check className="size-2.5 stroke-[3]" />
                </span>
                <span className="line-clamp-1">{feature}</span>
              </li>
            ))}
          </ul>

          <div className="relative mt-auto pt-3">
            <Link
              href={`/services#${service.slug}`}
              tabIndex={isFlipped ? 0 : -1}
              className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl bg-blue px-4 py-2 text-sm font-semibold text-white transition hover:bg-cyan hover:text-midnight"
            >
              View full service <ArrowUpRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
