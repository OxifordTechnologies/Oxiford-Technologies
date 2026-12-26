"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, Check, RotateCcw } from "lucide-react";
import type { Service } from "@/data/services";
import { ServiceIcon } from "@/components/ui/service-icon";

export function ServiceCard({ service, index }: { service: Service; index: number }) {
  const [hovered, setHovered] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const backButton = useRef<HTMLButtonElement>(null);
  const frontButton = useRef<HTMLButtonElement>(null);
  const isFlipped = hovered || flipped;
  const num = String(index + 1).padStart(2, "0");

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
      className="service-flip h-full min-h-[330px] sm:min-h-[345px]"
      data-hovered={hovered}
      data-flipped={flipped}
      onPointerEnter={(event) => { if (event.pointerType === "mouse") setHovered(true); }}
      onPointerLeave={(event) => { if (event.pointerType === "mouse") setHovered(false); }}
    >
      <div className="service-flip__inner h-full">
        {/* Front Face */}
        <div
          className="service-flip__face relative flex h-full flex-col overflow-hidden rounded-[22px] border border-navy/10 bg-gradient-to-b from-white via-white to-[#f5f9ff] p-6 shadow-[0_12px_32px_-16px_rgba(11,31,74,0.16)] ring-1 ring-inset ring-white"
          aria-hidden={isFlipped}
          inert={isFlipped}
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-navy via-blue to-cyan opacity-85"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-10 size-36 rounded-full bg-[radial-gradient(circle,rgb(0_168_240/0.14),transparent_68%)]"
          />

          <div className="relative flex items-start justify-between gap-3">
            <span className="flex size-13 items-center justify-center rounded-2xl bg-gradient-to-br from-navy via-[#0d2d6b] to-blue text-cyan shadow-[0_10px_22px_-6px_rgba(11,87,201,0.45)] ring-1 ring-cyan/25">
              <ServiceIcon name={service.icon} className="size-6" />
            </span>
            <span className="inline-flex items-center rounded-full border border-blue/15 bg-blue/[0.06] px-2.5 py-1 font-display text-xs font-semibold tracking-[0.14em] text-blue">
              {num}
            </span>
          </div>

          <h3 className="relative mt-5 font-display text-[1.22rem] font-semibold leading-snug tracking-tight text-navy">
            {service.title}
          </h3>
          <p className="relative mt-2 text-sm leading-relaxed text-charcoal/75">{service.short}</p>

          {service.features.length > 0 && (
            <ul className="relative mt-4 flex flex-wrap gap-1.5" aria-label={`${service.title} highlights`}>
              {service.features.slice(0, 2).map((feature) => (
                <li
                  key={feature}
                  className="rounded-lg border border-navy/10 bg-white px-2.5 py-1 text-[11px] font-medium text-navy/80 shadow-2xs"
                >
                  {feature}
                </li>
              ))}
            </ul>
          )}

          <div className="relative mt-auto pt-4">
            <button
              ref={frontButton}
              type="button"
              aria-expanded={isFlipped}
              aria-controls={`service-details-${service.slug}`}
              onMouseDown={(event) => event.preventDefault()}
              onClick={showDetails}
              className="group flex w-full items-center justify-between border-t border-navy/8 pt-3.5 text-sm font-semibold text-navy transition-colors hover:text-blue"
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
          className="service-flip__face service-flip__back relative flex h-full flex-col overflow-hidden rounded-[22px] border border-cyan/25 bg-gradient-to-br from-[#07132b] via-[#0b1f4a] to-[#0b3375] p-6 text-white shadow-[0_24px_50px_-14px_rgba(7,19,43,0.55)]"
          aria-hidden={!isFlipped}
          inert={!isFlipped}
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan/70 to-transparent"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full bg-[radial-gradient(circle,rgb(0_168_240/0.24),transparent_68%)]"
          />

          <div className="relative flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-cyan">
                {num} · Overview
              </p>
              <h3 className="mt-1.5 font-display text-lg font-semibold leading-snug text-white">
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

          <p className="relative mt-3 text-[13.5px] leading-relaxed text-softwhite/80">{service.description}</p>

          <ul className="relative mt-4 space-y-2 text-[13px] text-softwhite/90">
            {service.features.slice(0, 3).map((feature) => (
              <li key={feature} className="flex items-start gap-2.5">
                <span aria-hidden className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-cyan/20 text-cyan">
                  <Check className="size-2.5 stroke-[3]" />
                </span>
                <span>{feature}</span>
              </li>
            ))}
          </ul>

          <div className="relative mt-auto pt-4">
            <Link
              href={`/services#${service.slug}`}
              tabIndex={isFlipped ? 0 : -1}
              className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue to-cyan px-4 py-2 text-sm font-semibold text-white shadow-[0_8px_20px_-6px_rgba(0,168,240,0.55)] transition hover:brightness-110"
            >
              View full service <ArrowUpRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
