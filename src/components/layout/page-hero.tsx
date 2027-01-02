import { BackButton } from "@/components/ui/back-button";

export function PageHero({
  title,
  text,
  backHref = "/",
  backLabel = "Back to Home",
}: {
  title: string;
  text?: string;
  backHref?: string;
  backLabel?: string;
}) {
  return (
    <div className="relative isolate overflow-hidden border-b border-mist bg-white">
      <div aria-hidden className="pointer-events-none absolute -right-20 -top-32 size-96 rounded-full bg-cyan/10 blur-3xl" />
      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-8 sm:py-20 lg:px-12">
        <BackButton href={backHref} label={backLabel} className="mb-6" />
        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-blue sm:mb-5 sm:text-sm">Oxiford Technologies</p>
        <h1 className="max-w-4xl text-3xl font-semibold leading-[1.08] tracking-tight text-navy sm:text-5xl lg:text-6xl">{title}</h1>
        {text && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-charcoal/75 sm:text-xl">{text}</p>}
      </div>
    </div>
  );
}
