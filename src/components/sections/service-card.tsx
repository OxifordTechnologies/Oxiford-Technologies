"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, RotateCcw } from "lucide-react";
import type { Service } from "@/data/services";
import { ServiceIcon } from "@/components/ui/service-icon";

export function ServiceCard({ service, index }: { service: Service; index: number }) {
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
      className="service-flip h-full min-h-[290px] sm:min-h-[310px]"
      data-hovered={hovered}
      data-flipped={flipped}
      onPointerEnter={(event) => { if (event.pointerType === "mouse") setHovered(true); }}
      onPointerLeave={(event) => { if (event.pointerType === "mouse") setHovered(false); }}
    >
      <div className="service-flip__inner h-full">
        <div
          className="service-flip__face flex h-full flex-col rounded-2xl border border-mist bg-white p-6 shadow-sm"
          aria-hidden={isFlipped}
          inert={isFlipped}
        >
          <div className="flex items-start justify-between">
            <span className="flex size-12 items-center justify-center rounded-xl bg-navy text-cyan">
              <ServiceIcon name={service.icon} className="size-6" />
            </span>
            <span className="text-sm font-semibold tracking-[0.16em] text-blue/65">{String(index + 1).padStart(2, "0")}</span>
          </div>
          <h3 className="mt-6 text-xl font-semibold text-navy">{service.title}</h3>
          <p className="mt-2 flex-1 leading-relaxed text-charcoal/70">{service.short}</p>
          <button
            ref={frontButton}
            type="button"
            aria-expanded={isFlipped}
            aria-controls={`service-details-${service.slug}`}
            onMouseDown={(event) => event.preventDefault()}
            onClick={showDetails}
            className="mt-5 inline-flex min-h-10 items-center gap-2 self-start text-sm font-semibold text-blue transition-colors hover:text-navy"
          >
            Explore service <ArrowDownRight aria-hidden="true" className="size-4" />
          </button>
        </div>

        <div
          id={`service-details-${service.slug}`}
          className="service-flip__face service-flip__back flex h-full flex-col rounded-2xl bg-navy p-6 text-white shadow-xl"
          aria-hidden={!isFlipped}
          inert={!isFlipped}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-cyan">Service overview</p>
              <h3 className="mt-2 text-xl font-semibold">{service.title}</h3>
            </div>
            <button
              ref={backButton}
              type="button"
              onClick={hideDetails}
              aria-label={`Flip ${service.title} card back`}
              tabIndex={isFlipped ? 0 : -1}
              className="flex size-10 shrink-0 items-center justify-center rounded-full border border-white/20 text-white/80 transition hover:border-cyan hover:text-cyan"
            >
              <RotateCcw aria-hidden="true" className="size-4" />
            </button>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-softwhite/80">{service.description}</p>
          <ul className="mt-4 space-y-1.5 text-sm text-softwhite/85">
            {service.features.slice(0, 3).map((feature) => (
              <li key={feature} className="flex items-start gap-2">
                <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-cyan" />
                {feature}
              </li>
            ))}
          </ul>
          <Link
            href={`/services#${service.slug}`}
            tabIndex={isFlipped ? 0 : -1}
            className="mt-auto inline-flex min-h-10 items-center gap-2 pt-4 text-sm font-semibold text-cyan hover:text-white"
          >
            View full service <ArrowUpRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}
