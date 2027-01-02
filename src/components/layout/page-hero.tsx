import type { ReactNode } from "react";
import { BackButton } from "@/components/ui/back-button";

export function PageHero({
  title,
  text,
  eyebrow = "Oxiford Technologies",
  backHref = "/",
  backLabel = "Back to Home",
  actions,
}: {
  title: string;
  text?: string;
  eyebrow?: string;
  backHref?: string;
  backLabel?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="relative isolate overflow-hidden bg-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(40% 90% at 92% 0%, var(--festival-glow-b, rgb(0 168 240 / 0.1)), transparent 72%)",
        }}
      />
      <div className="relative mx-auto max-w-7xl px-4 pb-4 pt-6 sm:px-8 sm:pb-5 sm:pt-7 lg:px-12 lg:pb-6 lg:pt-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <BackButton href={backHref} label={backLabel} />
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-blue">
            <span aria-hidden className="size-1.5 rounded-full bg-cyan" />
            {eyebrow}
          </p>
        </div>
        <div className="mt-4 grid gap-4 lg:grid-cols-12 lg:items-end lg:gap-8">
          <div className={actions ? "lg:col-span-8" : "lg:col-span-10"}>
            <h1 className="max-w-3xl font-display text-3xl font-semibold leading-[1.1] tracking-tight text-navy sm:text-4xl lg:text-[2.75rem]">
              {title}
            </h1>
            {text && (
              <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-charcoal/75 sm:text-base">
                {text}
              </p>
            )}
          </div>
          {actions && (
            <div className="lg:col-span-4 lg:flex lg:justify-end">
              {actions}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
